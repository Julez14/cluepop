export const levels = ['Easy', 'Medium', 'Hard'] as const
export type Level = (typeof levels)[number]
export type Settings = { mode: 'timed' | 'single'; topic: string; level: Level; seconds: number }
export type Mark = 'correct' | 'pass'
export type Result = { name: string; mark: Mark | 'timeout' }

export const keyOf = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .replace(/[^\p{L}\p{N}]/gu, '')

export function uniqueNames(values: unknown[], exclude: string[] = []) {
  const keys = new Set(exclude.map(keyOf))
  const names: string[] = []
  for (const item of values) {
    if (typeof item !== 'string') continue
    const name = item.trim().replace(/\s+/g, ' ')
    const key = keyOf(name)
    if (
      !key ||
      keys.has(key) ||
      name.length > 55 ||
      !/\p{L}/u.test(name) ||
      !/^[\p{L}\p{M}\p{N} .'’&$·!-]+$/u.test(name)
    )
      continue
    keys.add(key)
    names.push(name)
  }
  return names
}

export function shuffled<T>(items: T[]) {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

// Project the normal to the screen onto vertical. Its sign is independent
// of portrait/landscape and of which end of the phone points left.
export function tiltReader() {
  let uprightSince: number | null = null
  let armed = false
  return (beta: number, gamma: number, now: number): Mark | null => {
    const rad = Math.PI / 180
    const z = Math.cos(beta * rad) * Math.cos(gamma * rad)
    // Some phones only emit updates when the orientation changes.
    if (uprightSince !== null && now - uprightSince >= 110) armed = true
    if (Math.abs(z) < 0.32) {
      uprightSince ??= now
    } else {
      uprightSince = null
      if (armed && Math.abs(z) > 0.65) {
        armed = false
        return z < 0 ? 'correct' : 'pass'
      }
    }
    return null
  }
}

export function displayTime(seconds: number) {
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
}
