import { ALPHABET, DEFAULT_SETTINGS, initialState, MIN_PLAYERS } from '../state/reducer'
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
    const c = state.current
    if (c?.phase === 'spinning') {
      // Recarregou no meio da roleta: o resultado já existia, então ele vale.
      const { timer } = state.settings
      state.current = { ...c, phase: 'playing', endsAt: timer ? now + timer * 1000 : null }
    } else if (c?.phase === 'playing' && c.endsAt && c.endsAt <= now) {
      state.current = { ...c, phase: 'review', endsAt: null }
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
