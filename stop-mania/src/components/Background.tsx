import { motion } from 'framer-motion'

const LETTERS = [
  ['A', 6, 14, 90], ['G', 84, 10, 120], ['M', 72, 62, 100], ['R', 12, 70, 130], ['B', 44, 86, 80], ['S', 92, 40, 70], ['T', 30, 34, 60],
] as const

/** Fundo compartilhado: gradiente vivo com letras flutuando devagar. */
export function Background() {
  return (
    <div aria-hidden className="sky fixed inset-0 -z-10 overflow-hidden">
      <div className="glow glow-a" />
      <div className="glow glow-b" />
      {LETTERS.map(([l, x, y, size], i) => (
        <motion.span
          key={l}
          className="absolute font-title leading-none text-white/[.07]"
          style={{ left: `${x}%`, top: `${y}%`, fontSize: size }}
          animate={{ y: [0, -26, 0], rotate: [-10 + i * 4, 6 - i * 3, -10 + i * 4] }}
          transition={{ duration: 9 + i * 1.7, repeat: Infinity, ease: 'easeInOut' }}
        >
          {l}
        </motion.span>
      ))}
    </div>
  )
}
