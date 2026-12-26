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

// Use documented controversies and court cases. Cards show names only.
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
  // https://www.dexerto.com/entertainment/youtuber-edp445-caught-allegedly-trying-to-meet-with-13-year-old-girl-1556528/
  'EDP445',
  // https://www.sec.gov/enforcement-litigation/litigation-releases/lr-19794
  'Martha Stewart',
  // https://www.upi.com/Odd_News/2002/11/06/Winona-Ryder-convicted-in-shoplifting-case/54871036623278/
  'Winona Ryder',
  // https://apnews.com/article/81b3c9a45db1dfa92a7ad7aa5973cb23
  'O.J. Simpson',
  // https://www.justice.gov/archive/tax/usaopress/2008/txdv08343.htm
  'Wesley Snipes',
  // https://www.justice.gov/usao-sdny/pr/recording-artist-and-performer-dmx-sentenced-manhattan-federal-court-1-year-prison-tax
  'DMX',
  // https://www.justice.gov/usao-nj/pr/singer-and-actress-lauryn-hill-sentenced-prison-failing-file-tax-returns-more-23-million
  'Lauryn Hill',
  // https://www.justice.gov/usao-nj/pr/rapper-fat-joe-sentenced-four-months-prison-failing-file-income-tax-returns-over-33
  'Fat Joe',
  // https://www.justice.gov/archive/usao/nj/Press/files/Atkins%2C%20Jeffrey%20JaRule%20News%20Release.html
  'Ja Rule',
  // https://www.justice.gov/usao-sdfl/pr/broward-county-resident-pleads-guilty-knowingly-making-false-statements-order
  'Kodak Black',
  // https://apnews.com/article/e78280da9df75fe3045896cd6a0df72b
  'Michael Vick',
  // https://www.justice.gov/usao-nj/pr/real-housewives-new-jersey-stars-sentenced-prison-conspiracy-bankruptcy-fraud-and-tax
  'Teresa Giudice',
  // https://www.justice.gov/usao-sdny/pr/reality-show-cast-member-jennifer-shah-sentenced-78-months-prison-running-nationwide
  'Jen Shah',
]

export function isScandalTopic(topic: string) {
  return keyOf(topic) === keyOf(scandalTopic)
}
