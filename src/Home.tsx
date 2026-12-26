import { CategoryBrowser } from './CategoryBrowser'
import { useRef, useState, type FormEvent, type ReactNode } from 'react'
import {
  Dices,
  LayoutGrid,
  Gauge,
  Play,
  Sparkles,
  Timer,
  MessageCircleQuestion,
  X,
  ArrowDown,
  ArrowUp,
  UsersRound,
} from 'lucide-react'
import { Modal } from './Modal'
import { CategoryIcon, Face } from './Art'
import { suggestions, surprise } from './data/decks'
import { levels, type Settings } from './game'

export function HowTo({ close }: { close: () => void }) {
  return (
    <Modal title="How to play" close={close}>
      <ol className="rules">
        <li>
          <Sparkles />
          <span>
            <b>Pick any topic.</b> Type a category and choose a difficulty and timer. Try cities, foods
            or people in Timed. Who am I? always picks a real person.
          </span>
        </li>
        <li>
          <UsersRound />
          <span>
            <b>Hold the phone to your forehead.</b> Face the screen toward your friends. They give clues
            without saying the answer.
          </span>
        </li>
        <li>
          <ArrowDown />
          <span>
            <b>Timed · Tilt down for correct.</b> Each correct guess earns one point.
          </span>
        </li>
        <li>
          <ArrowUp />
          <span>
            <b>Tilt up to pass.</b> No penalty! Bring the phone upright between tilts.
          </span>
        </li>
      </ol>
      <p>
        In <b>Timed</b>, friends can also tap the buttons. When time’s up, check your score and pass the
        phone.
      </p>
      <p>
        In <b>Who am I?</b>, ask questions to identify one person. No timer or tilting. Tap End turn when
        you’re done.
      </p>
      <button className="primary" onClick={close}>
        Got it!
      </button>
    </Modal>
  )
}

export function Home({
  initial,
  start,
  notice,
}: {
  initial: Settings
  start: (settings: Settings) => void
  notice?: ReactNode
}) {
  const [mode, setMode] = useState(initial.mode)
  const [topic, setTopic] = useState(initial.topic)
  const [level, setLevel] = useState(initial.level)
  const [seconds, setSeconds] = useState(initial.seconds)
  const [custom, setCustom] = useState(false)
  const [browse, setBrowse] = useState(false)
  const [error, setError] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  function choose(value: string) {
    setTopic(value)
    setError(false)
  }
  function submit(e: FormEvent) {
    e.preventDefault()
    if (!topic.trim()) {
      setError(true)
      input.current?.focus()
      return
    }
    start({ mode, topic: topic.trim(), level, seconds })
  }

  const presets = [30, 60, 90]
  const special = !presets.includes(seconds)
  return (
    <main className="home">
      <img className="crew" alt="" src="/crew.svg" draggable={false} />
      <form className="panel setup" onSubmit={submit}>
        <div className="modes" role="group" aria-label="Game mode">
          <button type="button" aria-pressed={mode === 'timed'} onClick={() => setMode('timed')}>
            <Timer />
            Timed
          </button>
          <button type="button" aria-pressed={mode === 'single'} onClick={() => setMode('single')}>
            <MessageCircleQuestion />
            Who am I?
          </button>
        </div>
        <h1>
          <label htmlFor="topic">Pick a category</label>
        </h1>
        {notice}
        <div className={'topic ' + (error ? 'error' : '')}>
          <Sparkles className="magic" size={25} fill="#ba9fff" />
          <input
            id="topic"
            autoComplete="off"
            ref={input}
            placeholder={mode === 'timed' ? 'Try cities, food, sports…' : 'Type a topic for people…'}
            maxLength={100}
            value={topic}
            onChange={(e) => choose(e.target.value)}
            aria-invalid={error}
            enterKeyHint="go"
          />
          {topic && (
            <button
              type="button"
              className="clear"
              aria-label="Clear category"
              onClick={() => {
                choose('')
                input.current?.focus()
              }}
            >
              <X size={18} />
            </button>
          )}
          <button
            className="dice"
            type="button"
            aria-label="Random category"
            title="Random category"
            onClick={() => choose(surprise(topic, mode))}
          >
            <Dices size={25} strokeWidth={2.3} />
          </button>
        </div>
        {error && (
          <div className="warning" role="alert">
            Enter a topic or tap a category below.
          </div>
        )}
        <div className="picks">
          {suggestions.map((item, i) => (
            <button
              key={item}
              type="button"
              aria-pressed={topic.toLowerCase() === item.toLowerCase()}
              onClick={() => choose(item)}
            >
              <CategoryIcon index={i} />
              {item}
            </button>
          ))}
        </div>
        <button
          className="browse-button"
          type="button"
          aria-haspopup="dialog"
          onClick={() => setBrowse(true)}
        >
          <LayoutGrid size={17} /> Browse categories
        </button>
        <div className="divider" />
        <fieldset>
          <legend>
            <Gauge /> Difficulty
          </legend>
          <div className="choices">
            {levels.map((item, i) => (
              <button
                key={item}
                type="button"
                aria-pressed={level === item}
                onClick={() => setLevel(item)}
              >
                <Face index={i} />
                {item}
              </button>
            ))}
          </div>
        </fieldset>
        {mode === 'timed' ? (
          <fieldset>
            <legend>
              <Timer /> Round time
            </legend>
            <div className="choices times">
              {presets.map((s) => (
                <button key={s} type="button" aria-pressed={seconds === s} onClick={() => setSeconds(s)}>
                  {s}s
                </button>
              ))}
              <button
                type="button"
                aria-pressed={special}
                aria-label="Custom round time"
                onClick={() => setCustom(true)}
              >
                {special ? seconds + 's' : 'Custom'}
              </button>
            </div>
          </fieldset>
        ) : (
          <p className="single-info">
            One name, no timer. Ask the group questions until you figure out who you are.
          </p>
        )}
        <button type="submit" className="primary">
          <Play fill="currentColor" strokeWidth={3} size={24} />
          Start game
        </button>
      </form>
      {browse && (
        <CategoryBrowser
          mode={mode}
          selected={topic}
          close={() => setBrowse(false)}
          select={(category) => {
            choose(category)
            setBrowse(false)
          }}
        />
      )}
      {custom && (
        <Modal title="Custom time" close={() => setCustom(false)}>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              setSeconds(Number(new FormData(e.currentTarget).get('seconds')))
              setCustom(false)
            }}
          >
            <label htmlFor="seconds">Round length in seconds (5–600)</label>
            <input
              id="seconds"
              name="seconds"
              type="number"
              inputMode="numeric"
              min={5}
              max={600}
              required
              defaultValue={seconds}
              onFocus={(e) => e.target.select()}
            />
            <button className="primary">Set time</button>
          </form>
        </Modal>
      )}
    </main>
  )
}
