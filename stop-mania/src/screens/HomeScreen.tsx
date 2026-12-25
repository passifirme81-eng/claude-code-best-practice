import { motion } from 'framer-motion'
import { History, Play, Settings, Users } from 'lucide-react'
import type { ReactNode } from 'react'
import { Avatar } from '../components/Avatar'
import { InstallButton } from '../components/InstallButton'
import { Logo } from '../components/Logo'
import { Button, SoundButton } from '../components/ui'
import { go } from '../lib/router'
import { useGame } from '../state/GameContext'

// Sem opacidade de propósito: se a animação travar no aparelho, o menu continua visível.
const Rise = ({ i, className, children }: { i: number; className?: string; children: ReactNode }) => (
  <motion.div
    className={className}
    initial={{ y: 26, scale: 0.94 }} animate={{ y: 0, scale: 1 }}
    transition={{ type: 'spring', stiffness: 260, damping: 17, delay: 0.1 + i * 0.07 }}
  >
    {children}
  </motion.div>
)

export function HomeScreen() {
  const { state } = useGame()
  const running = state.current && state.current.phase !== 'result'
  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden pt-[max(14px,env(safe-area-inset-top))]">
      <div aria-hidden className="rays absolute top-[26%] left-1/2 -mt-[75vmax] -ml-[75vmax] size-[150vmax] sm:landscape:top-[42%] sm:landscape:left-[30%]" />
      <div className="relative flex justify-end px-4 sm:px-6"><InstallButton /><SoundButton /></div>

      <div className="relative mx-auto grid w-full max-w-6xl flex-1 content-center items-center gap-14 px-5 pt-1 pb-6 sm:landscape:grid-cols-2 sm:landscape:gap-10">
        <Logo />
        <nav aria-label="Menu principal" className="mx-auto grid w-full max-w-md gap-4">
          {/* JOGAR já nasce no lugar; o pulso é só CSS. */}
          <div>
            <div className="throb">
              <Button tone="sun" className="min-h-[76px] w-full rounded-[22px]! text-4xl!" onClick={() => go('jogar')}>
                <Play fill="currentColor" size={32} /> JOGAR
              </Button>
            </div>
            {running && <p className="mt-3 text-center font-semibold text-white">Rodada {state.current!.number} em andamento, letra {state.current!.letter}</p>}
          </div>
          <Rise i={1}><Button className="min-h-14 w-full text-xl!" onClick={() => go('participantes')}><Users /> PARTICIPANTES</Button></Rise>
          <Rise i={2}><Button className="min-h-14 w-full text-xl!" onClick={() => go('historico')}><History /> HISTÓRICO</Button></Rise>
          <Rise i={3}><Button className="min-h-14 w-full text-xl!" onClick={() => go('ajustes')}><Settings /> CONFIGURAÇÕES</Button></Rise>
        </nav>
      </div>

      {/* A turma espiando na borda da tela */}
      <div aria-hidden className="relative mx-auto flex w-full max-w-3xl justify-center px-2">
        {state.players.map((p, i) => (
          <motion.div
            key={p.id} className="min-w-0 max-w-28 flex-1"
            initial={{ y: 140 }} animate={{ y: 14 }}
            transition={{ type: 'spring', stiffness: 200, damping: 11, delay: 1.3 + i * 0.09 }}
          >
            <motion.div animate={{ y: [0, -9, 0] }} transition={{ duration: 1.7 + (i % 3) * 0.35, repeat: Infinity, ease: 'easeInOut', delay: i * 0.2 }}>
              <Avatar look={p.avatar} className="h-auto w-full" />
            </motion.div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
