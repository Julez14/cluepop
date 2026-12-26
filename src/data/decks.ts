import { scandalCards, isScandalTopic } from './funny'
import { keyOf, levels, shuffled, uniqueNames, type Settings } from '../game'

export const suggestions = ['Soccer', 'Actors', 'Pop stars', 'NBA']
const surprises = [
  ...suggestions,
  'Tennis champions',
  'Canadian rappers',
  'Formula 1 drivers',
  'Famous scientists',
  'YouTubers',
  'Olympic athletes',
  'Rock legends',
  'Stand-up comedians',
  'Celebrity chefs',
  'Famous inventors',
  'K-pop idols',
  'World leaders',
  'Film directors',
]
export function categoryOptions(mode: Settings['mode']) {
  return mode === 'timed'
    ? [
        ...surprises,
        'Cities',
        'Street food',
        'Animals',
        'Landmarks',
        'Jobs',
        'Board games',
        'Things in a kitchen',
        'Countries',
      ]
    : surprises
}

export function surprise(topic: string, mode: Settings['mode']) {
  return shuffled(categoryOptions(mode).filter((name) => keyOf(name) !== keyOf(topic)))[0]
}

// Handpicked reserve decks for network errors or a temporary generation limit.
const reserve = [
  {
    topics: ['soccer', 'football', 'soccer players', 'footballers', 'football players', 'futbol'],
    names: [
      'Lionel Messi|Cristiano Ronaldo|Neymar|Kylian Mbappé|Pelé|Diego Maradona|David Beckham|Erling Haaland|Ronaldinho|Marta|Zinedine Zidane|Alex Morgan|Mohamed Salah|Harry Kane|Luis Suárez|Ronaldo Nazário|Megan Rapinoe|Wayne Rooney|Zlatan Ibrahimović|Vinícius Júnior|Gareth Bale|Thierry Henry|Luka Modrić|Sergio Ramos',
      'Robert Lewandowski|Jude Bellingham|Kevin De Bruyne|Son Heung-min|Virgil van Dijk|Sam Kerr|Aitana Bonmatí|Andrés Iniesta|Xavi|Bukayo Saka|Alexia Putellas|Manuel Neuer|Andrea Pirlo|Didier Drogba|Kaká|Iker Casillas|Antoine Griezmann|Eden Hazard|Raheem Sterling|Alphonso Davies|Sadio Mané|Sergio Agüero|Phil Foden|Rodri',
      'Clarence Seedorf|Hidetoshi Nakata|Pavel Nedvěd|Henrik Larsson|Lilian Thuram|Gheorghe Hagi|Rui Costa|Wendie Renard|Michael Laudrup|Jay-Jay Okocha|Carli Lloyd|Deco|Lotta Schelin|Juan Román Riquelme|Davor Šuker|Sócrates|Jari Litmanen|Miroslav Klose|Santi Cazorla|Gianfranco Zola|Sami Hyypiä|Didier Deschamps|Arturo Vidal|Edgar Davids',
    ],
  },
  {
    topics: ['actors', 'movies', 'movie stars', 'hollywood', 'actresses'],
    names: [
      'Tom Hanks|Margot Robbie|Will Smith|Tom Cruise|Zendaya|Leonardo DiCaprio|Dwayne Johnson|Ryan Reynolds|Brad Pitt|Jackie Chan|Emma Watson|Meryl Streep|Denzel Washington|Julia Roberts|Keanu Reeves|Jennifer Lawrence|Robert Downey Jr.|Scarlett Johansson',
      'Florence Pugh|Oscar Isaac|Michelle Yeoh|Cillian Murphy|Dev Patel|Saoirse Ronan|Pedro Pascal|Viola Davis|Ayo Edebiri|Mark Ruffalo|Lupita Nyong’o|Paul Mescal|Javier Bardem|Steve Carell|Halle Berry|Daniel Kaluuya',
      'Willem Dafoe|Olivia Colman|Mads Mikkelsen|Riz Ahmed|John Turturro|Hong Chau|Jesse Plemons|Lesley Manville|Rooney Mara|Brian Tyree Henry|Toni Collette|Benicio del Toro|Patricia Clarkson|Ethan Hawke|Isabelle Huppert|Mahershala Ali',
    ],
  },
  {
    topics: ['pop stars', 'pop singers', 'singers', 'music', 'musicians', 'pop'],
    names: [
      'Taylor Swift|Beyoncé|Rihanna|Justin Bieber|Ariana Grande|Lady Gaga|Adele|Michael Jackson|Billie Eilish|Katy Perry|Bruno Mars|Selena Gomez|Shakira|The Weeknd|Britney Spears|Ed Sheeran|Madonna|Harry Styles',
      'Dua Lipa|Chappell Roan|Carly Rae Jepsen|Lorde|Olivia Rodrigo|Charli XCX|Sabrina Carpenter|Halsey|Troye Sivan|SZA|Shawn Mendes|Kesha|Tate McRae|Lana Del Rey|Kelly Clarkson|Niall Horan',
      'Rina Sawayama|Tove Lo|Carly Simon|Kim Petras|Katie Gavin|Sky Ferreira|Robyn|Caroline Polachek|Griff|FKA twigs|Allie X|MARINA|Ava Max|Alessia Cara|Jessie Ware|Remi Wolf',
    ],
  },
  {
    topics: ['basketball', 'nba', 'nba players', 'basketball players'],
    names: [
      'LeBron James|Michael Jordan|Kobe Bryant|Stephen Curry|Shaquille O’Neal|Kevin Durant|Magic Johnson|Larry Bird|Luka Dončić|Kyrie Irving|James Harden|Giannis Antetokounmpo|Nikola Jokić|Dwyane Wade|Kareem Abdul-Jabbar|Victor Wembanyama',
      'Tim Duncan|Dirk Nowitzki|Kawhi Leonard|Ja Morant|Damian Lillard|Anthony Davis|Devin Booker|Chris Paul|Jayson Tatum|Jimmy Butler|Vince Carter|Steve Nash|Charles Barkley|Shai Gilgeous-Alexander|Klay Thompson|Joel Embiid',
      'Manu Ginóbili|Peja Stojaković|Jrue Holiday|Shawn Marion|Jamal Crawford|Chauncey Billups|Penny Hardaway|Rip Hamilton|Marc Gasol|Mike Conley|Al Horford|Kyle Korver|Derrick White|Andre Iguodala|Tony Allen|Tyrese Maxey',
    ],
  },
]

export function fallback({ topic, level, mode }: Settings) {
  if (mode === 'timed' && ['cities', 'worldcities', 'city', 'citiesoftheworld'].includes(keyOf(topic))) {
    return [
      'Paris|New York City|Tokyo|London|Rome|Toronto|Sydney|Dubai|Los Angeles|Miami|Beijing|Barcelona|Las Vegas|Amsterdam|Cairo|Berlin',
      'Lima|Lisbon|Nairobi|Brussels|Manila|Seoul|Vienna|Osaka|Melbourne|Jakarta|Prague|Montreal|Mumbai|Florence|Hanoi|Istanbul',
      'Bergen|Ljubljana|Tirana|Valparaíso|Accra|Yerevan|Tbilisi|Quito|Busan|Sapporo|Tunis|Dakar|Ghent|Lyon|Antwerp|Utrecht',
    ][levels.indexOf(level)].split('|')
  }
  if (mode === 'timed' && ['movies', 'music', 'pop', 'hollywood'].includes(keyOf(topic))) return []
  const match = reserve.find((deck) => deck.topics.some((alias) => keyOf(alias) === keyOf(topic)))
  return match ? match.names[levels.indexOf(level)].split('|') : []
}

const historyKey = 'cluepop-seen-v1'
type Seen = { topic: string; name: string }
function loadHistory(): Seen[] {
  try {
    return JSON.parse(sessionStorage.getItem(historyKey) || '[]')
  } catch {
    return []
  }
}
const history = loadHistory()
export function remember(topic: string, name: string) {
  history.push({ topic: keyOf(topic), name })
  if (history.length > 600) history.shift()
  try {
    sessionStorage.setItem(historyKey, JSON.stringify(history))
  } catch {
    /* private browsing */
  }
}

export const dailyLimitMessage = 'Try Soccer, Actors, Pop stars, NBA, or Celebrity scandals.'

export async function getDeck(
  settings: Settings,
  signal: AbortSignal,
  { pending = [], onDailyLimit }: { pending?: string[]; onDailyLimit: () => void },
) {
  const { topic, level, mode } = settings
  const seen = history.map((entry) => entry.name)
  const recent = history.filter((entry) => entry.topic === keyOf(topic)).map((entry) => entry.name)
  const exclude = [...recent, ...pending].slice(-45)
  if (isScandalTopic(topic)) {
    const cards = uniqueNames(scandalCards, [...seen, ...pending])
    if (!cards.length) throw new Error('You’ve seen all the cards in this deck. Try another category.')
    return { names: shuffled(cards), backup: false }
  }
  let message = 'Couldn’t reach the card generator. Check your connection and try again.'
  let names: string[] = []
  try {
    const response = await fetch('/api/deck', {
      method: 'POST',
      signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic, level, mode, exclude }),
    })
    const data = (await response.json()) as { names?: string[]; error?: string; capped?: boolean }
    if (data.capped || data.error === 'daily_limit') onDailyLimit()
    if (response.ok && Array.isArray(data.names)) {
      names = uniqueNames(data.names, [...seen, ...pending])
      message = 'No new cards left. Try a broader topic or another category.'
    } else if (data.error === 'empty') {
      message =
        mode === 'timed'
          ? 'No new cards found. Try a broader topic, like “cities”.'
          : 'Who am I? needs real people. Try “Olympic athletes” or switch to Timed for other topics.'
    } else if (data.error === 'slow_down') {
      message = 'Lots of rounds! Wait a minute before generating another one.'
    } else if (data.error === 'daily_limit') {
      message = dailyLimitMessage
    }
  } catch {
    if (signal.aborted) throw new Error('Cancelled')
  }
  if (names.length) {
    // Keep the highest-profile suggestions near the front for casual players.
    const cards =
      level === 'Easy' ? [...shuffled(names.slice(0, 7)), ...shuffled(names.slice(7))] : shuffled(names)
    return { names: cards, backup: false }
  }
  const backup = uniqueNames(fallback(settings), [...seen, ...pending])
  if (backup.length) return { names: shuffled(backup), backup: true }
  throw new Error(message)
}
