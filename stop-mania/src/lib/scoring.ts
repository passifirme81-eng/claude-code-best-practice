import WORDS from '../data/words'
import { THEMES } from '../data/themes'
import type { Answer, RoundRecord, Settings, Theme } from '../types'

/** Sem acento, caixa ou pontuação: "Pão-de-Queijo " → "pao de queijo". */
export const normalize = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

const dropArticle = (s: string) => s.replace(/^(o|a|os|as|um|uma) (?=.)/, '')

/** Forma usada para comparar respostas: também ignora artigo inicial. */
export const answerKey = (s: string) => dropArticle(normalize(s))

/** Aceita com ou sem artigo: "A Bela e a Fera" serve para A e para B. */
export function startsWith(text: string, letter: string): boolean {
  const l = letter.toLowerCase()
  return normalize(text).startsWith(l) || answerKey(text).startsWith(l)
}

const INDEX = Object.entries(WORDS).map(([id, list]) => ({
  id,
  name: THEMES.find((t) => t.id === id)?.name ?? id,
  words: new Set(list.map(answerKey)),
}))

export interface Hint {
  ok: boolean
  text: string
}

/** Dica para a conversa do grupo. Quem decide são sempre as pessoas. */
export function hintFor(text: string, letter: string, theme: Theme): Hint {
  if (!startsWith(text, letter)) return { ok: false, text: `Não começa com ${letter}. O grupo decide.` }
  const key = answerKey(text)
  const own = INDEX.find((i) => i.id === theme.id)
  if (own?.words.has(key)) return { ok: true, text: `Conhecida em ${theme.name}` }
  // Só estranha a palavra se o tema atual tem lista própria para comparar.
  const other = own && INDEX.find((i) => i.words.has(key))
  if (other) return { ok: false, text: `Costuma ser de "${other.name}". Vale aqui?` }
  return { ok: true, text: `Começa com ${letter}` }
}

type Rules = Pick<Settings, 'pointsUnique' | 'pointsRepeated' | 'pointsInvalid'>
export interface Score {
  points: number
  repeated: boolean
}

/** Pontua a rodada inteira: repetição só conta entre respostas válidas. */
export function scoreRound(answers: Record<string, Answer>, rules: Rules): Record<string, Score> {
  const counts = new Map<string, number>()
  for (const a of Object.values(answers)) {
    const key = answerKey(a.text)
    if (key && a.verdict === 'valid') counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  return Object.fromEntries(
    Object.entries(answers).map(([id, a]) => {
      const key = answerKey(a.text)
      if (!key || a.verdict !== 'valid') return [id, { points: rules.pointsInvalid, repeated: false }]
      const repeated = a.markedRepeat || (counts.get(key) ?? 0) > 1
      return [id, { points: repeated ? rules.pointsRepeated : rules.pointsUnique, repeated }]
    }),
  )
}

/** Ids com a maior pontuação; vazio se ninguém fez ponto. */
export function winnersOf(rows: { id: string; points: number }[]): string[] {
  const best = Math.max(0, ...rows.map((r) => r.points))
  return best > 0 ? rows.filter((r) => r.points === best).map((r) => r.id) : []
}

export type VoteResult = 'valid' | 'invalid' | 'tie' | 'empty'
export function tally(votes: Record<string, boolean>) {
  const all = Object.values(votes)
  const yes = all.filter(Boolean).length
  const no = all.length - yes
  const result: VoteResult = !all.length ? 'empty' : yes === no ? 'tie' : yes > no ? 'valid' : 'invalid'
  return { yes, no, result }
}

export interface RankRow {
  id: string
  points: number
  wins: number
  /** Empatados dividem a mesma posição. */
  place: number
}

export function ranking(playerIds: string[], rounds: RoundRecord[]): RankRow[] {
  const rows = new Map(playerIds.map((id) => [id, { id, points: 0, wins: 0, place: 1 }]))
  for (const r of rounds) {
    if (!r.scored) continue
    for (const e of r.entries) {
      const row = rows.get(e.playerId)
      if (!row) continue
      row.points += e.points
      if (r.winners.includes(e.playerId)) row.wins++
    }
  }
  const list = [...rows.values()].sort((a, b) => b.points - a.points || b.wins - a.wins)
  list.forEach((r, i) => {
    const prev = list[i - 1]
    r.place = prev && prev.points === r.points && prev.wins === r.wins ? prev.place : i + 1
  })
  return list
}
