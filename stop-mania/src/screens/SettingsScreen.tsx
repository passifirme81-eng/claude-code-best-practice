import { motion } from 'framer-motion'
import { ChevronRight, Dices, RotateCcw } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Button, Confirm, Page, Stepper, Toggle } from '../components/ui'
import { randomInt } from '../lib/random'
import { go } from '../lib/router'
import { configureFeedback, sfx } from '../lib/sound'
import { useGame } from '../state/GameContext'
import { activeThemes, ALPHABET, allThemes } from '../state/reducer'
import type { Settings } from '../types'

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="card p-5">
    <h2 className="mb-2 font-title text-xl">{title}</h2>
    <div className="divide-y divide-line">{children}</div>
  </section>
)
const Row = ({ label, help, children }: { label: string; help?: string; children: ReactNode }) => (
  <div className="flex items-center justify-between gap-4 py-3">
    <div className="min-w-0"><div className="font-bold">{label}</div>{help && <div className="text-sm text-soft">{help}</div>}</div>
    {children}
  </div>
)
function Choice({ label, value, options, onChange }: { label: string; value: number; options: [number, string][]; onChange: (v: number) => void }) {
  return (
    <div className="py-3">
      <div className="mb-2 font-bold" id={`c-${label}`}>{label}</div>
      <div role="group" aria-labelledby={`c-${label}`} className="flex flex-wrap gap-x-2 gap-y-3 pb-1">
        {options.map(([v, text]) => <Button key={v} small tone={v === value ? 'sea' : 'mist'} aria-pressed={v === value} onClick={() => onChange(v)}>{text}</Button>)}
      </div>
    </div>
  )
}

const RUNS = 26000
/** Sorteia 26 mil letras com o mesmo código do jogo e mostra a distribuição. */
function FairnessTest() {
  const [counts, setCounts] = useState<number[] | null>(null)
  const run = () => {
    const c = Array<number>(26).fill(0)
    for (let i = 0; i < RUNS; i++) c[randomInt(26)]++
    setCounts(c)
  }
  const max = Math.max(...(counts ?? [1]))
  return (
    <div className="pt-1">
      <p className="mb-3 text-soft">Letra, tema e participante saem do gerador criptográfico do navegador antes de a animação começar. Cada letra ligada e cada pessoa têm sempre a mesma chance. Nos temas, os últimos sorteados descansam por algumas rodadas.</p>
      <Button small tone="mist" onClick={run}><Dices size={18} /> Testar com 26.000 letras</Button>
      {counts && (
        <figure className="mt-4">
          <div className="flex h-28 items-end gap-[2px]">
            {counts.map((n, i) => (
              <div key={i} className="flex h-full min-w-0 flex-1 flex-col justify-end text-center" title={`${ALPHABET[i]}: ${n}`}>
                <motion.div className="rounded-t bg-sea" initial={false} animate={{ height: `${(n / max) * 80}%` }} />
                <span className="text-[11px] leading-5 font-bold">{ALPHABET[i]}</span>
              </div>
            ))}
          </div>
          <figcaption className="mt-1 text-sm text-soft">O esperado é perto de 1.000 por letra. Neste teste: de {Math.min(...counts).toLocaleString('pt-BR')} a {max.toLocaleString('pt-BR')}.</figcaption>
        </figure>
      )}
    </div>
  )
}

export function SettingsScreen() {
  const { state, dispatch } = useGame()
  const [asking, setAsking] = useState(false)
  const s = state.settings
  const set = (patch: Partial<Settings>) => dispatch({ type: 'settings', patch })
  const toggleLetter = (l: string) => {
    const next = s.letters.includes(l) ? s.letters.filter((x) => x !== l) : ALPHABET.filter((x) => x === l || s.letters.includes(x))
    if (!next.length) return sfx.bad() // sempre sobra ao menos uma letra
    sfx.tap()
    set({ letters: next })
  }
  return (
    <Page title="Configurações" wide>
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <div className="grid gap-5">
          <Section title="Pontuação">
            <Row label="Válida e exclusiva"><Stepper label="Pontos da resposta exclusiva" value={s.pointsUnique} step={5} onChange={(v) => set({ pointsUnique: v })} /></Row>
            <Row label="Válida e repetida" help="Outra pessoa deu a mesma resposta"><Stepper label="Pontos da resposta repetida" value={s.pointsRepeated} step={5} onChange={(v) => set({ pointsRepeated: v })} /></Row>
            <Row label="Inválida ou em branco"><Stepper label="Pontos da resposta inválida" value={s.pointsInvalid} step={5} min={-20} onChange={(v) => set({ pointsInvalid: v })} /></Row>
          </Section>
          <Section title="Rodada">
            <Choice label="Cronômetro" value={s.timer} options={[[0, 'Sem tempo'], [30, '30 s'], [60, '1 min'], [90, '1 min 30'], [120, '2 min'], [180, '3 min']]} onChange={(timer) => set({ timer })} />
            <Choice label="Rodadas por partida" value={s.roundsPerMatch} options={[[0, 'Livre'], [5, '5'], [10, '10'], [15, '15'], [20, '20']]} onChange={(roundsPerMatch) => set({ roundsPerMatch })} />
            <Row label="Esconder respostas até o STOP" help="Para passar o celular sem ninguém espiar"><Toggle label="Esconder respostas até o STOP" on={s.hideAnswers} onChange={(hideAnswers) => set({ hideAnswers })} /></Row>
          </Section>
          <Section title="Som e vibração">
            <Row label="Efeitos sonoros"><Toggle label="Efeitos sonoros" on={s.sound} onChange={(sound) => { configureFeedback(sound, s.vibrate); set({ sound }); sfx.good() }} /></Row>
            <Row label="Vibração" help="Nos aparelhos compatíveis"><Toggle label="Vibração" on={s.vibrate} onChange={(vibrate) => set({ vibrate })} /></Row>
          </Section>
        </div>
        <div className="grid gap-5">
          <Section title="Temas">
            <button type="button" onClick={() => { sfx.tap(); go('temas') }} className="flex min-h-12 w-full items-center justify-between gap-3 text-left font-bold">
              <span>{activeThemes(state).length} de {allThemes(state).length} temas no sorteio<span className="block text-sm font-normal text-soft">Criar temas da turma, ligar e desligar</span></span><ChevronRight className="shrink-0" />
            </button>
          </Section>
          <Section title="Letras no sorteio">
            <div className="pt-1">
              <div className="grid grid-cols-7 gap-1.5 sm:grid-cols-9">
                {ALPHABET.map((l) => {
                  const on = s.letters.includes(l)
                  return <button key={l} type="button" aria-pressed={on} aria-label={`Letra ${l}`} onClick={() => toggleLetter(l)} className={`h-11 rounded-xl font-title text-xl transition active:scale-90 ${on ? 'bg-sea text-white' : 'bg-mist text-soft line-through'}`}>{l}</button>
                })}
              </div>
              <div className="mt-4 mb-1 flex flex-wrap gap-x-2 gap-y-3">
                <Button small tone="mist" onClick={() => set({ letters: ALPHABET })}>Todas</Button>
                <Button small tone="mist" onClick={() => set({ letters: ALPHABET.filter((l) => !'KWXYZ'.includes(l)) })}>Sem K, W, X, Y e Z</Button>
              </div>
            </div>
          </Section>
          <Section title="Sorteio honesto"><FairnessTest /></Section>
          <Button onClick={() => setAsking(true)}><RotateCcw size={20} /> Restaurar jogo do zero</Button>
        </div>
      </div>
      {asking && <Confirm title="Restaurar tudo?" text="Participantes, temas criados, regras e histórico voltam ao estado inicial. Não dá para desfazer." yes="Restaurar" onYes={() => dispatch({ type: 'reset' })} onClose={() => setAsking(false)} />}
    </Page>
  )
}
