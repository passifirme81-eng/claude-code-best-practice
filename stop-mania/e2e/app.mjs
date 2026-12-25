/** Confere o app instalável: critérios de instalação e abertura sem internet. */
import assert from 'node:assert/strict'
import { preview } from 'vite'
import { btn, open, step, tap } from './helpers.mjs'

const server = await preview({ mode: 'app', preview: { port: 4179, strictPort: true } })
const p = await open({ width: 390, height: 844 })
await p.goto('http://localhost:4179/')
await p.evaluate(() => navigator.serviceWorker.ready)
const cdp = await p.context().newCDPSession(p)
// Janelas anônimas nunca instalam; qualquer outro impedimento é falha nossa.
const { installabilityErrors } = await cdp.send('Page.getInstallabilityErrors')
assert.deepEqual(installabilityErrors.map((e) => e.errorId).filter((id) => id !== 'in-incognito'), [])
step('o navegador aceita instalar')

await p.reload()
await new Promise((r) => server.httpServer.close(r) ?? server.httpServer.closeAllConnections())
await p.context().setOffline(true)
await p.reload()
await tap(p, 'JOGAR')
await tap(p, 'SORTEIO')
await btn(p, 'INICIAR').waitFor()
step('abre e joga sem internet')

await p.context().browser().close()
process.exit(0)
