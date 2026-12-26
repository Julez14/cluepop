# CluePop!

[Play the game](https://cluepop.juelzlax.workers.dev) on a phone with friends.

Type a topic or use a quick pick. Choose Easy, Medium, or Hard. When ready, hold the phone sideways at your forehead with the screen facing the group.

- **Timed** gives the group 30, 60, 90, or 5–600 custom seconds to give clues. Tilt the screen toward the floor for a point or toward the ceiling to pass for zero. Return upright between tilts. Friends can tap the buttons, and a keyboard supports the down and up arrows. The score breakdown is read-only.
- **Who am I?** shows one real person. Ask questions until you can identify them. Tap End turn to see the name and pass the phone. There is no timer or tilt scoring.

## Fullscreen

Tap the four corners beside the sound button. Fullscreen stays on between turns until you exit. In browsers that cannot hide their tabs, the button explains how to launch from the Home Screen. On iPhone, open the game in Safari, choose Share → Add to Home Screen, enable Open as Web App if shown, and tap Add. Start the game from its icon. An internet connection is still required.

## How decks work

Cloudflare Workers AI runs Gemma 4 through the Worker's AI binding. It receives a topic, difficulty and recent exclusions. Timed accepts open categories such as cities, foods, animals and actions. Only in Who am I? the Worker checks candidate biography titles against [Wikidata](https://www.wikidata.org/wiki/Q5) in one batch. Only pages linked to an individual human are eligible. The display strips disambiguation suffixes. Topic relevance and difficulty are model judgments and may be imperfect.

If generation or verification is unavailable, handpicked reserve decks support Soccer, Actors, Pop stars and NBA, plus Cities in Timed. A very narrow topic can run out before the clock expires. Unused names stay in memory for the next turn. The tab remembers up to 600 recently displayed names in session storage.

The rate limiter allows eight generation requests per minute per IP at a Cloudflare location. An atomic D1 counter caps AI attempts at 120 per UTC day, and each request has a bounded prompt and a 360-token output limit. These limits leave headroom in the shared Cloudflare AI allowance. Other Workers can use that same allowance, and Workers Paid can bill account-wide overages. Set `DAILY_REQUESTS` to `0` to disable generation while keeping built-in decks available. D1 stores only the day and count. [Cloudflare AI pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/)

## Development

Use Node 22.12+ and npm. Run `npm ci` from this directory.

- `npm run dev` runs the UI with Vite. Without the Worker, use the four quick picks to play.
- `npx wrangler d1 migrations apply cluepop-usage --local` initializes a local counter. Then `npm run dev:worker` builds the frontend and starts the Worker with remote AI inference. This needs Cloudflare authentication.
- `npm test` runs the unit tests. For browser tests install the test browsers once with `npx playwright install chromium webkit`, then run `npm run test:e2e`. To use an installed copy of Chrome, set `CHROME_CHANNEL=chrome`. The tests simulate motion and supply their own decks.
- `npm run build` generates Worker types, checks TypeScript and builds static assets.

## Deployment

The production Worker and D1 binding already exist. From the authenticated Cloudflare account, apply any new migrations with `npx wrangler d1 migrations apply cluepop-usage --remote` and deploy with `npm run deploy`. Pushing to GitHub alone does not publish a release.
