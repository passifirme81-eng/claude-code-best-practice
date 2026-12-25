import { animate, motion } from 'framer-motion'
import { ArrowLeft, Minus, Plus, Volume2, VolumeX, X } from 'lucide-react'
import { useEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { go, type Screen } from '../lib/router'
import { configureFeedback, sfx } from '../lib/sound'
import { useGame } from '../state/GameContext'

type Tone = 'white' | 'sun' | 'stop' | 'leaf' | 'sea' | 'mist'
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  tone?: Tone
  small?: boolean
  icon?: boolean
  /** Sem o "toque" padrão, para ações que já têm som próprio. */
  silent?: boolean
}

export function Button({ tone = 'white', small, icon, silent, className = '', onClick, ...rest }: ButtonProps) {
  return (
    <button
      type="button"
      {...rest}
      className={`btn btn-${tone} ${small ? 'btn-sm' : ''} ${icon ? 'btn-icon' : ''} ${className}`}
      onClick={(e) => {
        if (!silent) sfx.tap()
        onClick?.(e)
      }}
    />
  )
}

export function SoundButton() {
  const { state, dispatch } = useGame()
  const on = state.settings.sound
  return (
    <Button
      icon silent aria-pressed={on} aria-label={on ? 'Desligar som' : 'Ligar som'}
      onClick={() => {
        configureFeedback(!on, state.settings.vibrate)
        dispatch({ type: 'settings', patch: { sound: !on } })
        sfx.good()
      }}
    >
      {on ? <Volume2 /> : <VolumeX />}
    </Button>
  )
}

/** Moldura das telas: barra superior, título e entrada animada. */
export function Page({ title, back = 'inicio', actions, wide, children }: {
  title: ReactNode; back?: Screen; actions?: ReactNode; wide?: boolean; children: ReactNode
}) {
  return (
    <div className={`mx-auto flex min-h-dvh w-full flex-col px-4 pt-[max(14px,env(safe-area-inset-top))] pb-[calc(28px+env(safe-area-inset-bottom))] sm:px-6 ${wide ? 'max-w-6xl' : 'max-w-4xl'}`}>
      <header className="mb-5 flex items-center gap-3">
        <Button icon aria-label="Voltar" onClick={() => go(back)}><ArrowLeft /></Button>
        <h1 className="min-w-0 flex-1 truncate font-title text-2xl text-white sm:text-3xl">{title}</h1>
        {actions}
      </header>
      {children}
    </div>
  )
}

/** Janela sobre <dialog> nativo: Esc, foco preso e leitor de tela já resolvidos. */
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current!
    if (!d.open) d.showModal()
    return () => d.close()
  }, [])
  return (
    <dialog
      ref={ref} className="sheet" aria-label={title}
      onCancel={(e) => { e.preventDefault(); onClose() }}
      onMouseDown={(e) => e.target === ref.current && onClose()}
    >
      <div className="p-5 sm:p-6">
        <div className="mb-4 flex items-start justify-between gap-3">
          <h2 className="font-title text-2xl leading-tight">{title}</h2>
          <Button icon small tone="mist" aria-label="Fechar" onClick={onClose}><X size={20} /></Button>
        </div>
        {children}
      </div>
    </dialog>
  )
}

export function Confirm({ title, text, yes, onYes, onClose }: {
  title: string; text: string; yes: string; onYes: () => void; onClose: () => void
}) {
  return (
    <Sheet title={title} onClose={onClose}>
      <p className="mb-6 text-soft">{text}</p>
      <div className="flex flex-wrap justify-end gap-3">
        <Button tone="mist" onClick={onClose}>Cancelar</Button>
        <Button tone="stop" onClick={() => { onYes(); onClose() }}>{yes}</Button>
      </div>
    </Sheet>
  )
}

export function Toggle({ on, label, onChange }: { on: boolean; label: string; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button" role="switch" aria-checked={on} aria-label={label}
      onClick={() => { sfx.tap(); onChange(!on) }}
      className={`flex h-9 w-16 shrink-0 items-center rounded-full p-1 transition-colors ${on ? 'justify-end bg-leaf' : 'justify-start bg-[#8397a8]'}`}
    >
      <motion.span layout transition={{ type: 'spring', stiffness: 600, damping: 32 }} className="size-7 rounded-full bg-white shadow" />
    </button>
  )
}

export function Stepper({ value, label, min = 0, max = 100, step = 1, onChange }: {
  value: number; label: string; min?: number; max?: number; step?: number; onChange: (v: number) => void
}) {
  const set = (v: number) => onChange(Math.min(max, Math.max(min, v)))
  return (
    <div className="flex shrink-0 items-center gap-2" role="group" aria-label={label}>
      <Button icon small tone="mist" aria-label={`Diminuir: ${label}`} disabled={value <= min} onClick={() => set(value - step)}><Minus size={18} /></Button>
      <output className="w-9 text-center font-title text-xl tabular-nums">{value}</output>
      <Button icon small tone="mist" aria-label={`Aumentar: ${label}`} disabled={value >= max} onClick={() => set(value + step)}><Plus size={18} /></Button>
    </div>
  )
}

/** Número que "conta" até o novo valor. */
export function CountUp({ value, from }: { value: number; from?: number }) {
  const [shown, setShown] = useState(from ?? value)
  const prev = useRef(from ?? value)
  useEffect(() => {
    const c = animate(prev.current, value, { duration: 0.9, ease: 'easeOut', onUpdate: (v) => setShown(Math.round(v)) })
    prev.current = value
    return () => c.stop()
  }, [value])
  return <span className="tabular-nums">{shown}</span>
}
