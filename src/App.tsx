import { useCallback, useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  CircleHelp,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  ArrowDown,
  ArrowUp,
  MessageCircleQuestion,
  Timer,
  Check,
  X,
  ArrowRight,
} from 'lucide-react'
import { Background, Brand } from './Art'
import { Fullscreen } from './Fullscreen'
import { Home, HowTo } from './Home'
import { dailyLimitMessage, getDeck } from './data/decks'
import { keyOf, type Settings, type Result } from './game'
import { Round } from './Round'
import { play, unlock } from './sound'

type Phase = 'home' | 'loading' | 'ready' | 'round' | 'results' | 'error'
type Deck = { names: string[]; backup: boolean }
const pools = new Map<string, Deck>()
const deckId = (s: Settings) => s.mode + ':' + s.topic.toLowerCase() + ':' + s.level

export default function App() {
  const [phase, setPhase] = useState<Phase>('home')
  const [settings, setSettings] = useState<Settings>({
    topic: '',
    level: 'Easy',
    seconds: 60,
    mode: 'timed',
  })
  const [sound, setSound] = useState(true)
  const [help, setHelp] = useState(false)
  const [deck, setDeck] = useState<Deck>({ names: [], backup: false })
  const [error, setError] = useState('')
  const [results, setResults] = useState<Result[]>([])
  const [capResetAt, setCapResetAt] = useState<number | null>(null)
  const [tilt, setTilt] = useState(false)
  const request = useRef<AbortController | null>(null)
  const single = settings.mode === 'single'
  const score = results.filter((r) => r.mark === 'correct').length
  const passes = results.filter((r) => r.mark === 'pass').length

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [phase])
  const onDailyLimit = useCallback(() => {
    const now = new Date()
    setCapResetAt(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1))
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/ai-status', { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) return
        const data = (await response.json()) as { capped?: boolean }
        if (data.capped && !controller.signal.aborted) onDailyLimit()
      })
      .catch(() => {
        /* Deck requests also report the cap. */
      })
    return () => controller.abort()
  }, [onDailyLimit])

  useEffect(() => {
    if (capResetAt === null) return
    const timer = window.setTimeout(() => setCapResetAt(null), Math.max(0, capResetAt - Date.now()))
    return () => window.clearTimeout(timer)
  }, [capResetAt])

  const capNotice =
    capResetAt === null ? null : (
      <aside className="ai-cap-notice" role="status">
        <b>Daily AI limit reached</b>
        <span>
          Custom categories return at{' '}
          {new Date(capResetAt).toLocaleString(undefined, {
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
            timeZoneName: 'short',
          })}
          . Built-in decks are still playable.
        </span>
      </aside>
    )

  function back() {
    request.current?.abort()
    setPhase('home')
  }
  async function prepare(options: Settings) {
    if (sound) {
      unlock()
      play('tap')
    }
    setSettings(options)
    const cached = pools.get(deckId(options))
    if (cached && cached.names.length >= (options.mode === 'single' ? 1 : 10)) {
      setDeck(cached)
      setPhase('ready')
      return
    }
    const controller = new AbortController()
    request.current = controller
    setPhase('loading')
    try {
      const next = await getDeck(options, controller.signal, { pending: cached?.names, onDailyLimit })
      if (controller.signal.aborted) return
      const pool = { ...next, names: [...(cached?.names ?? []), ...next.names] }
      pools.set(deckId(options), pool)
      setDeck(pool)
      setPhase('ready')
    } catch (err) {
      if (controller.signal.aborted) return
      if (cached?.names.length) {
        setDeck(cached)
        setPhase('ready')
        return
      }
      setError((err as Error).message)
      setPhase('error')
    }
  }
  async function begin() {
    if (sound) unlock()
    let allowed = false
    if (!single && typeof DeviceOrientationEvent !== 'undefined') {
      const Orientation = DeviceOrientationEvent as typeof DeviceOrientationEvent & {
        requestPermission?: () => Promise<string>
      }
      try {
        allowed = !Orientation.requestPermission || (await Orientation.requestPermission()) === 'granted'
      } catch {
        /* touch controls */
      }
    }

    setTilt(allowed)
    setPhase('round')
  }
  const finish = useCallback(
    (rows: Result[], remaining: string[]) => {
      const used = new Set(rows.map((r) => keyOf(r.name)))
      for (const pool of pools.values()) pool.names = pool.names.filter((n) => !used.has(keyOf(n)))
      pools.set(deckId(settings), { ...deck, names: remaining })
      setResults(rows)
      setPhase('results')
    },
    [deck, settings],
  )
  if (phase === 'round')
    return (
      <Round
        settings={settings}
        deck={deck.names}
        tilt={tilt}
        sound={sound}
        onDailyLimit={onDailyLimit}
        finish={finish}
      />
    )
  return (
    <div className="app">
      <Background />
      <header>
        <Brand />
        <nav>
          <Fullscreen />
          <button
            className="utility audio"
            aria-label={sound ? 'Mute sounds' : 'Enable sounds'}
            aria-pressed={sound}
            onClick={() => {
              if (!sound) {
                unlock()
                play('tap')
              }
              setSound(!sound)
            }}
          >
            {sound ? <Volume2 /> : <VolumeX />}
          </button>
          <button className="utility help" onClick={() => setHelp(true)} aria-label="How to play">
            <CircleHelp />
            <span>How to play</span>
          </button>
        </nav>
      </header>
      {phase === 'home' ? (
        <Home initial={settings} start={prepare} notice={capNotice} />
      ) : (
        <main className="between">
          {phase !== 'results' && <img src="/crew.svg" className="crew" alt="" />}
          <section className="panel center">
            {capNotice}
            {phase === 'loading' && (
              <div role="status">
                <div className="loading">
                  <i />
                  <i />
                  <i />
                </div>
                <h1>Picking cards…</h1>
                <p>
                  {settings.topic} · {settings.level}
                </p>
              </div>
            )}
            {phase === 'error' && (
              <div role="alert">
                <h1>{error === dailyLimitMessage ? 'Pick a built-in deck' : 'Let’s try again'}</h1>
                <p>{error}</p>
                {error !== dailyLimitMessage && (
                  <button className="primary" onClick={() => prepare(settings)}>
                    <RotateCcw />
                    Try again
                  </button>
                )}
              </div>
            )}
            {phase === 'ready' && (
              <>
                <div className="badge">
                  {single ? (
                    <>
                      <MessageCircleQuestion />
                      Who am I?
                    </>
                  ) : (
                    <>
                      <Timer />
                      {settings.seconds}s
                    </>
                  )}{' '}
                  · {settings.level}
                </div>
                <h1>{settings.topic}</h1>
                {deck.backup && <small>Playing from the built-in deck</small>}
                <p>
                  Hold your phone sideways against your forehead with the screen facing your friends.
                </p>
                {single ? (
                  <p>
                    <b>Ask questions until you guess the name.</b> Take as long as you like.
                  </p>
                ) : (
                  <>
                    <div className="tilt-tips">
                      <b>
                        <ArrowDown />
                        Down to score
                      </b>
                      <b>
                        <ArrowUp />
                        Up to pass
                      </b>
                    </div>
                    <small>Return upright after each tilt. Friends can also tap.</small>
                  </>
                )}
                <button className="primary" onClick={begin}>
                  <Play fill="currentColor" />
                  I’m ready
                </button>
              </>
            )}
            {phase === 'results' && (
              <>
                <div className="badge">{single ? 'You were' : settings.topic}</div>
                {single ? (
                  <h1>{results[0].name}</h1>
                ) : (
                  <>
                    <h1>
                      {score} {score === 1 ? 'point' : 'points'}!
                    </h1>
                    <div className="summary">
                      {score} correct · {passes} passed
                    </div>
                    <ul className="result-list">
                      {results.map(({ name, mark }) => (
                        <li key={name}>
                          <span>{name}</span>
                          <b className={mark}>
                            {mark === 'correct' ? (
                              <>
                                <Check />
                                Correct
                              </>
                            ) : mark === 'pass' ? (
                              <>
                                <X />
                                Pass
                              </>
                            ) : (
                              <>
                                <Timer />
                                Time’s up
                              </>
                            )}
                          </b>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                <button className="primary" onClick={() => prepare(settings)}>
                  Next player
                  <ArrowRight />
                </button>
              </>
            )}
            <div className="handoff-actions">
              <button className="back" onClick={back}>
                <ArrowLeft size={19} />
                {phase === 'loading'
                  ? 'Cancel'
                  : phase === 'results'
                    ? 'Change settings'
                    : 'Back to setup'}
              </button>
              <Fullscreen />
            </div>
          </section>
        </main>
      )}
      {help && <HowTo close={() => setHelp(false)} />}
    </div>
  )
}
