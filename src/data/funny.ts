import { keyOf } from '../game'

export const scandalTopic = 'Celebrity scandals'

export const funnySuggestions = {
  timed: [
    'Terrible superpowers',
    'Worst first dates',
    scandalTopic,
    'Rejected ice cream flavors',
    'Useless inventions',
    'Worst wedding gifts',
    'Excuses for being late',
    'Terrible band names',
  ],
  single: [
    'Reality TV villains',
    'Chaotic celebrity chefs',
    scandalTopic,
    'Celebrities famous for memes',
    'Comedians with ridiculous stage names',
  ],
}

// Eligibility is a documented public case. Cards show stage names only.
export const scandalCards = [
  // https://abcnews.com/US/live-updates/sean-diddy-combs-sentencing-live-updates?id=126081824
  'Diddy',
  // https://www.justice.gov/usao-ndil/pr/robert-kelly-sentenced-20-years
  'R. Kelly',
  // https://www.justice.gov/usao-ma/pr/california-couple-college-admissions-case-sentenced-prison
  'Lori Loughlin',
  // https://www.justice.gov/usao-ma/pr/two-parents-college-admission-case-plead-guilty
  'Felicity Huffman',
  // https://www.justice.gov/archives/opa/pr/michael-situation-sorrentino-marc-sorrentino-sentenced-federal-prison-tax-charges
  'The Situation',
  // https://apnews.com/article/02c93aa165fcd9dcb24ea91b5abef31e
  '50 Cent',
]

export function isScandalTopic(topic: string) {
  return keyOf(topic) === keyOf(scandalTopic)
}
