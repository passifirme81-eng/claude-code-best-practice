import { motion } from 'framer-motion'
import type { Player } from '../types'
import { Avatar } from './Avatar'

const Crown = () => (
  <svg viewBox="0 0 100 62" className="w-full drop-shadow-[0_4px_0_#b87900]" aria-hidden>
    <path d="M10 56L2 14l25 17L50 3l23 28 25-17-8 42z" fill="#ffc91f" />
    <g fill="#e0262b"><circle cx="50" cy="42" r="5" /><circle cx="28" cy="44" r="4" /><circle cx="72" cy="44" r="4" /></g>
  </svg>
)

/** Destaque de quem venceu, com raios girando e coroa caindo do alto. */
export function Champions({ players, title, detail }: { players: Pick<Player, 'id' | 'name' | 'avatar'>[]; title: string; detail: string }) {
  const many = players.length > 2
  return (
    <section className="relative grid place-items-center overflow-hidden rounded-[26px] bg-stop px-4 pt-12 pb-6 text-center text-white shadow-[0_6px_0_#95090f,0_16px_34px_#04294a66]" data-testid="champions">
      <div aria-hidden className="rays absolute top-1/2 left-1/2 -mt-[420px] -ml-[420px] size-[840px] opacity-100 brightness-150" />
      <div className="relative flex flex-wrap items-end justify-center gap-3">
        {players.map((p, i) => (
          <motion.div key={p.id} className="relative" initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 220, damping: 10, delay: 0.1 + i * 0.1 }}>
            <motion.div animate={{ y: [0, -14, 0], rotate: [-4, 4, -4] }} transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}>
              <motion.div className="absolute inset-x-[22%] -top-[17%] z-10" initial={{ y: -260 }} animate={{ y: 0 }} transition={{ type: 'spring', stiffness: 180, damping: 12, delay: 0.55 + i * 0.1 }}><Crown /></motion.div>
              <Avatar look={{ ...p.avatar, topper: 0 }} className={many ? 'size-24' : 'size-36 sm:size-44'} />
            </motion.div>
          </motion.div>
        ))}
      </div>
      <motion.div className="relative mt-3" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
        <p className="text-lg font-semibold">{title}</p>
        <p className="font-title text-4xl leading-tight text-balance sm:text-5xl">{new Intl.ListFormat('pt-BR').format(players.map((p) => p.name))}</p>
        <p className="mt-1 text-lg font-semibold">{detail}</p>
      </motion.div>
    </section>
  )
}
