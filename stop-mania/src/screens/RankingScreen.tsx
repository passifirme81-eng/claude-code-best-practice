import { motion } from 'framer-motion'
import { Flag, Play } from 'lucide-react'
import { useState } from 'react'
import { Avatar } from '../components/Avatar'
import { Champions } from '../components/Champions'
import { Scoreboard } from '../components/Scoreboard'
import { Button, CountUp, Page } from '../components/ui'
import { celebrate } from '../lib/fx'
import { go } from '../lib/router'
import { ranking } from '../lib/scoring'
import { sfx } from '../lib/sound'
import { useGame } from '../state/GameContext'
import { matchRounds } from '../state/reducer'

const BLOCKS = [
  { place: 2, height: 96, color: '#5c7488' },
  { place: 1, height: 138, color: '#e0262b' },
  { place: 3, height: 68, color: '#a85a1c' },
]

export function RankingScreen() {
  const { state, dispatch } = useGame()
  const [ended, setEnded] = useState(false)
  const { players } = state
  const rounds = matchRounds(state).filter((r) => r.scored)
  const rows = ranking(players.map((p) => p.id), rounds)
  const champions = rows.filter((r) => r.points > 0 && r.points === rows[0].points && r.wins === rows[0].wins)

  if (!rows[0]?.points)
    return (
      <Page title="Placar" back="jogar">
        <section className="card grid justify-items-center gap-4 p-8 text-center">
          <div className="flex -space-x-3">{players.slice(0, 6).map((p) => <Avatar key={p.id} look={p.avatar} className="size-10 sm:size-14" />)}</div>
          <h2 className="font-title text-2xl">Todo mundo com zero</h2>
          <p className="max-w-sm text-soft">O pódio aparece quando a primeira rodada com pontos for fechada.</p>
          <Button tone="sun" onClick={() => go('jogar')}><Play fill="currentColor" size={20} /> Jogar uma rodada</Button>
        </section>
      </Page>
    )

  return (
    <Page title={`Placar da partida ${state.match}`} back="jogar" wide>
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <div className="grid gap-5">
          {ended ? (
            <Champions
              players={champions.map((c) => players.find((p) => p.id === c.id)!)}
              title={champions.length > 1 ? 'Título dividido!' : 'Venceu a partida!'}
              detail={`${champions[0].points} pontos em ${rounds.length} ${rounds.length === 1 ? 'rodada' : 'rodadas'}`}
            />
          ) : (
            <div className="grid grid-cols-3 items-end gap-2 pt-4 sm:gap-3">
              {BLOCKS.map(({ place, height, color }) => {
                const row = rows[place - 1]
                const p = row && players.find((x) => x.id === row.id)
                if (!p) return <span key={place} />
                return (
                  <div key={place} className="min-w-0 text-center">
                    <motion.div initial={{ y: -220, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 170, damping: 12, delay: 0.25 + (3 - place) * 0.2 }}>
                      <Avatar look={p.avatar} className={`mx-auto ${place === 1 ? 'size-24 sm:size-32' : 'size-18 sm:size-24'}`} />
                    </motion.div>
                    <motion.div
                      className="grid origin-bottom content-start rounded-t-2xl px-1 pt-2 text-white" style={{ background: color, height }}
                      initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 20, delay: (3 - place) * 0.15 }}
                    >
                      <span className="truncate font-bold">{p.name}</span>
                      <span className="font-title text-3xl leading-tight"><CountUp value={row.points} from={0} /></span>
                      {place === 1 && <span className="text-sm font-semibold">pontos</span>}
                    </motion.div>
                  </div>
                )
              })}
            </div>
          )}
          {ended ? (
            <Button tone="sun" className="min-h-14 text-xl!" onClick={() => { dispatch({ type: 'newMatch' }); go('jogar') }}><Play fill="currentColor" size={22} /> Começar nova partida</Button>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              <Button tone="sun" onClick={() => go('jogar')}><Play fill="currentColor" size={20} /> Continuar jogando</Button>
              <Button silent onClick={() => { setEnded(true); sfx.victory(); celebrate(); scrollTo({ top: 0, behavior: 'smooth' }) }}><Flag size={20} /> Encerrar partida</Button>
            </div>
          )}
        </div>
        <section className="card p-4 sm:p-5">
          <h2 className="mb-3 font-title text-xl">Classificação geral</h2>
          <Scoreboard rows={rows} players={players} />
        </section>
      </div>
    </Page>
  )
}
