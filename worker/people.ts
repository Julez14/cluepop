import { uniqueNames } from '../src/game'

// Only page titles supplied by the model enter the query. Encode the complete
// path component so it cannot change the query, even if a topic is malicious.
export function articleUrls(items: unknown[]) {
  const urls = new Set<string>()
  for (const title of items) {
    if (typeof title !== 'string' || !title.trim() || title.length > 85) continue
    const path = title.trim().normalize('NFC').replace(/\s+/g, '_').replace(/[’‘]/g, "'")
    urls.add('https://en.wikipedia.org/wiki/' + encodeURIComponent(path))
    if (urls.size >= 30) break
  }
  return urls
}

// Only a Wikidata record whose "instance of" is "human" can supply a name.
// Never use the raw model output as a fallback for an unverified record.
export async function peopleOnly(titles: unknown[], exclude: string[]) {
  const urls = articleUrls(titles)
  if (!urls.size) return []
  const query = `SELECT ?page ?name WHERE {
    VALUES ?page { ${Array.from(urls, url=>'<'+url+'>').join(' ')} }
    ?page schema:about ?human.
    ?human wdt:P31 wd:Q5 ; rdfs:label ?name.
    FILTER(LANG(?name)="en")
  }`
  const params = new URLSearchParams({format:'json',query})
  const res = await fetch('https://query.wikidata.org/sparql?' + params, {
    signal: AbortSignal.timeout(7000),
    headers: { 'User-Agent': 'CluePop/1.0 (https://github.com/Julez14/cluepop)', Accept:'application/sparql-results+json' },
  })
  if (!res.ok) {
    console.warn('Person verification unavailable',res.status)
    throw new Error('Verification unavailable')
  }
  type Row = {page:{value:string};name:{value:string}}
  const {results} = await res.json() as {results:{bindings:Row[]}}
  const verified = results.bindings.filter(row=>urls.has(row.page.value)).map(row=>row.name.value)
  return uniqueNames(verified,exclude)
}
