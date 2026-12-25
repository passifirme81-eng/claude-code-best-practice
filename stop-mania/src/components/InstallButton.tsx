import { Download, Share, SquarePlus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button, Sheet } from './ui'

/** Evento do Chrome/Edge que permite abrir a instalação por um botão nosso. */
interface InstallEvent extends Event {
  prompt: () => Promise<unknown>
}

const isApp = import.meta.env.MODE === 'app'
let saved: InstallEvent | null = null
let notify: (() => void) | null = null
if (isApp) {
  // O evento pode chegar antes de a tela inicial existir: fica guardado aqui.
  addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    saved = e as InstallEvent
    notify?.()
  })
  addEventListener('appinstalled', () => {
    saved = null
    notify?.()
  })
}

const installed = () => matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true
const isApple = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)

/** Só aparece quando dá para instalar; some depois de instalado. */
export function InstallButton() {
  const [, refresh] = useState(0)
  const [help, setHelp] = useState(false)
  useEffect(() => {
    notify = () => refresh((n) => n + 1)
    return () => { notify = null }
  }, [])
  if (!isApp || installed() || (!saved && !isApple())) return null
  return (
    <>
      <Button
        className="mr-auto"
        onClick={() => {
          if (!saved) return setHelp(true)
          void saved.prompt()
          saved = null // cada evento só serve para uma tentativa
          refresh((n) => n + 1)
        }}
      >
        <Download size={20} /> Instalar app
      </Button>
      {help && (
        <Sheet title="Instalar no iPhone ou iPad" onClose={() => setHelp(false)}>
          <ol className="grid gap-4 font-semibold">
            <li className="flex items-center gap-3"><Share className="shrink-0 text-cobalt" /> Toque em Compartilhar no navegador.</li>
            <li className="flex items-center gap-3"><SquarePlus className="shrink-0 text-cobalt" /> Escolha "Adicionar à Tela de Início".</li>
          </ol>
        </Sheet>
      )}
    </>
  )
}
