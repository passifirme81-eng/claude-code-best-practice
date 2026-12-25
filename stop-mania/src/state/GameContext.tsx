import { createContext, useContext, useEffect, useMemo, useReducer, type Dispatch, type ReactNode } from 'react'
import { configureFeedback } from '../lib/sound'
import { loadState, saveState } from '../lib/storage'
import type { GameState } from '../types'
import { reducer, type Action } from './reducer'

const Ctx = createContext<{ state: GameState; dispatch: Dispatch<Action> } | null>(null)

/** Estado global do jogo, gravado no LocalStorage a cada mudança. */
export function GameProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadState)
  useEffect(() => saveState(state), [state])
  useEffect(() => configureFeedback(state.settings.sound, state.settings.vibrate), [state.settings])
  const value = useMemo(() => ({ state, dispatch }), [state])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useGame() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useGame precisa estar dentro de <GameProvider>')
  return v
}
