import { useEffect, useRef, useState } from 'react'
import { Maximize, Minimize } from 'lucide-react'
import { Modal } from './Modal'

const root = document.documentElement as HTMLElement & {
  webkitRequestFullscreen?: () => void
}
const doc = document as Document & {
  webkitFullscreenElement?: Element
  webkitFullscreenEnabled?: boolean
  webkitExitFullscreen?: () => void
}
const fullscreen = () => !!(doc.fullscreenElement || doc.webkitFullscreenElement)
const installed = () =>
  matchMedia('(display-mode: standalone)').matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true

// Request the document root so replacing the setup screen or a card does
// not remove the fullscreen element. Keep state local to avoid resetting play.
export function Fullscreen({ timed = false }: { timed?: boolean }) {
  const button = useRef<HTMLButtonElement>(null)
  const [active, setActive] = useState(fullscreen)
  const [help, setHelp] = useState(false)
  const appleMobile =
    /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  const supported = doc.fullscreenEnabled || doc.webkitFullscreenEnabled

  useEffect(() => {
    const sync = () => {
      setActive(fullscreen())
      setHelp(false)
    }
    const failed = () => {
      if (button.current?.getClientRects().length) setHelp(true)
    }
    document.addEventListener('fullscreenchange', sync)
    document.addEventListener('webkitfullscreenchange', sync)
    document.addEventListener('webkitfullscreenerror', failed)
    return () => {
      document.removeEventListener('fullscreenchange', sync)
      document.removeEventListener('webkitfullscreenchange', sync)
      document.removeEventListener('webkitfullscreenerror', failed)
    }
  }, [])

  useEffect(() => {
    if (!timed || !help) return
    const id = window.setTimeout(() => setHelp(false), 2600)
    return () => window.clearTimeout(id)
  }, [timed, help])

  if (!active && (installed() || (timed && !supported))) return null

  async function toggle() {
    try {
      if (doc.fullscreenElement) await doc.exitFullscreen()
      else if (doc.webkitFullscreenElement) doc.webkitExitFullscreen?.()
      else if (doc.fullscreenEnabled && root.requestFullscreen) {
        await root.requestFullscreen({ navigationUI: 'hide' })
      } else if (doc.webkitFullscreenEnabled && root.webkitRequestFullscreen) {
        root.webkitRequestFullscreen()
      } else setHelp(true)
    } catch {
      setHelp(true)
    }
  }

  const label = active ? 'Exit fullscreen' : 'Enter fullscreen'
  return (
    <>
      <button
        ref={button}
        className="utility fullscreen"
        type="button"
        title={label}
        aria-label={label}
        onClick={toggle}
      >
        {active ? <Minimize /> : <Maximize />}
      </button>
      {help &&
        (timed ? (
          <div className="screen-notice" role="status">
            Fullscreen is unavailable here.
          </div>
        ) : (
          <Modal title="Hide browser tabs" close={() => setHelp(false)}>
            {appleMobile ? (
              <>
                <p>
                  Open CluePop in Safari and tap <b>Share</b>.
                </p>
                <p>
                  Choose <b>Add to Home Screen</b>. If you see <b>Open as Web App</b>, turn it on. Tap{' '}
                  <b>Add</b>.
                </p>
                <p>Launch CluePop from the new Home Screen icon to play without browser tabs.</p>
              </>
            ) : (
              <>
                <p>This browser blocked fullscreen. Try opening the game directly in your browser.</p>
                <p>
                  On a phone, use <b>Install app</b> or <b>Add to Home screen</b> in the browser menu if
                  available, then launch CluePop from its icon.
                </p>
              </>
            )}
            <button className="primary" onClick={() => setHelp(false)}>
              Got it!
            </button>
          </Modal>
        ))}
    </>
  )
}
