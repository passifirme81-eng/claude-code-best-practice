import { motion } from 'framer-motion'
import { Pause, Play } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { sfx } from '../lib/sound'
import { Button } from './ui'

/** Barra de tempo. Mede pelo relógio real, então não atrasa em segundo plano. */
export function Timer({ endsAt, pausedLeft, total, onToggle, onEnd }: {
  endsAt: number | null; pausedLeft: number | null; total: number; onToggle?: () => void; onEnd: () => void
}) {
  const [now, setNow] = useState(Date.now)
  const end = useRef(onEnd)
  end.current = onEnd
  useEffect(() => {
    if (!endsAt) return
    let lastSecond = -1
    let finished = false
    const tick = () => {
      const t = Date.now()
      setNow(t)
      const s = Math.ceil((endsAt - t) / 1000)
      if (s !== lastSecond && s <= 10 && s > 0) sfx.countdown()
      lastSecond = s
      if (t >= endsAt && !finished) {
        finished = true
        end.current()
      }
    }
    tick()
    const id = setInterval(tick, 100)
    return () => clearInterval(id)
  }, [endsAt])

  const left = Math.max(0, endsAt ? endsAt - now : (pausedLeft ?? 0))
  const seconds = Math.ceil(left / 1000)
  const urgent = seconds <= 10
  return (
    <div className="flex items-center gap-3">
      <motion.span
        role="timer" aria-label={`${seconds} segundos restantes`}
        key={urgent ? seconds : 'calm'} initial={urgent ? { scale: 1.35 } : false} animate={{ scale: 1 }}
        className={`min-w-[2.6ch] rounded-xl px-2 text-center font-title text-4xl tabular-nums ${urgent ? 'bg-stop text-white' : 'text-white'}`}
      >
        {seconds}
      </motion.span>
      <div className="h-5 min-w-0 flex-1 overflow-hidden rounded-full bg-[#02203c80] p-1">
        <div
          className={`h-full origin-left rounded-full transition-[background-color] ${urgent ? 'bg-[#ff6b6f]' : 'bg-sun'}`}
          style={{ transform: `scaleX(${Math.min(1, left / Math.max(total * 1000, 1))})` }}
        />
      </div>
      {onToggle && <Button small icon aria-label={endsAt ? 'Pausar cronômetro' : 'Continuar cronômetro'} onClick={onToggle}>
        {endsAt ? <Pause fill="currentColor" size={18} /> : <Play fill="currentColor" size={18} />}
      </Button>}
    </div>
  )
}
