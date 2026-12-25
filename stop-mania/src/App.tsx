import { MotionConfig, motion } from 'framer-motion'
import { useEffect, type ComponentType } from 'react'
import { Background } from './components/Background'
import { FxCanvas } from './lib/fx'
import { useScreen, type Screen } from './lib/router'
import { HistoryScreen } from './screens/HistoryScreen'
import { HomeScreen } from './screens/HomeScreen'
import { PlayScreen } from './screens/PlayScreen'
import { PlayersScreen } from './screens/PlayersScreen'
import { RankingScreen } from './screens/RankingScreen'
import { SettingsScreen } from './screens/SettingsScreen'
import { ThemesScreen } from './screens/ThemesScreen'

const VIEWS: Record<Screen, ComponentType> = {
  inicio: HomeScreen, jogar: PlayScreen, participantes: PlayersScreen, placar: RankingScreen,
  historico: HistoryScreen, ajustes: SettingsScreen, temas: ThemesScreen,
}

export function App() {
  const screen = useScreen()
  const View = VIEWS[screen]
  useEffect(() => {
    // Com chaves de propósito: em navegadores novos scrollTo devolve uma Promise,
    // que o React confundiria com a função de limpeza do efeito.
    scrollTo(0, 0)
  }, [screen])
  return (
    // reducedMotion="user": respeita quem pediu menos movimento no aparelho.
    <MotionConfig reducedMotion="user">
      <Background />
      <motion.main
        key={screen}
        initial={{ opacity: 0, y: 28, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1, transitionEnd: { transform: 'none' } }}
        transition={{ type: 'spring', stiffness: 260, damping: 26 }}
      >
        <View />
      </motion.main>
      <FxCanvas />
    </MotionConfig>
  )
}
