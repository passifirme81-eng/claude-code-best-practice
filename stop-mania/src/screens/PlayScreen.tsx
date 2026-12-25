import { AnimatePresence, motion } from 'framer-motion'
import { Check, CheckCheck, ChevronsRight, Dices, FastForward, Flag, ListChecks, Pencil, Play, RotateCw, Trophy } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnswerField } from '../components/AnswerField'
import { Avatar } from '../components/Avatar'
import { Champions } from '../components/Champions'
import { StopSign } from '../components/Logo'
import { LetterReel, PlayerReel, ThemeReel } from '../components/reels'
import { ReviewCard } from '../components/ReviewCard'
import { Scoreboard } from '../components/Scoreboard'
import { Timer } from '../components/Timer'
import { Button, Confirm, Page, SoundButton } from '../components/ui'
import { VoteSheet } from '../components/VoteSheet'
import { celebrate } from '../lib/fx'
import { go } from '../lib/router'
import { hintFor, ranking, scoreRound } from '../lib/scoring'
import { sfx } from '../lib/sound'
import { useGame } from '../state/GameContext'
import { activeThemes, drawRound, matchRounds, nextNumber } from '../state/reducer'
import type { Player } from '../types'

export function PlayScreen() {
  const { state, dispatch } = useGame()
  const { current: round, players, settings } = state
  const phase = round?.phase ?? 'ready'
  const [flash, setFlash] = useState(false)
  const [ask, setAsk] = useState<'draw' | 'round' | null>(null)
  const [voting, setVoting] = useState<string | null>(null)
  const [nudge, setNudge] = useState(0)
  const landed = useRef(new Set<string>())
  const endSpin = useRef<ReturnType<typeof setTimeout>>(undefined)
  const pool = useMemo(() => activeThemes(state), [state.customThemes, state.disabledThemes]) // eslint-disable-line react-hooks/exhaustive-deps

  const byId = (id: string) => players.find((p) => p.id === id)
  const inRound = (round?.order ?? []).map(byId).filter((p): p is Player => !!p)
  const hasAnswers = !!round && round.phase !== 'result' && Object.values(round.answers).some((a) => a.text.trim())
  const spinning = phase === 'spinning'

  // Saiu da tela no meio da roleta? Ao voltar, ela gira de novo até o mesmo resultado.
  const phaseRef = useRef(phase)
  phaseRef.current = phase
  useEffect(() => () => clearTimeout(endSpin.current), [])

  const draw = () => {
    clearTimeout(endSpin.current)
    landed.current.clear()
    sfx.start()
    dispatch({ type: 'draw', round: drawRound(state) })
    scrollTo({ top: 0, behavior: 'smooth' })
  }
  const newRound = () => {
    dispatch({ type: 'newRound' })
    scrollTo({ top: 0, behavior: 'smooth' })
  }
  const finishSpin = () => {
    clearTimeout(endSpin.current)
    dispatch({ type: 'spinEnd' })
  }
  /** Quando as três roletas pararem, a rodada começa. */
  const land = (which: string) => {
    if (phaseRef.current !== 'spinning') return
    landed.current.add(which)
    if (landed.current.size === 3) endSpin.current = setTimeout(finishSpin, 700)
  }
  const callStop = useCallback(() => {
    sfx.stop()
    setFlash(true)
    ;(document.activeElement as HTMLElement | null)?.blur()
    setTimeout(() => {
      dispatch({ type: 'stop' })
      scrollTo(0, 0)
    }, 350)
    setTimeout(() => setFlash(false), 1500)
  }, [dispatch])

  /* ----- Vez de cada um ----- */
  const turn = round?.turn ?? 0
  const current = inRound[turn] ?? null
  const upNext = inRound[turn + 1]
  const waiting = phase === 'playing' && !round!.started
  const timeUp = phase === 'playing' && round!.pausedLeft === 0
  const begin = () => {
    sfx.start()
    dispatch({ type: 'begin', now: Date.now() })
  }
  const passTo = (index: number) => {
    sfx.player()
    ;(document.activeElement as HTMLElement | null)?.blur()
    dispatch({ type: 'turn', index })
  }
  /** Acabou o tempo de alguém: só a última pessoa encerra a rodada. */
  const endTurn = () => {
    dispatch({ type: 'timeUp' })
    if (upNext) sfx.stop()
    else callStop()
  }
  // INICIAR nunca pode ficar escondido abaixo da dobra.
  const action = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (waiting) action.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [waiting, turn])

  /* ----- Revisão ----- */
  const scores = round ? scoreRound(round.answers, settings) : {}
  const pending = inRound.filter((p) => round!.answers[p.id].text.trim() && round!.answers[p.id].verdict === 'pending')
  const easy = round ? pending.filter((p) => hintFor(round.answers[p.id].text, round.letter, round.theme).ok) : []
  const finish = () => {
    if (pending.length) {
      sfx.bad()
      setNudge((n) => n + 1)
      document.querySelector(`[data-testid="review-${CSS.escape(pending[0].name)}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    dispatch({ type: 'finish', now: Date.now() })
    scrollTo(0, 0)
    if (Object.values(scores).some((s) => s.points > 0)) {
      sfx.victory()
      celebrate()
    }
  }

  /* ----- Resultado ----- */
  const rounds = matchRounds(state)
  const record = phase === 'result' ? state.history.find((r) => r.id === round!.id) : undefined
  const matchOver = settings.roundsPerMatch > 0 && rounds.filter((r) => r.scored).length >= settings.roundsPerMatch
  const winners = (record?.entries ?? []).filter((e) => record!.winners.includes(e.playerId))

  const number = round?.number ?? nextNumber(state)
  const starter = round ? (byId(round.starterId) ?? null) : null
  const voter = voting ? byId(voting) : undefined
  const reel = { spinning, onDone: () => {} }

  /** Botões presentes em toda a rodada. */
  const roundButtons = (
    <div className="grid grid-cols-2 gap-3">
      <Button tone="sun" silent className="px-2! whitespace-nowrap" onClick={() => (hasAnswers ? setAsk('draw') : draw())}><RotateCw size={20} className="shrink-0" /> SORTEIO</Button>
      <Button className="px-2! text-base! whitespace-nowrap" onClick={() => (hasAnswers ? setAsk('round') : newRound())}><Flag size={20} className="shrink-0" /> NOVA RODADA</Button>
    </div>
  )

  return (
    <Page
      wide
      title={<>Rodada {number}{settings.roundsPerMatch > 0 && <span className="text-white/80"> de {Math.max(number, settings.roundsPerMatch)}</span>}</>}
      actions={<><Button icon aria-label="Placar geral" onClick={() => go('placar')}><Trophy /></Button><SoundButton /></>}
    >
      {phase !== 'result' && (
        <div className={`grid flex-1 gap-6 ${phase === 'playing' || phase === 'review' ? 'items-start lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]' : 'mx-auto w-full max-w-2xl content-start short:max-w-none short:grid-cols-[1.4fr_1fr]'}`}>
          {/* Palco: letra, tema e quem começa. A key remonta as roletas a cada sorteio. */}
          <div className={`grid gap-4 ${phase === 'playing' || phase === 'review' ? 'lg:sticky lg:top-6' : ''}`}>
            <div key={round?.id ?? 'ready'} className="grid gap-4">
              <div className="flex h-[clamp(112px,min(38vw,30dvh),230px)] gap-4">
                <LetterReel {...reel} letter={round?.letter ?? null} pool={settings.letters} onDone={() => land('letter')} />
                <div className="min-w-0 flex-1"><ThemeReel {...reel} theme={round?.theme ?? null} pool={pool} onDone={() => land('theme')} /></div>
              </div>
              <div className="h-[clamp(84px,14dvh,112px)]"><PlayerReel {...reel} players={players} starter={phase === 'playing' ? current : starter} label={phase === 'playing' && turn > 0 ? `Agora é a vez de (${turn + 1} de ${inRound.length})` : phase === 'review' ? 'Quem começou' : 'Quem começa'} onDone={() => land('starter')} /></div>
            </div>

            {phase === 'playing' && round && (
              <>
                {round.duration > 0 && (
                  <Timer
                    endsAt={round.endsAt} pausedLeft={waiting ? round.duration * 1000 : round.pausedLeft} total={round.duration} onEnd={endTurn}
                    onToggle={waiting || timeUp ? undefined : () => dispatch({ type: 'togglePause', now: Date.now() })}
                  />
                )}
                <div ref={action} className="grid scroll-my-4 gap-4">
                  {waiting && current && (
                    <motion.div key={`go-${turn}`} initial={{ scale: 0.6 }} animate={{ scale: [1, 1.03, 1] }} transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}>
                      <Button silent tone="leaf" className="min-h-[76px] w-full rounded-[22px]! text-4xl!" onClick={begin}><Play fill="currentColor" size={32} /> INICIAR</Button>
                    </motion.div>
                  )}
                  {timeUp && <p role="status" className="text-center font-title text-2xl text-white">Acabou o tempo de {current?.name}!</p>}
                  {!waiting && !timeUp && (
                    <motion.button
                      type="button" onClick={callStop} aria-label="STOP!" disabled={flash}
                      className="mx-auto my-1 w-[clamp(130px,min(44vw,30dvh),210px)] drop-shadow-[0_12px_16px_#02203c80]"
                      initial={{ scale: 0 }} animate={{ scale: 1 }} whileHover={{ scale: 1.05, rotate: -3 }} whileTap={{ scale: 0.88 }}
                      transition={{ type: 'spring', stiffness: 380, damping: 14 }}
                    >
                      <StopSign />
                    </motion.button>
                  )}
                  {upNext && (
                    <Button silent tone={timeUp ? 'sun' : 'white'} className="min-h-14 w-full text-xl!" onClick={() => passTo(turn + 1)}>
                      <ChevronsRight className="shrink-0" /> <span className="truncate">PRÓXIMO: {upNext.name}</span>
                    </Button>
                  )}
                  {(waiting || timeUp) && (
                    <Button small silent tone={timeUp && !upNext ? 'sun' : 'white'} className="justify-self-center" onClick={callStop}><ListChecks size={18} /> Conferir respostas</Button>
                  )}
                </div>
                {/* Ordem da rodada: tocar em alguém passa a vez direto (ou volta). */}
                <ol className="flex justify-center gap-1.5" aria-label="Ordem da rodada">
                  {inRound.map((p, i) => (
                    <li key={p.id} className="min-w-0 max-w-14 flex-1">
                      <button type="button" aria-label={`Passar a vez para ${p.name}`} aria-current={i === turn ? 'step' : undefined} onClick={() => i !== turn && passTo(i)} className={`relative w-full rounded-2xl p-1 transition ${i === turn ? 'bg-sun' : 'bg-[#02203c55]'}`}>
                        <Avatar look={p.avatar} className={`h-auto w-full ${i < turn ? 'opacity-50' : ''}`} />
                        {i < turn && <span className="absolute -right-1 -bottom-1 grid size-5 place-items-center rounded-full bg-leaf text-white"><Check size={13} strokeWidth={4} /></span>}
                      </button>
                    </li>
                  ))}
                </ol>
                <div className="hidden lg:block">{roundButtons}</div>
              </>
            )}
            {phase === 'review' && <div className="hidden lg:block">{roundButtons}</div>}
          </div>

          {(phase === 'ready' || spinning) && (
            <div className="-mx-4 grid min-h-[260px] flex-1 overflow-x-clip px-4 place-items-center pt-3 pb-4 text-center">
              <div className="grid justify-items-center gap-8">
                  <div className="relative grid place-items-center">
                    {spinning && <div aria-hidden className="rays absolute top-1/2 left-1/2 -mt-[340px] -ml-[340px] size-[680px] [animation-duration:9s]!" />}
                    {!spinning && [0, 1].map((i) => (
                      <motion.span key={i} aria-hidden className="absolute inset-0 rounded-full border-4 border-sun" animate={{ scale: [1, 1.5], opacity: [0.7, 0] }} transition={{ duration: 2, repeat: Infinity, delay: i, ease: 'easeOut' }} />
                    ))}
                    <motion.div
                      key={spinning ? 'spin' : 'idle'}
                      animate={spinning ? { rotate: [-3, 3, -3], y: [0, 5, 0] } : { scale: [1, 1.04, 1] }}
                      transition={{ duration: spinning ? 0.16 : 1.4, repeat: Infinity, ease: 'easeInOut' }}
                    >
                      <button type="button" disabled={spinning} className="dome text-[calc(var(--d)*.18)] [--d:clamp(150px,min(58vw,36dvh),272px)]" onClick={draw}>
                        {spinning ? <Dices aria-label="Sorteando" className="size-[44%]" strokeWidth={1.8} /> : 'SORTEIO'}
                      </button>
                    </motion.div>
                  </div>
                  {spinning ? (
                    <Button silent className="relative" onClick={() => { sfx.letter(); finishSpin() }}><FastForward size={20} /> Pular animação</Button>
                  ) : (
                    <p className="max-w-xs text-lg font-semibold text-white">Um toque sorteia a letra, o tema e quem começa.</p>
                  )}
                </div>
            </div>
          )}

          {phase === 'playing' && round && (
            <section className="card py-3">
              <h2 className="px-4 pt-1 pb-2 font-title text-xl">Respostas</h2>
              <ul>
                {inRound.map((p) => (
                  <AnswerField
                    key={p.id} player={p} answer={round.answers[p.id]} current={p.id === current?.id} hide={settings.hideAnswers} letter={round.letter}
                    onChange={(text) => dispatch({ type: 'answer', id: p.id, patch: { text } })}
                  />
                ))}
              </ul>
              <p className="px-4 pt-2 pb-1 text-sm text-soft">Preferem papel ou falar em voz alta? Joguem à vontade e preencham depois do STOP.</p>
            </section>
          )}

          {phase === 'review' && round && (
            <section>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-title text-2xl text-white">Vale ou não vale?</h2>
                {easy.length > 1 && (
                  <Button small silent onClick={() => { sfx.good(); easy.forEach((p) => dispatch({ type: 'answer', id: p.id, patch: { verdict: 'valid' } })) }}>
                    <CheckCheck size={18} /> Validar {easy.length} sem alerta
                  </Button>
                )}
              </div>
              <ul className="grid gap-4">
                {inRound.map((p) => (
                  <ReviewCard
                    key={p.id} player={p} answer={round.answers[p.id]} score={scores[p.id]} letter={round.letter} theme={round.theme}
                    onChange={(patch) => dispatch({ type: 'answer', id: p.id, patch })} onVote={() => setVoting(p.id)}
                  />
                ))}
              </ul>
              <motion.div key={nudge} animate={nudge ? { x: [0, -10, 10, -6, 6, 0] } : {}} transition={{ duration: 0.4 }} className="mt-6">
                <Button silent tone="sun" className="min-h-16 w-full text-2xl!" onClick={finish}><Trophy /> Fechar rodada</Button>
                <p role="status" className="mt-3 min-h-6 text-center font-semibold text-white">
                  {pending.length === 1 ? `Falta decidir a resposta de ${pending[0].name}.` : pending.length ? `Faltam ${pending.length} respostas para decidir.` : ''}
                </p>
              </motion.div>
            </section>
          )}

          {(phase === 'playing' || phase === 'review') && <div className="lg:hidden">{roundButtons}</div>}
        </div>
      )}

      {phase === 'result' && record && (
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <div className="grid gap-5">
            {winners.length ? (
              <Champions
                players={winners.map((w) => ({ id: w.playerId, name: w.name, avatar: w.avatar }))}
                title={winners.length > 1 ? 'Empate na rodada!' : 'Venceu a rodada!'}
                detail={`${winners[0].points} pontos com ${new Intl.ListFormat('pt-BR').format([...new Set(winners.map((w) => w.text))])}`}
              />
            ) : (
              <section className="card p-6 text-center">
                <h2 className="font-title text-3xl">Ninguém pontuou</h2>
                <p className="mt-1 text-soft">A letra {record.letter} venceu a turma em {record.theme.name}.</p>
              </section>
            )}
            {matchOver && <Button tone="leaf" className="min-h-16 text-2xl!" onClick={() => go('placar')}><Trophy /> Ver o pódio da partida</Button>}
            {roundButtons}
            <Button small className="justify-self-center" onClick={() => dispatch({ type: 'reopen' })}><Pencil size={18} /> Corrigir esta rodada</Button>
          </div>
          <section className="card p-4 sm:p-5">
            <h2 className="mb-3 font-title text-xl">Classificação geral</h2>
            <Scoreboard rows={ranking(players.map((p) => p.id), rounds)} players={players} gains={Object.fromEntries(record.entries.map((e) => [e.playerId, e.points]))} />
          </section>
        </div>
      )}

      {/* STOP! em tela cheia */}
      <AnimatePresence>
        {flash && (
          <motion.div className="fixed inset-0 z-40 grid place-items-center bg-[#95090f]" initial={{ clipPath: 'circle(0% at 50% 50%)' }} animate={{ clipPath: 'circle(100% at 50% 50%)' }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            <motion.div className="w-[min(82vw,78dvh)]" initial={{ scale: 3, rotate: 25 }} animate={{ scale: 1, rotate: [25, -8, 5, -3, 0] }} transition={{ duration: 0.55 }}><StopSign /></motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {voter && round?.answers[voter.id] && (
        <VoteSheet
          player={voter} answer={round.answers[voter.id]} letter={round.letter} theme={round.theme.name} voters={inRound.filter((p) => p.id !== voter.id)}
          onChange={(patch) => dispatch({ type: 'answer', id: voter.id, patch })} onClose={() => setVoting(null)}
        />
      )}
      {ask && (
        <Confirm
          title={ask === 'draw' ? 'Sortear de novo?' : 'Ir para a próxima rodada?'}
          text={ask === 'draw' ? 'As respostas desta rodada serão apagadas e sai uma nova letra, tema e participante.' : 'Esta rodada vai para o histórico sem pontuação.'}
          yes={ask === 'draw' ? 'Sortear de novo' : 'Nova rodada'}
          onYes={ask === 'draw' ? draw : newRound} onClose={() => setAsk(null)}
        />
      )}
    </Page>
  )
}
