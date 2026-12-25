import { motion } from 'framer-motion'
import { ChevronDown, Crown, Play, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Avatar } from '../components/Avatar'
import { VERDICTS } from '../components/ReviewCard'
import { Button, Confirm, Page } from '../components/ui'
import { CATEGORIES } from '../data/themes'
import { go } from '../lib/router'
import { sfx } from '../lib/sound'
import { useGame } from '../state/GameContext'
import type { RoundRecord } from '../types'

const when = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
const names = new Intl.ListFormat('pt-BR')
const PAGE = 20

function RoundCard({ r, index }: { r: RoundRecord; index: number }) {
  const [open, setOpen] = useState(false)
  const winners = r.entries.filter((e) => r.winners.includes(e.playerId))
  return (
    <motion.article initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 24, delay: Math.min(index, 8) * 0.05 }} className="card overflow-hidden" data-testid="history-card">
      <button type="button" aria-expanded={open} onClick={() => { sfx.tap(); setOpen(!open) }} className="flex w-full items-stretch text-left">
        <span className="grid w-20 shrink-0 place-items-center font-title text-5xl text-white" style={{ background: CATEGORIES[r.theme.cat]?.color }}>{r.letter}</span>
        <span className="min-w-0 flex-1 p-3.5">
          <span className="block font-title text-lg leading-tight">{r.theme.name}</span>
          <span className="mt-0.5 block text-sm text-soft">Rodada {r.number}, {when.format(r.at)}</span>
          <span className="block text-sm text-soft">{r.starter.name} começou</span>
          <span className="mt-1.5 flex items-center gap-1.5 text-sm font-bold">
            {winners.length ? <><Crown size={17} className="shrink-0 text-[#a86f00]" /> {names.format(winners.map((w) => w.name))}, {winners[0].points} pontos</> : r.scored ? 'Ninguém pontuou' : 'Sem pontuação'}
          </span>
        </span>
        <ChevronDown className={`mr-3 shrink-0 self-center transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      <motion.div initial={false} animate={{ height: open ? 'auto' : 0 }} transition={{ duration: 0.25 }} className="overflow-hidden" inert={!open}>
        <ul className="grid gap-1 border-t border-line p-3">
          {r.entries.map((e) => (
            <li key={e.playerId} className="flex items-center gap-3 py-0.5">
              <Avatar look={e.avatar} className="size-10" />
              <span className="min-w-0 flex-1 leading-tight">
                <span className="block text-[13px] text-soft">{e.name}</span>
                <span className="block font-bold [overflow-wrap:anywhere]">{e.text || 'Em branco'}</span>
              </span>
              {e.text && <span className="shrink-0 text-[13px] text-soft">{e.repeated ? 'Repetida' : VERDICTS[e.verdict].label}</span>}
              <span className="w-8 shrink-0 text-right font-title text-xl">{e.points}</span>
            </li>
          ))}
        </ul>
      </motion.div>
    </motion.article>
  )
}

export function HistoryScreen() {
  const { state, dispatch } = useGame()
  const [asking, setAsking] = useState(false)
  const [limit, setLimit] = useState(PAGE)
  const all = [...state.history].reverse()
  const shown = all.slice(0, limit)
  const matches = [...new Set(shown.map((r) => r.match))]
  const letters = new Map<string, number>()
  for (const r of all) letters.set(r.letter, (letters.get(r.letter) ?? 0) + 1)

  if (!all.length)
    return (
      <Page title="Histórico">
        <section className="card grid justify-items-center gap-4 p-8 text-center">
          <h2 className="font-title text-2xl">Nenhuma rodada ainda</h2>
          <p className="max-w-sm text-soft">Letras, temas, respostas e vencedores de cada rodada ficam guardados aqui.</p>
          <Button tone="sun" onClick={() => go('jogar')}><Play fill="currentColor" size={20} /> Jogar</Button>
        </section>
      </Page>
    )

  return (
    <Page title="Histórico" actions={<Button icon aria-label="Apagar histórico" onClick={() => setAsking(true)}><Trash2 /></Button>}>
      <section className="mb-7 text-white">
        <h2 className="mb-2.5 font-title text-xl">Letras que já saíram</h2>
        <ul className="flex flex-wrap gap-2">
          {[...letters].sort(([a], [b]) => a.localeCompare(b)).map(([l, n]) => (
            <li key={l} className="flex h-10 items-center gap-1.5 rounded-xl bg-[#02203c80] px-3 font-title text-xl">{l}{n > 1 && <span className="font-body text-sm font-semibold">{n} vezes</span>}</li>
          ))}
        </ul>
      </section>
      {matches.map((m) => (
        <section key={m} className="mb-8">
          <h2 className="mb-3 font-title text-xl text-white">Partida {m}{m === state.match && ' (atual)'}</h2>
          <div className="grid items-start gap-4 sm:grid-cols-2">{shown.filter((r) => r.match === m).map((r, i) => <RoundCard key={r.id} r={r} index={i} />)}</div>
        </section>
      ))}
      {all.length > limit && <Button className="w-full" onClick={() => setLimit(limit + PAGE)}>Mostrar rodadas mais antigas</Button>}
      {asking && <Confirm title="Apagar todo o histórico?" text="As rodadas e a classificação geral serão zeradas. Não dá para desfazer." yes="Apagar" onYes={() => dispatch({ type: 'clearHistory' })} onClose={() => setAsking(false)} />}
    </Page>
  )
}
