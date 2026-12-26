import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Check, Pause, Play, StepForward, Timer, Eye, ArrowDown, ArrowUp } from 'lucide-react'
import { displayTime, tiltReader, type Settings, type Result, type Mark } from './game'
import { getDeck, remember } from './data/decks'
import { Fullscreen } from './Fullscreen'
import { play } from './sound'

type Props = {
  settings: Settings
  deck: string[]
  tilt: boolean
  sound: boolean
  onDailyLimit: () => void
  finish: (rows: Result[], remaining: string[]) => void
}

function Name({ name }: { name: string }) {
  const container = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = container.current!
    const label = el.firstElementChild as HTMLElement
    function fit() {
      let low = 12,
        high = Math.min(176, el.clientHeight)
      while (low < high) {
        const mid = Math.ceil((low + high) / 2)
        label.style.fontSize = mid + 'px'
        if (label.scrollWidth > el.clientWidth || label.offsetHeight > el.clientHeight) high = mid - 1
        else low = mid
      }
      label.style.fontSize = low + 'px'
    }
    const observer = new ResizeObserver(fit)
    observer.observe(el)
    document.fonts.ready.then(fit)
    fit()
    return () => observer.disconnect()
  }, [name])
  return (
    <div className="name" ref={container}>
      <h1 className={/[^\u0000-\u00ff’]/u.test(name) ? 'international' : ''}>{name}</h1>
    </div>
  )
}

export function Round({ settings, deck, tilt, sound, onDailyLimit, finish }: Props) {
  const single = settings.mode === 'single'
  const [count, setCount] = useState(3)
  const [name, setName] = useState('')
  const [seconds, setSeconds] = useState(settings.seconds)
  const [flash, setFlash] = useState<Mark | null>(null)
  const [score, setScore] = useState(0)
  const [paused, setPaused] = useState(false)
  const [motion, setMotion] = useState(false)
  const commands = useRef({
    mark: (_mark: Mark) => {},
    pause: () => {},
    resume: () => {},
    end: () => {},
  })

  useEffect(() => {
    const queue = [...deck]
    const rows: Result[] = []
    const controller = new AbortController()
    let filling = false,
      exhausted = false
    let mode: 'count' | 'active' | 'feedback' | 'paused' | 'done' = 'count'
    let current = ''
    let remaining = settings.seconds * 1000
    let countdown = 3
    let deadline = performance.now() + 3000
    let feedbackUntil = 0
    let lastSecond = settings.seconds
    let read = tiltReader()
    let wake: WakeLockSentinel | undefined
    async function stayAwake() {
      if (!navigator.wakeLock || (wake && !wake.released)) return
      try {
        wake = await navigator.wakeLock.request('screen')
        if (controller.signal.aborted) void wake.release()
      } catch {
        /* not supported or battery saver */
      }
    }
    void stayAwake()
    function tone(value: Parameters<typeof play>[0]) {
      if (sound) play(value)
    }
    tone('tick')

    function end() {
      if (mode === 'done') return
      mode = 'done'
      if (current) rows.push({ name: current, mark: 'timeout' })
      if (!single) tone('end')
      finish(rows, queue)
    }
    function next() {
      if (!queue.length) return end()
      current = queue.shift()!
      remember(settings.topic, current)
      setName(current)
      setFlash(null)
      mode = 'active'
      if (
        !single &&
        queue.length <= 7 &&
        !filling &&
        !exhausted &&
        deadline - performance.now() > 5500
      ) {
        filling = true
        getDeck(settings, controller.signal, { pending: queue, onDailyLimit })
          .then((extra) => {
            queue.push(...extra.names)
          })
          .catch(() => {
            exhausted = true
          })
          .finally(() => {
            filling = false
          })
      }
    }
    function mark(value: Mark) {
      if (single || mode !== 'active') return
      if (performance.now() >= deadline) return end()
      read = tiltReader()
      mode = 'feedback'
      feedbackUntil = performance.now() + 480
      rows.push({ name: current, mark: value })
      current = ''
      if (value === 'correct') setScore((n) => n + 1)
      tone(value)
      setFlash(value)
    }
    function pause() {
      if (mode !== 'active' && mode !== 'feedback') return
      remaining = deadline - performance.now()
      if (!single && remaining <= 0) return end()
      read = tiltReader()
      mode = 'paused'
      setPaused(true)
    }
    function resume() {
      if (mode !== 'paused') return
      void stayAwake()
      setPaused(false)
      countdown = 3
      setCount(countdown)
      deadline = performance.now() + 3000
      mode = 'count'
      tone('tick')
    }
    commands.current = { mark, pause, resume, end }
    const timer = window.setInterval(() => {
      const now = performance.now()
      if (mode === 'count') {
        if (document.hidden) {
          deadline = now + 3000
          return
        }
        const n = Math.max(0, Math.ceil((deadline - now) / 1000))
        if (n !== countdown) {
          countdown = n
          setCount(n)
          tone(n ? 'tick' : 'go')
        }
        if (!n) {
          deadline = now + remaining
          if (current) mode = 'active'
          else next()
        }
        return
      }
      if (single || mode === 'paused' || mode === 'done') return
      if (now >= deadline) return end()
      if (mode === 'feedback' && now >= feedbackUntil) next()
      const s = Math.ceil((deadline - now) / 1000)
      if (s !== lastSecond) {
        setSeconds(s)
        lastSecond = s
        if (s <= 5 && s > 0) tone('tick')
      }
    }, 40)
    let detected = false
    function orient(event: DeviceOrientationEvent) {
      if (event.beta == null || event.gamma == null) return
      if (!detected) {
        setMotion(true)
        detected = true
      }
      if (mode === 'paused') return
      const answer = read(event.beta, event.gamma, performance.now())
      if (answer) mark(answer)
    }
    function onKey(e: KeyboardEvent) {
      if (e.repeat || single) return
      if (e.key === 'Escape') pause()
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault()
        mark(e.key === 'ArrowDown' ? 'correct' : 'pass')
      }
    }
    function visibility() {
      if (document.hidden) pause()
      else void stayAwake()
    }
    if (tilt) window.addEventListener('deviceorientation', orient)
    document.addEventListener('visibilitychange', visibility)
    window.addEventListener('keydown', onKey)
    return () => {
      controller.abort()
      window.clearInterval(timer)
      void wake?.release()
      window.removeEventListener('deviceorientation', orient)
      document.removeEventListener('visibilitychange', visibility)
      window.removeEventListener('keydown', onKey)
    }
  }, [settings, deck, tilt, sound, single, onDailyLimit, finish])

  if (paused)
    return (
      <main className="round centered">
        <section className="panel center">
          <h1>Paused</h1>
          <Fullscreen />
          <button className="primary" onClick={() => commands.current.resume()}>
            <Play fill="currentColor" />
            Resume
          </button>
          <button className="back" onClick={() => commands.current.end()}>
            End round
          </button>
        </section>
      </main>
    )
  if (count)
    return (
      <main className="round centered countdown">
        <p>Screen facing your friends!</p>
        <h1 key={count}>{count}</h1>
        <p>
          {single
            ? 'Ask questions to guess the name'
            : motion
              ? 'Tilt down for correct · Up to pass'
              : 'Tap Correct or Pass to play'}
        </p>
      </main>
    )
  return (
    <main className={'round ' + (single ? 'solo' : '')}>
      {!single && (
        <div className="hud">
          <b>
            <Check />
            {score}
          </b>
          <strong className={seconds <= 5 ? 'urgent' : ''}>
            <Timer />
            {displayTime(seconds)}
          </strong>
          <div className="round-tools">
            <Fullscreen timed />
            <button className="utility" aria-label="Pause" onClick={() => commands.current.pause()}>
              <Pause fill="currentColor" />
            </button>
          </div>
          <div className="meter">
            <i style={{ width: (seconds / settings.seconds) * 100 + '%' }} />
          </div>
        </div>
      )}
      <Name name={name} />
      <div className="actions">
        {single ? (
          <>
            <Fullscreen />
            <button className="utility" onClick={() => commands.current.end()}>
              <Eye />
              End turn
            </button>
          </>
        ) : (
          <>
            <button className="utility skip" onClick={() => commands.current.mark('pass')}>
              {motion ? <ArrowUp /> : <StepForward />}Pass
            </button>
            <button className="utility right" onClick={() => commands.current.mark('correct')}>
              {motion ? <ArrowDown /> : <Check />}Correct
            </button>
          </>
        )}
      </div>
      {flash && (
        <div className={'response ' + flash}>
          {flash === 'correct' ? (
            <>
              <Check />
              Correct!
            </>
          ) : (
            <>
              <StepForward />
              Pass
            </>
          )}
        </div>
      )}
    </main>
  )
}
