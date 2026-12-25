import { motion } from 'framer-motion'
import { ThumbsDown, ThumbsUp } from 'lucide-react'
import { tally } from '../lib/scoring'
import { sfx } from '../lib/sound'
import type { Answer, Player } from '../types'
import { Avatar } from './Avatar'
import { Button, Sheet } from './ui'

const RESULT = {
  empty: 'Cada pessoa escolhe se a resposta vale.',
  tie: 'Deu empate. Conversem e mudem um voto, ou fechem e decidam em VALIDAR ou NÃO VALE.',
  valid: 'Pela maioria, vale.',
  invalid: 'Pela maioria, não vale.',
}

/** Votação coletiva: quem respondeu não vota na própria resposta. */
export function VoteSheet({ player, answer, letter, theme, voters, onChange, onClose }: {
  player: Player; answer: Answer; letter: string; theme: string; voters: Player[]
  onChange: (patch: Partial<Answer>) => void; onClose: () => void
}) {
  const { yes, no, result } = tally(answer.votes)
  const vote = (id: string, v: boolean) => {
    sfx.tap()
    const { [id]: old, ...rest } = answer.votes
    onChange({ votes: old === v ? rest : { ...rest, [id]: v } })
  }
  const decided = result === 'valid' || result === 'invalid'
  return (
    <Sheet title={`"${answer.text.trim()}" vale?`} onClose={onClose}>
      <p className="text-soft">Resposta de {player.name}. Letra {letter}, tema {theme}.</p>
      <div className="my-4 flex h-12 overflow-hidden rounded-2xl bg-mist font-title text-lg text-white">
        <motion.div className="grid place-items-center overflow-hidden bg-leaf" initial={false} animate={{ flexGrow: yes, minWidth: yes ? 84 : 0 }} style={{ flexBasis: 0 }}>{yes > 0 && <span className="whitespace-nowrap">Vale {yes}</span>}</motion.div>
        <motion.div className="grid place-items-center overflow-hidden bg-stop" initial={false} animate={{ flexGrow: no, minWidth: no ? 112 : 0 }} style={{ flexBasis: 0 }}>{no > 0 && <span className="whitespace-nowrap">Não vale {no}</span>}</motion.div>
      </div>
      <ul className="grid gap-2.5">
        {voters.map((p) => (
          <li key={p.id} className="flex items-center gap-3">
            <Avatar look={p.avatar} className="size-11" />
            <span className="min-w-0 flex-1 truncate font-bold">{p.name}</span>
            <Button small icon silent tone={answer.votes[p.id] === true ? 'leaf' : 'mist'} aria-pressed={answer.votes[p.id] === true} aria-label={`${p.name}: vale`} onClick={() => vote(p.id, true)}><ThumbsUp size={20} /></Button>
            <Button small icon silent tone={answer.votes[p.id] === false ? 'stop' : 'mist'} aria-pressed={answer.votes[p.id] === false} aria-label={`${p.name}: não vale`} onClick={() => vote(p.id, false)}><ThumbsDown size={20} /></Button>
          </li>
        ))}
      </ul>
      <p role="status" className="mt-5 mb-3 font-semibold">{RESULT[result]}</p>
      <Button
        silent tone="sun" className="w-full" disabled={!decided}
        onClick={() => {
          if (!decided) return
          if (result === 'valid') sfx.good()
          else sfx.bad()
          onChange({ verdict: result })
          onClose()
        }}
      >
        Aplicar resultado da votação
      </Button>
    </Sheet>
  )
}
