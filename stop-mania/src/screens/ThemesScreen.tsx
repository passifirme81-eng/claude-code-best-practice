import { Check, Plus, Search, Trash2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Button, Page } from '../components/ui'
import { CATEGORIES } from '../data/themes'
import { normalize } from '../lib/scoring'
import { sfx } from '../lib/sound'
import { useGame } from '../state/GameContext'
import { activeThemes, allThemes } from '../state/reducer'
import type { CategoryId } from '../types'

export function ThemesScreen() {
  const { state, dispatch } = useGame()
  const [name, setName] = useState('')
  const [query, setQuery] = useState('')
  const [notice, setNotice] = useState('')
  const themes = allThemes(state)
  const active = activeThemes(state).length
  const found = themes.filter((t) => normalize(t.name).includes(normalize(query)))
  const cats = (['meus', ...Object.keys(CATEGORIES).filter((c) => c !== 'meus')] as CategoryId[]).filter((c) => found.some((t) => t.cat === c))

  const add = (e: FormEvent) => {
    e.preventDefault()
    const clean = name.trim().replace(/\s+/g, ' ')
    if (!clean) return setNotice('Escreva o nome do tema.')
    if (themes.some((t) => normalize(t.name) === normalize(clean))) return setNotice('Esse tema já existe.')
    sfx.good()
    dispatch({ type: 'addTheme', name: clean })
    setName('')
    setQuery('')
    setNotice(`"${clean}" entrou no sorteio.`)
  }
  /** O sorteio precisa de ao menos um tema ligado. */
  const guard = (removesActive: boolean, run: () => void) => {
    if (removesActive && active === 1) {
      sfx.bad()
      return setNotice('Deixe pelo menos um tema ligado.')
    }
    sfx.tap()
    setNotice('')
    run()
  }

  return (
    <Page title="Temas" back="ajustes" actions={<span className="shrink-0 font-semibold text-white">{active} no sorteio</span>}>
      <form onSubmit={add} className="card mb-4 p-4">
        <label htmlFor="theme-name" className="text-sm font-bold">Criar tema da turma</label>
        <div className="flex gap-2.5">
          <input id="theme-name" className="field min-w-0 flex-1" value={name} maxLength={40} autoComplete="off" placeholder="Ex.: Coisas que a gente esquece" onChange={(e) => { setName(e.target.value); setNotice('') }} />
          <Button type="submit" silent tone="sun" icon aria-label="Adicionar tema"><Plus /></Button>
        </div>
        <p role="status" className="min-h-6 pt-2 text-sm font-semibold">{notice}</p>
      </form>
      <div className="relative mb-6">
        <Search size={20} className="pointer-events-none absolute top-3.5 left-3.5 text-soft" />
        <input type="search" aria-label="Buscar tema" className="field pl-11!" value={query} placeholder={`Buscar entre ${themes.length} temas`} onChange={(e) => setQuery(e.target.value)} />
      </div>
      {!found.length && <p className="text-center text-lg font-semibold text-white">Nenhum tema com "{query}". Que tal criar?</p>}
      {cats.map((c) => (
        <section key={c} className="mb-7">
          <h2 className="mb-2.5 font-title text-xl text-white">{CATEGORIES[c].label}</h2>
          <ul className="flex flex-wrap gap-2">
            {found.filter((t) => t.cat === c).map((t) => {
              const on = !state.disabledThemes.includes(t.id)
              return (
                <li key={t.id} className="flex max-w-full overflow-hidden rounded-xl bg-white">
                  <button type="button" aria-pressed={on} onClick={() => guard(on, () => dispatch({ type: 'toggleTheme', id: t.id }))} className={`flex min-h-11 min-w-0 items-center gap-2 px-3 text-left font-semibold transition active:scale-95 ${on ? '' : 'bg-line text-soft line-through'}`}>
                    <span className="grid size-5 shrink-0 place-items-center rounded-md text-white" style={{ background: on ? CATEGORIES[c].color : '#8397a8' }}>{on && <Check size={15} strokeWidth={4} />}</span>
                    <span className="min-w-0 [overflow-wrap:anywhere]">{t.name}</span>
                  </button>
                  {t.custom && <button type="button" aria-label={`Apagar tema ${t.name}`} onClick={() => guard(on, () => dispatch({ type: 'removeTheme', id: t.id }))} className="grid w-11 shrink-0 place-items-center border-l border-line text-stop"><Trash2 size={18} /></button>}
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </Page>
  )
}
