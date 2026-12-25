import { animate, motion, useReducedMotion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { CATEGORIES } from '../data/themes'
import { burst } from '../lib/fx'
import { pick } from '../lib/random'
import { sfx } from '../lib/sound'
import type { Player, Theme } from '../types'
import { Avatar } from './Avatar'

/**
 * As três roletas são independentes: cada uma tem ritmo e duração próprios e
 * avisa quando termina. Todas já recebem o resultado pronto; só revelam.
 */
interface ReelProps {
  items: ReactNode[]
  axis: 'x' | 'y'
  duration: number
  onDone: () => void
}

/** Fita que corre e freia aos poucos até o último item. */
function Reel({ items, axis, duration, onDone }: ReelProps) {
  const strip = useRef<HTMLDivElement>(null)
  const done = useRef(onDone)
  done.current = onDone
  useEffect(() => {
    let last = 0
    const move = (p: number) => {
      if (strip.current) strip.current.style.transform = axis === 'x' ? `translateX(${-p * 100}%)` : `translateY(${-p * 100}%)`
    }
    const c = animate(0, items.length - 1, {
      duration,
      ease: [0.1, 0.6, 0.12, 1],
      onUpdate: (p) => {
        move(p)
        if (Math.round(p) !== last) {
          last = Math.round(p)
          if (axis === 'y') sfx.tick()
        }
      },
      onComplete: () => done.current(),
    })
    return () => c.stop()
  }, [items, axis, duration])
  return (
    <div className="absolute inset-0 overflow-hidden rounded-[inherit]">
      <div ref={strip} className={`flex h-full w-full will-change-transform ${axis === 'y' ? 'flex-col' : ''}`}>
        {items.map((it, i) => <div key={i} className="grid h-full w-full shrink-0 place-items-center">{it}</div>)}
      </div>
    </div>
  )
}

/* ---------- Letra ---------- */
const Glyph = ({ l }: { l: string }) => <span className="font-title text-[90cqh] leading-none">{l}</span>

export function LetterReel({ letter, pool, spinning, onDone }: { letter: string | null; pool: string[]; spinning: boolean; onDone: () => void }) {
  const calm = useReducedMotion()
  const box = useRef<HTMLDivElement>(null)
  const [landed, setLanded] = useState(!spinning)
  const items = useMemo(
    () => [...Array.from({ length: 34 }, () => pick(pool)), letter ?? '?'].map((l) => <Glyph l={l} />),
    [letter, pool],
  )
  return (
    <div ref={box} className="card relative aspect-square h-full [container-type:size] text-stop" data-testid="letter" data-value={letter ?? ''}>
      {spinning && !landed ? (
        <>
          <Reel items={items} axis="y" duration={calm ? 0.2 : 2.5} onDone={() => { setLanded(true); sfx.letter(); burst(box.current, 90) }} />
          <LandedNotice landed={landed} onDone={onDone} />
          <div className="absolute inset-0 rounded-[inherit] bg-linear-to-b from-white via-transparent to-white" />
        </>
      ) : (
        <>
          {letter && (
            <motion.div
              key={letter} className="absolute inset-0 rounded-[inherit] bg-sun"
              initial={{ scale: 1, opacity: 0.9 }} animate={{ scale: 1.55, opacity: 0 }} transition={{ duration: 0.8 }}
            />
          )}
          <motion.div
            key={letter ?? '?'} className="absolute inset-0 grid place-items-center rounded-[inherit] bg-white"
            initial={letter ? { scale: 1.45, rotate: -9 } : false}
            animate={letter ? { scale: 1, rotate: 0 } : { rotate: [-5, 5, -5] }}
            transition={letter ? { type: 'spring', stiffness: 380, damping: 11 } : { duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
          >
            <Glyph l={letter ?? '?'} />
          </motion.div>
          <LandedNotice landed={landed} onDone={onDone} />
        </>
      )}
    </div>
  )
}

/** Avisa a tela só depois de o resultado estar visível. */
function LandedNotice({ landed, onDone }: { landed: boolean; onDone: () => void }) {
  const cb = useRef(onDone)
  cb.current = onDone
  useEffect(() => {
    if (landed) cb.current()
  }, [landed])
  return null
}

/* ---------- Tema ---------- */
export function ThemeCard({ theme }: { theme: Theme }) {
  const cat = CATEGORIES[theme.cat]
  // O tamanho segue a maior palavra (que não pode quebrar) e o comprimento total.
  const longest = Math.max(...theme.name.split(/[\s-]/).map((w) => w.length))
  const fit = Math.min(150 / longest, theme.name.length > 24 ? 11 : 18)
  return (
    <div className="flex h-full w-full flex-col justify-center gap-1.5 rounded-[inherit] px-4 text-white sm:px-6" style={{ background: cat.color }}>
      <span className="text-sm font-semibold sm:text-base">{cat.label}</span>
      <span className="font-title leading-[1.04] [overflow-wrap:anywhere]" style={{ fontSize: `min(${fit}cqw, 3.6rem)` }}>{theme.name}</span>
    </div>
  )
}

export function ThemeReel({ theme, pool, spinning, onDone }: { theme: Theme | null; pool: Theme[]; spinning: boolean; onDone: () => void }) {
  const calm = useReducedMotion()
  const box = useRef<HTMLDivElement>(null)
  const [landed, setLanded] = useState(!spinning)
  const items = useMemo(
    () => (theme && spinning ? [...Array.from({ length: 22 }, () => pick(pool)), theme].map((t) => <ThemeCard theme={t} />) : []),
    // A fita é montada uma vez por sorteio (o componente remonta a cada rodada).
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [theme],
  )
  return (
    <div ref={box} className="card @container relative h-full w-full [perspective:900px]" data-testid="theme" data-value={theme?.name ?? ''}>
      {!theme ? (
        <div className="flex h-full flex-col justify-center gap-1.5 px-4 sm:px-6">
          <span className="text-sm font-semibold text-soft sm:text-base">Tema</span>
          <span className="font-title text-[clamp(1.4rem,13cqw,3rem)] leading-[1.05]">Qual será o tema?</span>
        </div>
      ) : spinning && !landed ? (
        <Reel items={items} axis="x" duration={calm ? 0.25 : 3.3} onDone={() => { setLanded(true); sfx.theme(); burst(box.current, 45, ['#fff', '#ffc91f', CATEGORIES[theme.cat].color]) }} />
      ) : (
        <motion.div
          className="absolute inset-0 overflow-hidden rounded-[inherit]"
          initial={{ rotateX: -100, scale: 0.85 }} animate={{ rotateX: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 210, damping: 13 }}
        >
          <ThemeCard theme={theme} />
          <motion.div
            className="absolute inset-y-0 w-1/3 bg-linear-to-r from-transparent via-white/50 to-transparent"
            initial={{ x: '-150%', skewX: -18 }} animate={{ x: '450%' }} transition={{ duration: 0.9, delay: 0.25 }}
          />
        </motion.div>
      )}
      <LandedNotice landed={landed} onDone={onDone} />
    </div>
  )
}

/* ---------- Participante ---------- */
export function PlayerReel({ players, starter, label, spinning, onDone }: { label: string; players: Player[]; starter: Player | null; spinning: boolean; onDone: () => void }) {
  const calm = useReducedMotion()
  const box = useRef<HTMLDivElement>(null)
  const [landed, setLanded] = useState(!spinning)
  const [order, setOrder] = useState(players)
  const [lit, setLit] = useState<string | null>(null)

  useEffect(() => {
    if (!spinning || !starter) return
    const timers: ReturnType<typeof setTimeout>[] = []
    let t = 0
    const at = (delay: number, fn: () => void) => timers.push(setTimeout(fn, (t += delay)))
    if (!calm) {
      // 1) Embaralha as posições. Aqui Math.random basta: é só enfeite.
      for (let i = 0; i < 7; i++) at(210, () => { sfx.hop(); setOrder((o) => [...o].sort(() => Math.random() - 0.5)) })
      // 2) O holofote pula de avatar em avatar, cada vez mais devagar.
      let prev = ''
      const hops = 15
      for (let i = 0; i < hops; i++) {
        const options = players.filter((p) => p.id !== prev && !(i === hops - 2 && p.id === starter.id))
        const id = i === hops - 1 ? starter.id : (options[Math.floor(Math.random() * options.length)] ?? starter).id
        prev = id
        at(70 + (i / hops) ** 3 * 300, () => { sfx.hop(); setLit(id) })
      }
    }
    at(calm ? 300 : 450, () => { setLanded(true); sfx.player(); burst(box.current, 60, [starter.avatar.color, '#fff', '#ffc91f']) })
    return () => timers.forEach(clearTimeout)
    // Só `spinning`: ao pular a animação, os temporizadores pendentes são cancelados.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spinning])

  const crowd = !starter || (spinning && !landed)
  return (
    <div ref={box} className="card relative flex h-full w-full items-center overflow-hidden px-3 sm:px-5" data-testid="starter" data-value={starter?.name ?? ''}>
      {crowd ? (
        <div className="flex w-full items-center justify-center gap-[1.5%]">
          {order.map((p) => (
            <motion.div
              key={p.id} layout transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              className={`min-w-0 max-w-20 flex-1 rounded-2xl p-[1%] transition-colors duration-75 ${lit === p.id ? 'bg-sun' : ''}`}
            >
              <motion.div animate={{ scale: lit === p.id ? 1.12 : 1, opacity: lit && lit !== p.id ? 0.45 : 1 }} transition={{ duration: 0.08 }}>
                <Avatar look={p.avatar} className="h-auto w-full" />
              </motion.div>
            </motion.div>
          ))}
        </div>
      ) : (
        <motion.div key={starter.id} className="flex min-w-0 items-center gap-3 sm:gap-5" initial={{ scale: 0.5, x: -40 }} animate={{ scale: 1, x: 0 }} transition={{ type: 'spring', stiffness: 320, damping: 13 }}>
          <motion.div animate={{ y: [0, -7, 0] }} transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}>
            <Avatar look={starter.avatar} className="size-16 sm:size-20" />
          </motion.div>
          <p className="min-w-0">
            <span className="block text-sm font-semibold text-soft sm:text-base">{label}</span>
            <span className="block truncate font-title text-3xl leading-tight sm:text-4xl">{starter.name}</span>
          </p>
        </motion.div>
      )}
      <LandedNotice landed={landed} onDone={onDone} />
    </div>
  )
}
