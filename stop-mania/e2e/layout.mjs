/** Percorre todas as telas em cinco tamanhos e procura rolagem lateral. */
import assert from 'node:assert/strict'
import { btn, finish, goTo, open, save, step, tap, value } from './helpers.mjs'

/* ---------- responsividade ---------- */
const overflow = (q) => q.evaluate(() => document.documentElement.scrollWidth - innerWidth)
await Promise.all([['320', 320, 568], ['navegador', 360, 560], ['paisagem', 844, 390], ['tablet', 820, 1180], ['desktop', 1440, 900]].map(async ([name, width, height]) => {
  const q = await open({ width, height })
  await q.waitForTimeout(2400)
  await save(q, `${name}-home`)
  for (const h of ['inicio', 'participantes', 'placar', 'historico', 'ajustes', 'temas', 'jogar']) {
    await goTo(q, h)
    assert.ok((await overflow(q)) <= 0, `${name}/${h} vaza na horizontal`)
  }
  await save(q, `${name}-pronto`)
  const dome = await btn(q, 'SORTEIO').boundingBox()
  assert.ok(dome.y + dome.height <= height, `${name}: SORTEIO precisa caber sem rolar`)
  await tap(q, 'SORTEIO')
  await btn(q, 'INICIAR').waitFor({ timeout: 9000 })
  await q.waitForTimeout(900)
  const go = await btn(q, 'INICIAR').boundingBox()
  assert.ok(go.y >= 0 && go.y + go.height <= height + 4, `${name}: INICIAR precisa estar visível`)
  assert.ok((await overflow(q)) <= 0, `${name}/jogando vaza`)
  await save(q, `${name}-jogando`)
  const l = await value(q, 'letter')
  await q.locator('#play-p1').fill(`${l}abc`)
  await tap(q, 'INICIAR')
  await btn(q, 'STOP!').click()
  await q.waitForTimeout(2200)
  assert.ok((await overflow(q)) <= 0, `${name}/revisão vaza`)
  await save(q, `${name}-revisao`)
  await btn(q, 'VALIDAR').click()
  await btn(q, 'Fechar rodada').click()
  await q.waitForTimeout(1300)
  assert.ok((await overflow(q)) <= 0, `${name}/resultado vaza`)
  await save(q, `${name}-vitoria`)
  await q.context().close()
}))
step('responsivo em 320, 360 baixo, paisagem, tablet e desktop, sem rolagem lateral')

/* ---------- aparelho que trava as animações ---------- */
const frozen = await open({ width: 360, height: 560 })
await frozen.addInitScript(() => { window.requestAnimationFrame = () => 0 })
for (const [hash, name] of [['inicio', 'JOGAR'], ['jogar', 'SORTEIO']]) {
  await frozen.evaluate((h) => { location.hash = h }, hash)
  await frozen.reload()
  const r = await btn(frozen, name).evaluate((el) => {
    let opacity = 1
    for (let e = el; e; e = e.parentElement) opacity *= Number(getComputedStyle(e).opacity)
    const b = el.getBoundingClientRect()
    return { opacity, inside: b.top >= 0 && b.bottom <= innerHeight, wide: b.width > 100 }
  })
  assert.deepEqual(r, { opacity: 1, inside: true, wide: true }, name)
}
await save(frozen, 'congelado')
step('JOGAR e SORTEIO visíveis de imediato, mesmo com animações travadas')

const calm = await open({ width: 390, height: 844 }, { reducedMotion: 'reduce' })
await goTo(calm, 'jogar')
await tap(calm, 'SORTEIO')
await btn(calm, 'INICIAR').waitFor({ timeout: 3000 })
step('modo de movimento reduzido')

await finish()
