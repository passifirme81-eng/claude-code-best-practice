import { useSyncExternalStore } from 'react'

/** Uma tela por #hash: o botão "voltar" do celular funciona como em um app. */
export const SCREENS = ['inicio', 'jogar', 'participantes', 'placar', 'historico', 'ajustes', 'temas'] as const
export type Screen = (typeof SCREENS)[number]

const read = (): Screen => {
  const h = location.hash.slice(1) as Screen
  return SCREENS.includes(h) ? h : 'inicio'
}
const subscribe = (cb: () => void) => {
  addEventListener('hashchange', cb)
  return () => removeEventListener('hashchange', cb)
}

export const useScreen = () => useSyncExternalStore(subscribe, read)
export const go = (s: Screen) => {
  location.hash = s
}
