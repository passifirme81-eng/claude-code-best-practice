import { ALPHABET, DEFAULT_SETTINGS, initialState, MIN_PLAYERS, startTurn } from '../state/reducer'
import type { GameState } from '../types'

const KEY = 'stop-mania:v1'

/** Recupera o jogo salvo; dado ausente ou corrompido volta ao padrão, sem quebrar a tela. */
export function parseState(raw: string | null, now = Date.now()): GameState {
  const base = initialState()
  try {
    const saved = JSON.parse(raw ?? 'null') as Partial<GameState> | null
    if (!saved || saved.version !== 1 || !Array.isArray(saved.players) || saved.players.length < MIN_PLAYERS) return base
    const state: GameState = { ...base, ...saved, settings: { ...DEFAULT_SETTINGS, ...saved.settings } }
    if (!state.settings.letters?.length) state.settings.letters = ALPHABET
    // Rodada salva antes de existir a vez de cada um: recomeça na primeira pessoa.
    if (state.current && state.current.turn === undefined)
      state.current = { ...state.current, ...startTurn(0, state.settings.timer), duration: state.settings.timer }
    const c = state.current
    if (c?.phase === 'spinning') {
      // Recarregou no meio da roleta: o resultado já existia, então ele vale.
      state.current = { ...c, phase: 'playing' }
    } else if (c?.phase === 'playing' && c.endsAt && c.endsAt <= now) {
      state.current = { ...c, endsAt: null, pausedLeft: 0 }
    }
    return state
  } catch {
    return base
  }
}

export function loadState(): GameState {
  try {
    return parseState(localStorage.getItem(KEY))
  } catch {
    return initialState()
  }
}

export function saveState(state: GameState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* modo privado ou espaço cheio: segue o jogo sem salvar */
  }
}
