import { motion } from 'framer-motion'
import { Check, Lock } from 'lucide-react'
import { useState } from 'react'
import type { Answer, Player } from '../types'
import { Avatar } from './Avatar'

/** Resposta durante o jogo. Com "esconder respostas", some assim que a pessoa sai do campo. */
export function AnswerField({ player, answer, current, hide, letter, onChange }: {
  player: Player; answer: Answer; current: boolean; hide: boolean; letter: string; onChange: (text: string) => void
}) {
  const [editing, setEditing] = useState(false)
  const filled = !!answer.text.trim()
  const masked = hide && filled && !editing
  return (
    <li className={`flex items-center gap-3 px-3 py-2 transition-colors ${current ? 'bg-mist' : ''}`}>
      <Avatar look={player.avatar} className="size-12" />
      <div className="min-w-0 flex-1">
        <label htmlFor={`play-${player.id}`} className="flex items-center gap-2 text-sm font-bold">
          <span className="truncate">{player.name}</span>
          {current && <span className="shrink-0 rounded-full bg-sun px-2 text-[13px]">na vez</span>}
        </label>
        {masked ? (
          <button type="button" id={`play-${player.id}`} onClick={() => setEditing(true)} className="field flex items-center gap-2 bg-mist! text-left text-soft">
            <Lock size={16} className="shrink-0" /> <span className="truncate">Resposta guardada</span>
          </button>
        ) : (
          <input
            id={`play-${player.id}`} className="field" value={answer.text} maxLength={60} autoFocus={editing}
            autoComplete="off" autoCapitalize="sentences" spellCheck={false} enterKeyHint="done"
            placeholder={`Resposta com ${letter}`}
            onFocus={() => setEditing(true)} onBlur={() => setEditing(false)}
            onChange={(e) => onChange(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
          />
        )}
      </div>
      <motion.span
        aria-hidden initial={false} animate={{ scale: filled ? 1 : 0 }} transition={{ type: 'spring', stiffness: 500, damping: 18 }}
        className="grid size-7 shrink-0 place-items-center rounded-full bg-leaf text-white"
      >
        <Check size={18} strokeWidth={3} />
      </motion.span>
    </li>
  )
}
