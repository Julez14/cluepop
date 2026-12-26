import { uniqueNames } from '../src/game'

// Only page titles supplied by the model enter the query. Encode the complete
// path component so it cannot change the query, even if a topic is malicious.
export function articleUrls(items: unknown[]) {
  const urls = new Set<string>()
  for (const title of items) {
    if (typeof title !== 'string' || !title.trim() || title.length > 85) continue
    const path = title.trim().normalize('NFC').replace(/\s+/g, '_').replace(/[’‘]/g, "'")
    urls.add('https://en.wikipedia.org/wiki/' + encodeURIComponent(path))
    // The model sometimes appends an occupation to an already unique title.
    const short = path.replace(/_\([^()]+\)$/, '')
    if (short !== path) urls.add('https://en.wikipedia.org/wiki/' + encodeURIComponent(short))
    if (urls.size >= 24) break
  }
  return urls
}

// Only a Wikidata record whose "instance of" is "human" can supply a name.
// Never use the raw model output as a fallback for an unverified record.
export async function peopleOnly(titles: unknown[], exclude: string[]) {
  const urls = articleUrls(titles)
  if (!urls.size) return []
  const query = `SELECT ?page WHERE {
    VALUES ?page { ${Array.from(urls, (url) => '<' + url + '>').join(' ')} }
    ?page schema:about ?human.
    ?human wdt:P31 wd:Q5.
  }`
  const params = new URLSearchParams({ format: 'json', query })
  const res = await fetch('https://query.wikidata.org/sparql?' + params, {
    signal: AbortSignal.timeout(7000),
    headers: {
      'User-Agent': 'CluePop/1.0 (https://github.com/Julez14/cluepop)',
      Accept: 'application/sparql-results+json',
    },
  })
  if (!res.ok) {
    console.warn('Person verification unavailable', res.status)
    throw new Error('Verification unavailable')
  }
  type Row = { page: { value: string } }
  const { results } = (await res.json()) as { results: { bindings: Row[] } }
  const verified = new Set(results.bindings.map((row) => row.page.value))
  // Keep relevance order. Use the matched biography title and omit Wikipedia's
  // parenthetical disambiguation suffix, e.g. "Drake (musician)" becomes "Drake".
  const names = [...urls]
    .filter((url) => verified.has(url))
    .map((url) =>
      decodeURIComponent(url.slice('https://en.wikipedia.org/wiki/'.length))
        .replaceAll('_', ' ')
        .replace(/ \([^()]+\)$/, ''),
    )
  return uniqueNames(names, exclude)
}
