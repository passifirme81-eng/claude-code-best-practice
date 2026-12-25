import { motion } from 'framer-motion'

const drop = (i: number) => ({
  initial: { y: -160, opacity: 0, rotate: -25 },
  animate: { y: 0, opacity: 1, rotate: 0 },
  transition: { type: 'spring' as const, stiffness: 260, damping: 13, delay: 0.35 + i * 0.09 },
})

/** A placa: octógono vermelho com friso branco. Marca visual do jogo. */
export function StopSign({ className = '', animated = false }: { className?: string; animated?: boolean }) {
  return (
    <div className={`octagon @container relative grid aspect-square place-items-center overflow-hidden bg-[#95090f] ${className}`}>
      <div className="octagon absolute inset-[2.5%] bg-white" />
      <div className="octagon absolute inset-[6%] bg-linear-to-b from-[#f4444a] to-[#c9151c]" />
      <div className="relative flex font-title text-[34cqw] leading-none text-white [text-shadow:0_.05em_0_#7d060b]">
        {'STOP'.split('').map((l, i) => (animated ? <motion.span key={i} {...drop(i)}>{l}</motion.span> : <span key={i}>{l}</span>))}
      </div>
      {animated && (
        <motion.div
          className="absolute inset-y-0 w-1/4 bg-linear-to-r from-transparent via-white/40 to-transparent"
          initial={{ x: '-350%', skewX: -20 }} animate={{ x: '350%' }}
          transition={{ duration: 1.3, delay: 1.6, repeat: Infinity, repeatDelay: 4 }}
        />
      )}
    </div>
  )
}

export function Logo() {
  return (
    <h1 aria-label="STOP MANIA" className="relative mx-auto w-[min(66vw,36dvh,400px)] md:landscape:w-[min(36vw,58dvh,400px)]">
      <motion.div initial={{ scale: 0, rotate: -180 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 130, damping: 12 }}>
        <motion.div animate={{ rotate: [-3, 3, -3] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }} className="drop-shadow-[0_16px_22px_#02203c80]">
          <StopSign animated />
        </motion.div>
      </motion.div>
      <span aria-hidden className="@container absolute inset-x-[-9%] -bottom-[7%] flex justify-center gap-[1.5%]">
        {'MANIA'.split('').map((l, i) => (
          <motion.span
            key={i}
            initial={{ y: 120, opacity: 0, rotate: 40 }}
            animate={{ y: [0, -5, 0][i % 3], opacity: 1, rotate: [-7, 4, -3, 6, -5][i] }}
            transition={{ type: 'spring', stiffness: 300, damping: 12, delay: 0.8 + i * 0.08 }}
            whileHover={{ y: -14, scale: 1.12 }}
            className="grid aspect-[.86] w-[17.5%] place-items-center rounded-[18%] bg-sun font-title text-[16cqw] leading-none text-ink shadow-[0_6px_0_#b87900,0_12px_18px_#02203c66]"
          >
            {l}
          </motion.span>
        ))}
      </span>
    </h1>
  )
}
