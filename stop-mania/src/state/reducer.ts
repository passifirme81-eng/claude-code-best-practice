import { THEMES } from '../data/themes'
import { pick, pickFresh, THEME_MEMORY, uid } from '../lib/random'
import { scoreRound, winnersOf } from '../lib/scoring'
import type { Answer, AvatarLook, CurrentRound, GameState, Player, RoundRecord, Settings, Theme } from '../types'

export const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')
export const MIN_PLAYERS = 2
export const MAX_PLAYERS = 12
const HISTORY_LIMIT = 400

const FIRST_PLAYERS: [string, AvatarLook][] = [
  ['Otávio', { color: '#ff8a1f', shape: 1, eyes: 1, mouth: 2, topper: 4 }],
  ['Socorro', { color: '#ff5d8f', shape: 4, eyes: 3, mouth: 0, topper: 6 }],
  ['Madson', { color: '#2fa8ff', shape: 2, eyes: 5, mouth: 4, topper: 3 }],
  ['Rebeca', { color: '#ffc91f', shape: 0, eyes: 0, mouth: 1, topper: 7 }],
  ['Yalane', { color: '#a06bff', shape: 3, eyes: 1, mouth: 3, topper: 1 }],
  ['Mário', { color: '#2ec27e', shape: 1, eyes: 4, mouth: 0, topper: 2 }],
]

export const DEFAULT_SETTINGS: Settings = {
  sound: true, vibrate: true, timer: 60, hideAnswers: true,
  pointsUnique: 10, pointsRepeated: 5, pointsInvalid: 0,
  roundsPerMatch: 0, letters: ALPHABET,
}

export const initialState = (): GameState => ({
  version: 1,
  players: FIRST_PLAYERS.map(([name, avatar], i) => ({ id: `p${i + 1}`, name, avatar })),
  customThemes: [], disabledThemes: [], recentThemes: [],
  settings: DEFAULT_SETTINGS, match: 1, current: null, history: [],
})

export type Action =
  | { type: 'savePlayer'; player: Player }
  | { type: 'removePlayer'; id: string }
  | { type: 'addTheme'; name: string }
  | { type: 'removeTheme'; id: string }
  | { type: 'toggleTheme'; id: string }
  | { type: 'settings'; patch: Partial<Settings> }
  | { type: 'draw'; round: CurrentRound }
  | { type: 'spinEnd' }
  | { type: 'begin'; now: number }
  | { type: 'turn'; index: number }
  | { type: 'timeUp' }
  | { type: 'togglePause'; now: number }
  | { type: 'stop' }
  | { type: 'answer'; id: string; patch: Partial<Answer> }
  | { type: 'finish'; now: number }
  | { type: 'reopen' }
  | { type: 'newRound' }
  | { type: 'newMatch' }
  | { type: 'clearHistory' }
  | { type: 'reset' }

export const allThemes = (s: GameState): Theme[] => [...s.customThemes, ...THEMES]
export const activeThemes = (s: GameState) => allThemes(s).filter((t) => !s.disabledThemes.includes(t.id))
export const matchRounds = (s: GameState) => s.history.filter((r) => r.match === s.match)
export const nextNumber = (s: GameState) => Math.max(0, ...matchRounds(s).map((r) => r.number)) + 1
const blank = (): Answer => ({ text: '', verdict: 'pending', votes: {}, markedRepeat: false })

/** Vez nova: espera o INICIAR com o tempo cheio. Sem cronômetro, já começa valendo. */
export const startTurn = (turn: number, duration: number) => ({ turn, started: !duration, endsAt: null, pausedLeft: null })

/**
 * Os três sorteios (letra, tema, participante), independentes entre si.
 * Acontece ANTES de qualquer animação: as roletas só revelam este resultado.
 */
export function drawRound(s: GameState): CurrentRound {
  const starter = pick(s.players)
  const at = s.players.indexOf(starter)
  const redraw = s.current && s.current.phase !== 'result'
  return {
    id: uid(),
    number: redraw ? s.current!.number : nextNumber(s),
    phase: 'spinning',
    letter: pick(s.settings.letters),
    theme: pickFresh(activeThemes(s), s.recentThemes),
    starterId: starter.id,
    order: [...s.players.slice(at), ...s.players.slice(0, at)].map((p) => p.id),
    answers: Object.fromEntries(s.players.map((p) => [p.id, blank()])),
    drawnAt: Date.now(), ...startTurn(0, s.settings.timer), duration: s.settings.timer,
  }
}

/** Converte a rodada em andamento em registro permanente do histórico. */
function toRecord(s: GameState, c: CurrentRound, scored: boolean): RoundRecord {
  const byId = new Map(s.players.map((p) => [p.id, p]))
  const scores = scoreRound(c.answers, s.settings)
  const entries = c.order.flatMap((id) => {
    const p = byId.get(id)
    if (!p) return []
    const a = c.answers[id]
    return [{
      playerId: id, name: p.name, avatar: p.avatar, text: a.text.trim(), verdict: a.verdict,
      repeated: scores[id].repeated, points: scored ? scores[id].points : 0,
    }]
  })
  const starter = byId.get(c.starterId) ?? s.players[0]
  return {
    id: c.id, match: s.match, number: c.number, letter: c.letter, theme: c.theme,
    starter: { name: starter.name, avatar: starter.avatar }, entries, scored, at: c.drawnAt,
    winners: scored ? winnersOf(entries.map((e) => ({ id: e.playerId, points: e.points }))) : [],
  }
}

/** Rodada sorteada mas não pontuada também entra no histórico. */
function archive(s: GameState): GameState {
  if (!s.current || s.current.phase === 'result') return { ...s, current: null }
  return { ...s, current: null, history: [...s.history, toRecord(s, s.current, false)].slice(-HISTORY_LIMIT) }
}

export function reducer(s: GameState, a: Action): GameState {
  const c = s.current
  const patchRound = (patch: Partial<CurrentRound>): GameState => (c ? { ...s, current: { ...c, ...patch } } : s)

  switch (a.type) {
    case 'savePlayer': {
      if (s.players.some((p) => p.id === a.player.id))
        return { ...s, players: s.players.map((p) => (p.id === a.player.id ? a.player : p)) }
      if (s.players.length >= MAX_PLAYERS) return s
      const next = { ...s, players: [...s.players, a.player] }
      // Quem chega no meio da rodada já pode responder.
      if (c && c.phase !== 'result')
        next.current = { ...c, order: [...c.order, a.player.id], answers: { ...c.answers, [a.player.id]: blank() } }
      return next
    }
    case 'removePlayer': {
      if (s.players.length <= MIN_PLAYERS) return s
      const next = { ...s, players: s.players.filter((p) => p.id !== a.id) }
      if (c && c.phase !== 'result') {
        const { [a.id]: _gone, ...rest } = c.answers
        // Os votos de quem saiu também deixam de contar.
        const answers = Object.fromEntries(Object.entries(rest).map(([id, ans]) => {
          const { [a.id]: _vote, ...votes } = ans.votes
          return [id, { ...ans, votes }]
        }))
        const order = c.order.filter((id) => id !== a.id)
        next.current = { ...c, answers, order, starterId: c.starterId === a.id ? order[0] : c.starterId }
        const gone = c.order.indexOf(a.id)
        if (gone >= 0 && gone < c.turn) next.current.turn = c.turn - 1
        // Saiu justamente quem estava na vez: ela passa para o seguinte, com tempo cheio.
        else if (gone === c.turn) Object.assign(next.current, startTurn(Math.min(gone, order.length - 1), c.duration))
      }
      return next
    }
    case 'addTheme':
      return { ...s, customThemes: [{ id: `meu-${uid()}`, name: a.name, cat: 'meus', custom: true }, ...s.customThemes] }
    case 'removeTheme': {
      const next = {
        ...s,
        customThemes: s.customThemes.filter((t) => t.id !== a.id),
        disabledThemes: s.disabledThemes.filter((id) => id !== a.id),
      }
      return activeThemes(next).length ? next : s
    }
    case 'toggleTheme': {
      const off = s.disabledThemes.includes(a.id)
      const next = { ...s, disabledThemes: off ? s.disabledThemes.filter((id) => id !== a.id) : [...s.disabledThemes, a.id] }
      return activeThemes(next).length ? next : s
    }
    case 'settings':
      return { ...s, settings: { ...s.settings, ...a.patch } }
    case 'draw':
      return { ...s, current: a.round, recentThemes: [...s.recentThemes, a.round.theme.id].slice(-THEME_MEMORY) }
    case 'spinEnd':
      if (c?.phase !== 'spinning') return s
      return patchRound({ phase: 'playing', ...startTurn(0, c.duration) })
    case 'begin':
      if (c?.phase !== 'playing' || c.started) return s
      return patchRound({ started: true, endsAt: a.now + c.duration * 1000 })
    case 'turn':
      if (c?.phase !== 'playing' || !c.order[a.index]) return s
      return patchRound(startTurn(a.index, c.duration))
    case 'timeUp':
      return c?.phase === 'playing' && c.endsAt ? patchRound({ endsAt: null, pausedLeft: 0 }) : s
    case 'togglePause':
      if (c?.phase !== 'playing') return s
      if (c.endsAt) return patchRound({ endsAt: null, pausedLeft: Math.max(0, c.endsAt - a.now) })
      return !c.pausedLeft ? s : patchRound({ endsAt: a.now + c.pausedLeft, pausedLeft: null })
    case 'stop':
      return c?.phase === 'playing' ? patchRound({ phase: 'review', endsAt: null, pausedLeft: null }) : s
    case 'answer':
      if (!c?.answers[a.id]) return s
      return patchRound({ answers: { ...c.answers, [a.id]: { ...c.answers[a.id], ...a.patch } } })
    case 'finish':
      if (c?.phase !== 'review') return s
      return { ...patchRound({ phase: 'result' }), history: [...s.history, toRecord(s, c, true)].slice(-HISTORY_LIMIT) }
    case 'reopen': {
      if (c?.phase !== 'result') return s
      // Ajusta a rodada ao elenco atual, caso alguém tenha saído nesse meio-tempo.
      const order = c.order.filter((id) => s.players.some((p) => p.id === id))
      return { ...patchRound({ phase: 'review', order }), history: s.history.filter((r) => r.id !== c.id) }
    }
    case 'newRound':
      return archive(s)
    case 'newMatch': {
      const next = archive(s)
      return matchRounds(next).length ? { ...next, match: s.match + 1 } : next
    }
    case 'clearHistory':
      return { ...s, history: [], match: 1, current: c?.phase === 'result' ? null : c && { ...c, number: 1 } }
    case 'reset':
      return initialState()
  }
}
