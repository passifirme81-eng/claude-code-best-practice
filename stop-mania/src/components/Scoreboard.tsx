import { motion } from 'framer-motion'
import type { RankRow } from '../lib/scoring'
import type { Player } from '../types'
import { Avatar } from './Avatar'
import { CountUp } from './ui'

/** Classificação animada: barras crescem e as linhas trocam de lugar. */
export function Scoreboard({ rows, players, gains }: { rows: RankRow[]; players: Player[]; gains?: Record<string, number> }) {
  const top = Math.max(1, ...rows.map((r) => r.points))
  return (
    <ol className="grid gap-1.5">
      {rows.map((r, i) => {
        const p = players.find((x) => x.id === r.id)
        if (!p) return null
        const gain = gains?.[r.id] ?? 0
        return (
          <motion.li
            key={r.id} layout initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ type: 'spring', stiffness: 300, damping: 26, delay: i * 0.05 }}
            className="relative flex items-center gap-3 overflow-hidden rounded-2xl bg-mist px-3 py-1.5"
          >
            <motion.div aria-hidden className="absolute inset-y-0 left-0 w-full origin-left opacity-35" style={{ background: p.avatar.color }} initial={{ scaleX: 0 }} animate={{ scaleX: r.points / top }} transition={{ duration: 0.9, ease: 'easeOut', delay: 0.15 }} />
            <span className="relative w-7 text-center font-title text-xl">{r.place}º</span>
            <Avatar look={p.avatar} className="relative size-11" />
            <span className="relative min-w-0 flex-1 leading-tight">
              <span className="block truncate font-bold">{p.name}</span>
              <span className="text-[13px] text-soft">{r.wins === 1 ? '1 vitória' : `${r.wins} vitórias`}</span>
            </span>
            {gain > 0 && <motion.span initial={{ scale: 0, y: 12 }} animate={{ scale: 1, y: 0 }} transition={{ type: 'spring', delay: 0.5 }} className="relative rounded-full bg-leaf px-2 text-sm font-bold text-white">+{gain}</motion.span>}
            <span className="relative min-w-10 text-right font-title text-2xl"><CountUp value={r.points} from={r.points - gain} /></span>
          </motion.li>
        )
      })}
    </ol>
  )
}
