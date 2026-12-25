import { memo } from 'react'
import { pick, randomInt } from '../lib/random'
import type { AvatarLook } from '../types'

/** Bichinhos em SVG montados por peças: corpo, olhos, boca e enfeite. */
export const AVATAR_COLORS = ['#ff8a1f', '#ff5d8f', '#e8434a', '#ffc91f', '#8fd14f', '#2ec27e', '#23c4c4', '#2fa8ff', '#6f86ff', '#a06bff', '#c98a5b', '#8fa3b5']

const INK = '#12263a'
const SHAPES = [
  'M50 22C74 22 86 40 86 62S72 96 50 96 14 84 14 62 26 22 50 22Z',
  'M30 24H70Q86 24 86 40V80Q86 96 70 96H30Q14 96 14 80V40Q14 24 30 24Z',
  'M35 22H65L87 44V74L65 96H35L13 74V44Z',
  'M50 16C60 34 87 48 87 70 87 87 70 96 50 96S13 87 13 70C13 48 40 34 50 16Z',
  'M50 22C60 14 74 22 75 34 88 37 93 52 84 62 91 75 81 89 68 87 60 98 40 98 32 87 19 89 9 75 16 62 7 52 12 37 25 34 26 22 40 14 50 22Z',
]

const eye = (x: number, y = 54, r = 9) => (
  <g key={x}>
    <circle cx={x} cy={y} r={r} fill="#fff" />
    <circle cx={x + 1} cy={y + 1} r={r * 0.55} fill={INK} />
    <circle cx={x + 3} cy={y - 2} r={r * 0.2} fill="#fff" />
  </g>
)
const EYES = [
  <g fill={INK}><circle cx="37" cy="54" r="5" /><circle cx="63" cy="54" r="5" /></g>,
  <>{eye(36)}{eye(64)}</>,
  eye(50, 52, 15),
  <g fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round"><path d="M29 56q8-10 16 0M55 56q8-10 16 0" /></g>,
  <>{eye(35)}{eye(65)}<g fill="none" stroke={INK} strokeWidth="3.5"><circle cx="35" cy="54" r="12.5" /><circle cx="65" cy="54" r="12.5" /><path d="M47.500 54h5" /></g></>,
  <g><path d="M22 46h56v7q0 11-13 11-10 0-13-11h-4q-3 11-13 11-13 0-13-11z" fill={INK} /><path d="M29 50l7 0-5 8zM59 50l7 0-5 8z" fill="#fff" opacity=".55" /></g>,
]
const MOUTHS = [
  <path d="M36 72q14 13 28 0" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />,
  <g><path d="M34 70h32q-2 18-16 18T34 70z" fill={INK} /><path d="M42 83q8-6 16 0-3 5-8 5t-8-5z" fill="#ff6b7d" /></g>,
  <g><rect x="35" y="70" width="30" height="13" rx="6" fill="#fff" stroke={INK} strokeWidth="3" /><path d="M45 70v13M55 70v13" stroke={INK} strokeWidth="2.500" /></g>,
  <g><path d="M37 71q13 11 26 0" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" /><path d="M50 76h11v6a5.500 5.500 0 0 1-11 0z" fill="#ff6b7d" stroke={INK} strokeWidth="2.500" /></g>,
  <path d="M40 77q14 3 22-7" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />,
  <ellipse cx="50" cy="77" rx="6" ry="7" fill={INK} />,
]
const TOPPERS = [
  null,
  <g stroke={INK} strokeWidth="3.500" fill="#ffc91f"><path d="M38 28L30 10M62 28l8-18" /><circle cx="30" cy="9" r="5.500" /><circle cx="70" cy="9" r="5.500" /></g>,
  <g fill="#fff" stroke={INK} strokeWidth="3" strokeLinejoin="round"><path d="M22 36Q12 22 18 8q6 14 18 18zM78 36q10-14 4-28-6 14-18 18z" /></g>,
  <g><path d="M22 34q2-24 28-24t28 24z" fill="#e0262b" /><path d="M20 32h42q24 0 32 6-14 4-32 3H20z" fill="#95090f" /><circle cx="50" cy="10" r="3.500" fill="#95090f" /></g>,
  <path d="M26 34q-4-12 6-14-1-11 11-9 6-10 15-2 12-5 13 7 9 6 2 18-23-12-47 0z" fill={INK} />,
  <g><path d="M27 30L23 6l14 11L50 2l13 15L77 6l-4 24z" fill="#ffc91f" stroke="#b87900" strokeWidth="3" strokeLinejoin="round" /><circle cx="50" cy="21" r="3.500" fill="#e0262b" /></g>,
  <g fill="#ff3f7d" stroke="#a80f45" strokeWidth="2.500" strokeLinejoin="round"><path d="M50 22L26 8q-5 14 2 26zM50 22L74 8q5 14-2 26z" /><circle cx="50" cy="22" r="6.500" /></g>,
  <g><path d="M50 28V14" stroke="#14713a" strokeWidth="4" strokeLinecap="round" /><path d="M50 16Q34 18 30 3q18-2 20 13zM50 18q3-16 21-13-3 15-21 13z" fill="#2ec27e" stroke="#14713a" strokeWidth="2.500" /></g>,
]

export const AVATAR_PARTS = {
  shape: { label: 'Corpo', count: SHAPES.length },
  eyes: { label: 'Olhos', count: EYES.length },
  mouth: { label: 'Boca', count: MOUTHS.length },
  topper: { label: 'Enfeite', count: TOPPERS.length },
} as const

export const randomLook = (): AvatarLook => ({
  color: pick(AVATAR_COLORS),
  shape: randomInt(SHAPES.length),
  eyes: randomInt(EYES.length),
  mouth: randomInt(MOUTHS.length),
  topper: randomInt(TOPPERS.length),
})

export const Avatar = memo(function Avatar({ look, className = 'size-14' }: { look: AvatarLook; className?: string }) {
  const body = SHAPES[look.shape] ?? SHAPES[0]
  return (
    <svg viewBox="0 -2 100 102" className={`shrink-0 ${className}`} aria-hidden>
      <path d={body} fill={look.color} />
      <path d={body} fill="none" stroke={INK} strokeOpacity=".22" strokeWidth="3" />
      <ellipse cx="33" cy="38" rx="9" ry="5" fill="#fff" opacity=".45" transform="rotate(-28 33 38)" />
      <g fill="#ff3f5e" opacity=".3"><circle cx="25" cy="69" r="5" /><circle cx="75" cy="69" r="5" /></g>
      {EYES[look.eyes]}
      {MOUTHS[look.mouth]}
      {TOPPERS[look.topper]}
    </svg>
  )
})
