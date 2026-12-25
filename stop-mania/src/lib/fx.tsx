import { useEffect, useRef } from 'react'

/** Partículas em um único <canvas>: centenas de confetes sem criar elementos na página. */
interface Particle {
  x: number; y: number; vx: number; vy: number
  size: number; color: string; round: boolean
  rot: number; spin: number; life: number; ttl: number; gravity: number
}

const COLORS = ['#ffc91f', '#e0262b', '#ffffff', '#3ddc97', '#ff7eb6', '#5cc8ff']
let particles: Particle[] = []
let wake: (() => void) | null = null

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const rnd = (a: number, b: number) => a + Math.random() * (b - a)

function add(p: Pick<Particle, 'x' | 'y' | 'vx' | 'vy'> & Partial<Particle>, colors = COLORS) {
  particles.push({
    size: rnd(6, 13), color: colors[Math.floor(Math.random() * colors.length)], round: Math.random() < 0.3,
    rot: rnd(0, 6), spin: rnd(-9, 9), life: 0, ttl: rnd(0.8, 1.5), gravity: 900, ...p,
  })
}

/** Explosão a partir do centro de um elemento. */
export function burst(el: Element | null, count = 70, colors?: string[]) {
  if (!el || calm()) return
  const r = el.getBoundingClientRect()
  for (let i = 0; i < count; i++) {
    const angle = rnd(0, Math.PI * 2)
    const speed = rnd(160, 720)
    add({ x: r.x + r.width / 2, y: r.y + r.height / 2, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 160 }, colors)
  }
  wake?.()
}

/** Festa da vitória: dois canhões laterais e chuva de confete. */
export function celebrate() {
  if (calm()) return
  const { innerWidth: w, innerHeight: h } = window
  const volley = () => {
    for (let i = 0; i < 55; i++) {
      add({ x: 0, y: h * 0.75, vx: rnd(150, 750), vy: rnd(-1150, -450), ttl: rnd(1.8, 3) })
      add({ x: w, y: h * 0.75, vx: rnd(-750, -150), vy: rnd(-1150, -450), ttl: rnd(1.8, 3) })
    }
    wake?.()
  }
  volley()
  setTimeout(volley, 420)
  for (let i = 0; i < 110; i++) add({ x: rnd(0, w), y: rnd(-h, 0), vx: rnd(-40, 40), vy: rnd(120, 300), ttl: rnd(3, 5), gravity: 60 })
  wake?.()
}

export function FxCanvas() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    const g = canvas.getContext('2d')!
    let frame = 0
    let last = 0
    const fit = () => {
      const dpr = Math.min(devicePixelRatio, 2)
      canvas.width = innerWidth * dpr
      canvas.height = innerHeight * dpr
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    const step = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.04)
      last = now
      g.clearRect(0, 0, innerWidth, innerHeight)
      particles = particles.filter((p) => p.life < p.ttl && p.y < innerHeight + 40)
      for (const p of particles) {
        p.life += dt
        p.vy += p.gravity * dt
        p.vx *= 1 - 1.4 * dt
        p.x += p.vx * dt
        p.y += p.vy * dt
        p.rot += p.spin * dt
        g.save()
        g.globalAlpha = Math.min(1, (p.ttl - p.life) * 2.5)
        g.translate(p.x, p.y)
        g.rotate(p.rot)
        g.fillStyle = p.color
        if (p.round) {
          g.beginPath()
          g.arc(0, 0, p.size / 2, 0, 7)
          g.fill()
        } else {
          g.scale(1, Math.cos(p.rot * 1.7)) // papelzinho girando no ar
          g.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66)
        }
        g.restore()
      }
      // Sem partículas, o laço dorme e não gasta bateria.
      frame = particles.length ? requestAnimationFrame(step) : 0
    }
    wake = () => {
      if (frame) return
      last = performance.now()
      frame = requestAnimationFrame(step)
    }
    fit()
    addEventListener('resize', fit)
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener('resize', fit)
      wake = null
    }
  }, [])
  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-50 h-full w-full" />
}
