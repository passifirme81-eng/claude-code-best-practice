import { motion } from 'framer-motion'
import { Pencil, Shuffle, Trash2, UserPlus } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Avatar, AVATAR_COLORS, AVATAR_PARTS, randomLook } from '../components/Avatar'
import { Button, Confirm, Page, Sheet } from '../components/ui'
import { uid } from '../lib/random'
import { normalize } from '../lib/scoring'
import { sfx } from '../lib/sound'
import { useGame } from '../state/GameContext'
import { MAX_PLAYERS, MIN_PLAYERS } from '../state/reducer'
import type { Player } from '../types'

function Editor({ player, isNew, taken, onSave, onClose }: { player: Player; isNew: boolean; taken: string[]; onSave: (p: Player) => void; onClose: () => void }) {
  const [name, setName] = useState(player.name)
  const [look, setLook] = useState(player.avatar)
  const [error, setError] = useState('')
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const clean = name.trim().replace(/\s+/g, ' ')
    if (!clean) return setError('Escreva um nome.')
    if (taken.includes(normalize(clean) || clean)) return setError('Já existe alguém com esse nome.')
    sfx.good()
    onSave({ ...player, name: clean, avatar: look })
  }
  const swatch = (on: boolean) => `grid place-items-center rounded-2xl border-3 transition-transform active:scale-90 ${on ? 'border-cobalt bg-mist' : 'border-transparent hover:bg-mist'}`
  return (
    <Sheet title={isNew ? 'Novo participante' : 'Editar participante'} onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <div className="flex items-center gap-4">
          <motion.div key={JSON.stringify(look)} initial={{ scale: 0.8, rotate: -8 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 400, damping: 12 }}>
            <Avatar look={look} className="size-28" />
          </motion.div>
          <div className="min-w-0 flex-1">
            <label htmlFor="player-name" className="text-sm font-bold">Nome</label>
            <input id="player-name" className="field" value={name} maxLength={16} autoComplete="off" aria-describedby="player-error" onChange={(e) => { setName(e.target.value); setError('') }} />
            <Button small tone="mist" className="mt-3" onClick={() => setLook(randomLook())}><Shuffle size={18} /> Surpresa</Button>
          </div>
        </div>
        <p id="player-error" role="alert" className="min-h-6 pt-1 text-sm font-semibold text-stop">{error}</p>
        <fieldset>
          <legend className="mb-1 text-sm font-bold">Cor</legend>
          <div className="grid grid-cols-6 gap-1">
            {AVATAR_COLORS.map((c, i) => (
              <button key={c} type="button" aria-label={`Cor ${i + 1}`} aria-pressed={look.color === c} className={`${swatch(look.color === c)} h-12`} onClick={() => { sfx.tap(); setLook({ ...look, color: c }) }}>
                <span className="size-8 rounded-full" style={{ background: c }} />
              </button>
            ))}
          </div>
        </fieldset>
        {(Object.keys(AVATAR_PARTS) as (keyof typeof AVATAR_PARTS)[]).map((part) => (
          <fieldset key={part} className="mt-3">
            <legend className="mb-1 text-sm font-bold">{AVATAR_PARTS[part].label}</legend>
            <div className="grid grid-cols-6 gap-1">
              {Array.from({ length: AVATAR_PARTS[part].count }, (_, i) => (
                <button key={i} type="button" aria-label={`${AVATAR_PARTS[part].label} ${i + 1}`} aria-pressed={look[part] === i} className={`${swatch(look[part] === i)} p-1`} onClick={() => { sfx.tap(); setLook({ ...look, [part]: i }) }}>
                  <Avatar look={{ ...look, [part]: i }} className="h-auto w-full max-w-12" />
                </button>
              ))}
            </div>
          </fieldset>
        ))}
        <Button type="submit" silent tone="sun" className="sticky bottom-3 mt-5 w-full">{isNew ? 'Adicionar à turma' : 'Salvar'}</Button>
      </form>
    </Sheet>
  )
}

export function PlayersScreen() {
  const { state, dispatch } = useGame()
  const [editing, setEditing] = useState<{ player: Player; isNew: boolean } | null>(null)
  const [removing, setRemoving] = useState<Player | null>(null)
  const { players } = state
  const full = players.length >= MAX_PLAYERS
  return (
    <Page title="Participantes">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {players.map((p, i) => (
          <motion.article
            key={p.id} layout initial={{ opacity: 0, scale: 0.6, rotate: i % 2 ? 6 : -6 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} whileHover={{ y: -6 }}
            transition={{ type: 'spring', stiffness: 280, damping: 18, delay: Math.min(i, 8) * 0.05 }} className="card overflow-hidden" data-testid="player-card"
          >
            <button type="button" className="relative grid w-full place-items-center pt-5" aria-label={`Editar ${p.name}`} onClick={() => { sfx.tap(); setEditing({ player: p, isNew: false }) }}>
              <span aria-hidden className="absolute inset-0 opacity-30" style={{ background: p.avatar.color }} />
              <motion.span className="relative -mb-1.5" animate={{ y: [0, -6, 0] }} transition={{ duration: 1.8 + (i % 3) * 0.4, repeat: Infinity, ease: 'easeInOut' }}><Avatar look={p.avatar} className="size-24 sm:size-32" /></motion.span>
            </button>
            <div className="relative bg-white p-3">
              <h2 className="truncate text-center font-title text-xl">{p.name}</h2>
              <div className="mt-2 mb-1 flex gap-2">
                <Button small tone="mist" className="min-w-0 flex-1" aria-label={`Alterar ${p.name}`} onClick={() => setEditing({ player: p, isNew: false })}><Pencil size={17} /> Editar</Button>
                <Button small icon tone="mist" className="w-11!" disabled={players.length <= MIN_PLAYERS} aria-label={`Remover ${p.name}`} onClick={() => setRemoving(p)}><Trash2 size={17} /></Button>
              </div>
            </div>
          </motion.article>
        ))}
      </div>
      <Button tone="sun" className="mt-7 min-h-14 w-full text-xl!" disabled={full} onClick={() => setEditing({ player: { id: uid(), name: '', avatar: randomLook() }, isNew: true })}>
        <UserPlus /> Adicionar participante
      </Button>
      <p className="mt-3 text-center font-medium text-white">
        {full ? `A turma está completa: ${MAX_PLAYERS} pessoas.` : `${players.length} na turma. Mínimo de ${MIN_PLAYERS}, máximo de ${MAX_PLAYERS}.`}
      </p>
      {editing && (
        <Editor
          {...editing} taken={players.filter((p) => p.id !== editing.player.id).map((p) => normalize(p.name) || p.name)}
          onSave={(player) => { dispatch({ type: 'savePlayer', player }); setEditing(null) }} onClose={() => setEditing(null)}
        />
      )}
      {removing && (
        <Confirm title={`Remover ${removing.name}?`} text="Os pontos saem da classificação. As rodadas antigas continuam no histórico." yes="Remover" onYes={() => dispatch({ type: 'removePlayer', id: removing.id })} onClose={() => setRemoving(null)} />
      )}
    </Page>
  )
}
