import { motion } from 'framer-motion'
import { Ban, Check, CircleHelp, Copy, TriangleAlert, Vote, X } from 'lucide-react'
import { hintFor, type Score } from '../lib/scoring'
import { sfx } from '../lib/sound'
import type { Answer, Player, Theme, Verdict } from '../types'
import { Avatar } from './Avatar'
import { Button } from './ui'

export const VERDICTS: Record<Verdict, { label: string; className: string }> = {
  pending: { label: 'A decidir', className: 'bg-sun text-ink' },
  valid: { label: 'Válida', className: 'bg-leaf text-white' },
  invalid: { label: 'Não vale', className: 'bg-stop text-white' },
  annulled: { label: 'Anulada', className: 'bg-soft text-white' },
}

/** Julgamento de uma resposta: a dica orienta, os quatro botões decidem. */
export function ReviewCard({ player, answer, score, letter, theme, onChange, onVote }: {
  player: Player; answer: Answer; score: Score; letter: string; theme: Theme
  onChange: (patch: Partial<Answer>) => void; onVote: () => void
}) {
  const filled = !!answer.text.trim()
  const hint = filled ? hintFor(answer.text, letter, theme) : null
  const verdict = VERDICTS[answer.verdict]
  const decide = (v: Verdict) => {
    // Tocar de novo na mesma decisão desfaz.
    const next = answer.verdict === v ? 'pending' : v
    if (next === 'valid') sfx.good()
    else if (next === 'pending') sfx.tap()
    else sfx.bad()
    onChange({ verdict: next })
  }
  const tone = (v: Verdict, on: 'leaf' | 'stop' | 'sea') => (answer.verdict === v ? on : 'mist')

  return (
    <motion.li layout="position" className="card p-4" data-testid={`review-${player.name}`}>
      <div className="flex items-center gap-3">
        <motion.div key={answer.verdict} animate={answer.verdict === 'invalid' ? { x: [0, -7, 7, -5, 0] } : answer.verdict === 'valid' ? { y: [0, -14, 0] } : {}} transition={{ duration: 0.4 }}>
          <Avatar look={player.avatar} className="size-14" />
        </motion.div>
        <div className="min-w-0 flex-1">
          <label htmlFor={`rev-${player.id}`} className="block truncate text-sm font-bold">{player.name}</label>
          <input
            id={`rev-${player.id}`} className="field" value={answer.text} maxLength={60} placeholder="Em branco" autoComplete="off" spellCheck={false}
            // Mudou o texto, a decisão e os votos antigos deixam de valer.
            onChange={(e) => onChange({ text: e.target.value, verdict: 'pending', votes: {}, markedRepeat: false })}
          />
        </div>
        <div className="w-16 shrink-0 text-center">
          <motion.div key={score.points} initial={{ scale: 1.6 }} animate={{ scale: 1 }} className="font-title text-3xl leading-none tabular-nums" data-testid="points">
            {filled && answer.verdict === 'pending' ? '…' : score.points}
          </motion.div>
          <div className="text-[13px] font-semibold text-soft">pontos</div>
        </div>
      </div>

      {filled && hint ? (
        <>
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm font-semibold">
            <span className={`rounded-full px-2.5 py-0.5 ${verdict.className}`}>{verdict.label}{score.repeated && ' e repetida'}</span>
            <span className={`flex min-w-0 items-center gap-1.5 ${hint.ok ? 'text-leaf' : 'text-[#a33a00]'}`}>
              {hint.ok ? <CircleHelp size={16} className="shrink-0" /> : <TriangleAlert size={16} className="shrink-0" />}{hint.text}
            </span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-x-2.5 gap-y-3">
            <Button small silent tone={tone('valid', 'leaf')} aria-pressed={answer.verdict === 'valid'} onClick={() => decide('valid')}><Check size={18} strokeWidth={3} /> VALIDAR</Button>
            <Button small silent tone={tone('invalid', 'stop')} aria-pressed={answer.verdict === 'invalid'} onClick={() => decide('invalid')}><X size={18} strokeWidth={3} /> NÃO VALE</Button>
            <Button small tone="mist" onClick={onVote}><Vote size={18} /> VOTAR</Button>
            <Button small silent tone={tone('annulled', 'sea')} aria-pressed={answer.verdict === 'annulled'} onClick={() => decide('annulled')} className="text-[13px]!"><Ban size={16} className="shrink-0" /> ANULAR RESPOSTA</Button>
          </div>
          {answer.verdict === 'valid' && (!score.repeated || answer.markedRepeat) && (
            <button type="button" onClick={() => { sfx.tap(); onChange({ markedRepeat: !answer.markedRepeat }) }} className="mt-3 flex min-h-11 items-center gap-2 text-left text-sm font-semibold text-cobalt underline underline-offset-4">
              <Copy size={16} className="shrink-0" /> {answer.markedRepeat ? 'Contar como exclusiva' : 'É igual à de outra pessoa? Contar como repetida'}
            </button>
          )}
        </>
      ) : null}
    </motion.li>
  )
}
