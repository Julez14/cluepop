import { test } from 'node:test'
import assert from 'node:assert/strict'
import { uniqueNames, tiltReader, displayTime } from '../src/game'
import { articleUrls, peopleOnly } from '../worker/people'
import worker from '../worker/index'

test('collapse duplicates, recently seen people and invalid labels', () => {
  assert.deepEqual(
    uniqueNames(
      ['Pelé', 'Pele', '  Son  Heung-min ', 'Son Heung-min', 'Paris Hilton', null, '<script>', ''],
      ['PELÉ'],
    ),
    ['Son Heung-min', 'Paris Hilton'],
  )
})
test('sustained upright stance required, one mark per tilt, either landscape direction', () => {
  const read = tiltReader()
  assert.equal(read(0, 0, 0), null)
  assert.equal(read(0, 90, 100), null)
  assert.equal(read(0, 89, 300), null)
  assert.equal(read(180, 30, 400), 'correct')
  assert.equal(read(180, 5, 600), null)
  assert.equal(read(0, -88, 800), null)
  assert.equal(read(0, 0, 850), null)
  assert.equal(read(0, -89, 900), null)
  assert.equal(read(0, -89, 1100), null)
  assert.equal(read(0, 0, 1200), 'pass')
})
test('timer format', () => {
  assert.equal(displayTime(90), '1:30')
  assert.equal(displayTime(5), '0:05')
})
test('topic data cannot change the Wikidata query', () => {
  const urls = [...articleUrls(['Pelé', 'Drake (musician)', '> } UNION {?s ?p ?o} <'])]
  assert.equal(urls[0], 'https://en.wikipedia.org/wiki/Pel%C3%A9')
  assert.equal(urls[1], 'https://en.wikipedia.org/wiki/Drake_(musician)')
  assert.ok(!/[<> {}]/.test(urls[2]))
})
test('only human biography titles can become cards, excluding repeats', async (t) => {
  const titles = ['The Beatles', 'Paris', 'Pelé', 'Lionel Messi', 'Drake (musician)', 'Bicycle']
  t.mock.method(globalThis, 'fetch', async (url: string) => {
    const query = new URL(url).searchParams.get('query')
    assert.match(query!, /wdt:P31 wd:Q5/)
    const bindings = ['Pelé', 'Lionel Messi', 'Drake (musician)', 'Unrequested'].map((name) => ({
      page: { value: [...articleUrls([name])][0] },
    }))
    return Response.json({ results: { bindings } })
  })
  assert.deepEqual(await peopleOnly(titles, ['pele']), ['Lionel Messi', 'Drake'])
})
test('invalid requests rejected before inference', async () => {
  const origin = 'https://example.org'
  async function submit(level: string, topic: string, source = origin) {
    const body = JSON.stringify({ level, topic })
    return worker.fetch(
      new Request(origin + '/api/deck', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': String(body.length),
          Origin: source,
        },
        body,
      }),
      {} as Env,
    )
  }
  assert.equal((await submit('Easy', 'Soccer', 'https://elsewhere.example')).status, 403)
  assert.equal((await submit('Medium', '  ')).status, 400)
  assert.equal((await submit('Easy', 'x'.repeat(101))).status, 400)
  assert.equal((await submit('Great', 'Soccer')).status, 400)
})
test('timed returns category examples without a biography lookup, single requires verified people', async (t) => {
  const origin = 'https://example.org'
  const env = {
    DECK_LIMIT: { limit: async () => ({ success: true }) },
    USAGE: { prepare: () => ({ bind: () => ({ first: async () => ({ requests: 1 }) }) }) },
    AI: {
      run: async () => ({
        choices: [{ message: { content: JSON.stringify({ names: ['Paris', 'Tokyo', 'Paris'] }) } }],
      }),
    },
    DAILY_REQUESTS: '500',
  } as unknown as Env
  const verify = t.mock.method(globalThis, 'fetch', async () =>
    Response.json({ results: { bindings: [] } }),
  )
  async function deck(mode: string) {
    const body = JSON.stringify({ mode, topic: 'cities', level: 'Easy' })
    return worker.fetch(
      new Request(origin + '/api/deck', {
        method: 'POST',
        body,
        headers: {
          Origin: origin,
          'Content-Type': 'application/json',
          'Content-Length': String(body.length),
        },
      }),
      env,
    )
  }
  assert.deepEqual(await (await deck('timed')).json(), { names: ['Paris', 'Tokyo'] })
  assert.equal(verify.mock.callCount(), 0)
  assert.equal((await deck('single')).status, 422)
  assert.equal(verify.mock.callCount(), 1)
  assert.equal((await deck('typo')).status, 400)
})

test('daily cap blocks generation and leaves the built-in deck playable', async () => {
  const origin = 'https://example.org'
  const env = {
    DECK_LIMIT: { limit: async () => ({ success: true }) },
    USAGE: { prepare: () => ({ bind: () => ({ first: async () => null }) }) },
    AI: { run: async () => assert.fail('AI must not run after the cap is reached') },
    DAILY_REQUESTS: '120',
  } as unknown as Env
  function deck(topic: string, settings = env) {
    const body = JSON.stringify({ mode: 'timed', topic, level: 'Easy' })
    return worker.fetch(
      new Request(origin + '/api/deck', {
        method: 'POST',
        body,
        headers: {
          Origin: origin,
          'Content-Type': 'application/json',
          'Content-Length': String(body.length),
        },
      }),
      settings,
    )
  }

  const capped = await deck('cities')
  assert.equal(capped.status, 429)
  assert.deepEqual(await capped.json(), { error: 'daily_limit' })
  const paused = { ...env, DAILY_REQUESTS: '0' } as unknown as Env
  assert.equal((await deck('cities', paused)).status, 429)
  assert.equal((await deck('Celebrity scandals', paused)).status, 200)
})
