import { describe, expect, it } from 'vitest'
import { THEMES } from '../data/themes'
import WORDS from '../data/words'
import { activeThemes, drawRound, initialState, matchRounds, reducer, type Action } from '../state/reducer'
import type { Answer, GameState, Theme } from '../types'
import { pickFresh, randomInt } from './random'
import { hintFor, ranking, scoreRound, startsWith, tally } from './scoring'
import { parseState } from './storage'

const run = (s: GameState, ...actions: Action[]) => actions.reduce(reducer, s)
const ans = (text: string, verdict: Answer['verdict'] = 'valid', markedRepeat = false): Answer => ({ text, verdict, votes: {}, markedRepeat })
const rules = { pointsUnique: 10, pointsRepeated: 5, pointsInvalid: 0 }
const theme = (id: string) => THEMES.find((t) => t.id === id) as Theme
const played = () => {
  const s = initialState()
  return run(s, { type: 'draw', round: drawRound(s) }, { type: 'spinEnd' }, { type: 'begin', now: 1000 })
}

describe('temas', () => {
  it('tem pelo menos 100, sem ids repetidos', () => {
    expect(THEMES.length).toBeGreaterThanOrEqual(100)
    expect(new Set(THEMES.map((t) => t.id)).size).toBe(THEMES.length)
  })
  it('todo dicionário aponta para um tema existente', () => {
    for (const id of Object.keys(WORDS)) expect(theme(id), id).toBeTruthy()
  })
})

describe('sorteio', () => {
  it('é uniforme (qui-quadrado, 26 letras)', () => {
    const n = 52000
    const c = Array<number>(26).fill(0)
    for (let i = 0; i < n; i++) c[randomInt(26)]++
    const chi = c.reduce((t, x) => t + (x - n / 26) ** 2 / (n / 26), 0)
    expect(chi).toBeLessThan(70) // p < 0,00001 para 25 graus de liberdade
  })
  it('não repete tema nas 12 rodadas seguintes', () => {
    let s = initialState()
    const seen: string[] = []
    for (let i = 0; i < 300; i++) {
      s = run(s, { type: 'draw', round: drawRound(s) })
      const id = s.current!.theme.id
      expect(seen.slice(-12)).not.toContain(id)
      seen.push(id)
    }
  })
  it('funciona com poucos temas', () => {
    const [a, b] = THEMES
    expect(pickFresh([a], [a.id])).toBe(a)
    expect(pickFresh([a, b], [a.id])).toBe(b)
    // Temas recentes já desativados não podem liberar a repetição do último.
    expect(pickFresh([a, b], [a.id, 'x', 'y'])).toBe(b)
  })
})

describe('validação', () => {
  it('segue o exemplo Letra G + Comidas e pratos', () => {
    const t = theme('comidas-e-pratos')
    expect(hintFor('Goiabada', 'G', t).ok).toBe(true)
    expect(hintFor('goiaba', 'G', t).ok).toBe(true)
    expect(hintFor('Geladeira', 'G', t)).toMatchObject({ ok: false, text: expect.stringContaining('Eletrodomésticos') })
  })
  it('ignora acento e artigo', () => {
    expect(startsWith('Água', 'A')).toBe(true)
    expect(startsWith('A Bela e a Fera', 'B')).toBe(true)
    expect(startsWith('Banana', 'C')).toBe(false)
  })
  it('apura votos', () => {
    expect(tally({ a: true, b: true, c: false }).result).toBe('valid')
    expect(tally({ a: true, b: false }).result).toBe('tie')
    expect(tally({}).result).toBe('empty')
  })
})

describe('pontuação', () => {
  it('10 exclusiva, 5 repetida, 0 inválida ou em branco', () => {
    const r = scoreRound({ a: ans('Goiaba'), b: ans('goiabá '), c: ans('Gelatina'), d: ans('Gato', 'invalid'), e: ans(''), f: ans('Granola', 'annulled') }, rules)
    expect(Object.values(r).map((x) => x.points)).toEqual([5, 5, 10, 0, 0, 0])
  })
  it('cópia reprovada não tira a exclusividade; o grupo pode marcar repetida', () => {
    expect(scoreRound({ a: ans('Uva'), b: ans('Uva', 'invalid') }, rules).a.points).toBe(10)
    expect(scoreRound({ a: ans('Refri', 'valid', true) }, rules).a.points).toBe(5)
  })
})

describe('fluxo', () => {
  it('pontua, vence, reabre e muda de rodada', () => {
    let s = run(played(), { type: 'stop' }, { type: 'answer', id: 'p1', patch: ans('X') }, { type: 'finish', now: 1 })
    expect(s.history[0].winners).toEqual(['p1'])
    expect(ranking(s.players.map((p) => p.id), matchRounds(s))[0]).toMatchObject({ id: 'p1', points: 10, wins: 1, place: 1 })
    s = run(s, { type: 'reopen' })
    expect(s.history).toHaveLength(0)
    s = run(s, { type: 'finish', now: 1 }, { type: 'newRound' })
    expect(s.current).toBeNull()
    expect(drawRound(s).number).toBe(2)
    s = run(s, { type: 'newMatch' })
    expect(matchRounds(s)).toHaveLength(0)
    expect(s.history).toHaveLength(1)
  })
  it('sortear de novo mantém o número; rodada pulada vai ao histórico', () => {
    let s = played()
    s = run(s, { type: 'draw', round: drawRound(s) })
    expect(s.current!.number).toBe(1)
    s = run(s, { type: 'newRound' })
    expect(s.history[0]).toMatchObject({ scored: false, winners: [] })
    expect(drawRound(s).number).toBe(2)
  })
  it('remover participante no meio da rodada não quebra', () => {
    let s = played()
    const id = s.current!.starterId
    s = run(s, { type: 'answer', id: s.current!.order[1], patch: { votes: { [id]: true } } }, { type: 'removePlayer', id })
    expect(s.current!.order).not.toContain(id)
    expect(s.current!.starterId).not.toBe(id)
    expect(s.current!.answers[s.current!.order[0]].votes).toEqual({})
    expect(run(s, { type: 'stop' }, { type: 'finish', now: 1 }).history[0].entries).toHaveLength(5)
  })
  it('nunca fica sem temas ativos', () => {
    let s = initialState()
    for (const t of THEMES) s = run(s, { type: 'toggleTheme', id: t.id })
    expect(activeThemes(s)).toHaveLength(1)
  })
})

describe('vez de cada um', () => {
  it('todos têm o mesmo tempo, letra e tema, mesmo mudando a configuração no meio', () => {
    let s = played()
    const { letter, theme: t } = s.current!
    expect(s.current).toMatchObject({ turn: 0, endsAt: 61000 })
    s = run(s, { type: 'timeUp' }, { type: 'togglePause', now: 1 }, { type: 'settings', patch: { timer: 30 } }, { type: 'turn', index: 1 })
    expect(s.current).toMatchObject({ turn: 1, started: false, endsAt: null, pausedLeft: null })
    s = run(s, { type: 'begin', now: 5000 })
    expect(s.current).toMatchObject({ letter, theme: t, endsAt: 65000 })
    expect(run(s, { type: 'turn', index: 6 })).toBe(s)
  })
  it('remover alguém não troca a vez de quem está jogando', () => {
    const s = run(played(), { type: 'turn', index: 2 }, { type: 'begin', now: 0 })
    const [a, , now, after] = s.current!.order
    const early = run(s, { type: 'removePlayer', id: a }).current!
    expect([early.order[early.turn], early.started]).toEqual([now, true])
    const self = run(s, { type: 'removePlayer', id: now }).current!
    expect([self.order[self.turn], self.started]).toEqual([after, false])
  })
})

describe('persistência', () => {
  it('converte rodada salva pela versão anterior', () => {
    const s = played()
    const { turn: _t, started: _s, duration: _d, ...old } = s.current!
    expect(parseState(JSON.stringify({ ...s, current: old })).current).toMatchObject({ phase: 'playing', turn: 0, started: false, duration: 60 })
  })
  it('vai e volta', () => {
    const s = run(played(), { type: 'togglePause', now: 2000 })
    expect(parseState(JSON.stringify(s))).toEqual(s)
  })
  it('aguenta lixo e retoma roleta interrompida', () => {
    expect(parseState('{oops').players).toHaveLength(6)
    expect(parseState('{"version":1,"players":[]}').players).toHaveLength(6)
    const s = initialState()
    const spinning = run(s, { type: 'draw', round: drawRound(s) })
    const back = parseState(JSON.stringify(spinning), 5000)
    expect(back.current).toMatchObject({ phase: 'playing', letter: spinning.current!.letter, started: false, endsAt: null })
  })
})
