/**
 * Apoio dos testes de navegador, que abrem o arquivo final (dist/index.html).
 * Uso: npm run build && npm run e2e   (precisa do pacote playwright e de um Chromium)
 */
import { createRequire } from 'node:module'
import { mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
const { chromium } = createRequire(import.meta.url)('playwright')

const url = new URL('../dist/index.html', import.meta.url).href
export const shots = new URL('./shots/', import.meta.url).pathname
mkdirSync(shots, { recursive: true })
const browser = await chromium.launch()
const errors = []

export async function open(viewport, extra = {}) {
  const ctx = await browser.newContext({ viewport, ...extra })
  const page = await ctx.newPage()
  page.setDefaultTimeout(8000)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  await page.goto(url)
  return page
}
export const step = (name) => console.log('ok  ' + name)
export const btn = (p, name, exact = true) => p.getByRole('button', { name, exact })
/** JOGAR e SORTEIO pulsam sem parar: toca na coordenada real, como um dedo faria. */
export const tap = async (p, name) => {
  const b = btn(p, name)
  await b.waitFor()
  await b.evaluate((el) => { el.scrollIntoView({ block: 'center', behavior: 'instant' }) })
  const r = await b.boundingBox()
  await p.mouse.click(r.x + r.width / 2, r.y + r.height / 2)
}
export const save = (p, name) => p.screenshot({ path: `${shots}${name}.png` })
export const goTo = async (p, hash) => { await p.evaluate((h) => { location.hash = h }, hash); await p.waitForTimeout(900) }
export const value = (p, id) => p.getByTestId(id).getAttribute('data-value')
export const saved = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('stop-mania:v1')))

/** Confere o console e fecha o navegador. */
export async function finish() {
  assert.deepEqual(errors, [], 'erros no console')
  step('nenhum erro no console')
  await browser.close()
}
