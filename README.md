# MealLoop – by Swiggy (concept prototype)

Competition concept for **Swiggy Food for Thought 2.0**: "What should Swiggy build next for India's college students?"

MealLoop is a flexible prepaid meal-credit membership for college students. Students buy a pass (5, 10 or 20 meals), redeem credits at any partner restaurant near campus, and can skip, pause and schedule meals around their timetable.

> This is a concept prototype. It is **not** an official Swiggy product. All restaurants, menus, prices, ratings, demand figures and business projections are fictional demo data or assumptions.

## Tagline
Your Meals. Your Credits. Your Schedule.

## Features
- Student onboarding with simulated verification
- Membership plans (Starter, Smart, Value) with simulated checkout
- Meal wallet with a credit ledger: purchase, redeem, refund, expiry, rollover
- Pause and resume, skip vs cancel, duplicate-redeem protection
- Restaurant and meal discovery with search and filters
- AI Meal Planner (simulated engine, optional Groq-written intro)
- Smart scheduling from a weekly timetable (never orders without confirmation)
- Campus pickup and scheduled delivery with an illustrative batching estimate
- Order confirmation and order history
- Savings and analytics (estimated, not verified)
- Restaurant partner dashboard with a simple demand forecast
- Business impact page with editable assumptions

## Requirements
- Node.js 18.17 or newer

## Run locally
```bash
npm install
cp .env.example .env.local
npm run images      # one-time: downloads open-licensed food photos (needs internet)
npm run dev
```
Open http://localhost:3000 and click **Open demo account (Likith)**, or run onboarding from scratch (a `.ac.in` email, or any student ID of 5+ characters, passes the simulated verification).

Production check:
```bash
npm run build
npm start
```

## Scripts
| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` / `npm start` | Production build and server |
| `npm run images` | Download one open-licensed photo per meal from Wikimedia Commons into `public/images/meals` and write `src/lib/images.json` |
| `npm run credits` | Generate `IMAGE_CREDITS.md` from `src/lib/images.json` |

To replace one photo, run `node scripts/fetch-images.mjs m10:2` (takes the 2nd candidate for meal `m10`), or edit the search terms in `scripts/fetch-images.mjs`.

## Environment variables
Copy `.env.example` to `.env.local`. All are optional.

| Variable | Purpose |
|---|---|
| `GROQ_API_KEY` | Enables Groq-written intro text in the AI planner (server-side only) |
| `GROQ_MODEL` | Defaults to `llama-3.3-70b-versatile` |
| `SWIGGY_MCP_URL`, `SWIGGY_MCP_TOKEN` | Leave empty. See "Swiggy MCP" below |

Never prefix secrets with `NEXT_PUBLIC_`.

## Deploy (Vercel)
1. Push the repo to GitHub. Commit `public/images/meals`, `src/lib/images.json` and `IMAGE_CREDITS.md`.
2. Import it in Vercel (framework: Next.js, no build settings needed).
3. Optionally add `GROQ_API_KEY` and `GROQ_MODEL`.
4. Deploy. No database is needed.

## Architecture
- UI: `src/app` (pages), `src/components`
- Business logic and credit ledger: `src/lib/store.ts` (pure functions, runs in the browser)
- Persistence: browser `localStorage` (key `mealloop:v1`). Each visitor has an isolated account that survives refresh; clearing site data resets it
- Config (plans, prices, rollover, pause limits, delivery windows): `src/lib/data.ts`
- AI planner: `src/lib/planner.ts`, `POST /api/planner` (receives the student's state, returns picks)
- MCP status check: `src/lib/mcp.ts`, `GET /api/mcp`
- Images: `src/lib/images.ts`, `src/lib/images.json`, `src/components/FoodImage.tsx` (falls back to an emoji tile if an image is missing)
- Design tokens: `:root` in `src/app/globals.css`, mapped in `tailwind.config.ts`

## Data model
`student`, `subscription`, `ledger[]`, `scheduled[]`, `orders[]`, `timetable`, `rejected[]`

Wallet balance = sum of ledger credits. Purchase = +N, redeem = -1, refund = +1, expiry = -N.

## Credit rules
- **Skip:** removes a planned (unconfirmed) meal. No credit was used, so none is lost.
- **Cancel order:** a confirmed order is refunded 1 credit once, before it is collected.
- **Pause:** up to 10 days per pass; validity is extended by the days paused. Planned meals are held.
- **Rollover:** Starter 0, Smart up to 2, Value up to 4 credits on renewal.
- Prices, validity, rollover and pause limits are configurable in `src/lib/data.ts` (illustrative assumptions, not final prices).

## Live vs simulated
| Feature | Status |
|---|---|
| Student verification, payments | Simulated |
| Wallet, ledger, skip/pause/rollover, scheduling | Real app logic (per-browser persistence) |
| Restaurants, menus, ratings, availability | Fictional demo data. Live availability is never checked |
| AI planner | Simulated engine; optional Groq wording. Picks always come from the demo dataset |
| Swiggy MCP | Not connected (see below). Cart, ordering and tracking are simulated; no real orders or payments |
| Savings | Estimates only, not verified financial savings |
| Partner dashboard, business impact | Demo data and editable assumptions, not Swiggy performance |
| Food photos | Real open-licensed photos, illustrative only (see Image credits) |

## Swiggy MCP
Swiggy's Food MCP server is available through the invite-based **Swiggy Builders Club** (mcp.swiggy.com/builders) and uses OAuth, so there is no static token to put in `.env`. This prototype has **not** been granted access and does not make live Swiggy calls. The header badge reads "MCP: simulated". A live integration would map restaurant search, menus, cart and ordering to the Food server's documented tools; the custom meal-credit wallet is MealLoop's own layer and does not depend on MCP.

## Design system
Swiggy-inspired tokens (not official Swiggy brand tokens): primary orange `#FF5200`, warm cream `#FFEDE3`, text `#02060C` / `#676A6D` / `#414449`, surface `#F0F0F5`, border `#EBEBEB`, success `#1BA672`. Font: Figtree (Google Fonts via `next/font`). Buttons and inputs use 12px radius; cards use 16px.

## Image credits
Food photos are downloaded from [Wikimedia Commons](https://commons.wikimedia.org) by `scripts/fetch-images.mjs`, which only accepts JPEGs under these licences: CC BY, CC BY-SA, CC0 or public domain. Photos are illustrative and are not pictures of the fictional restaurants' actual dishes.

- Full per-image list (author, licence, source link): **[IMAGE_CREDITS.md](./IMAGE_CREDITS.md)** (generate with `npm run credits`)
- In the app: the **Photo credits** link in the footer opens `/credits`
- Machine-readable data: `src/lib/images.json`

CC BY and CC BY-SA require attribution; CC BY-SA also requires that adaptations of the image keep the same licence. Keep the credits page and `IMAGE_CREDITS.md` with any submission or redistribution of this project. If you swap in your own photos, add their credits to `src/lib/images.json` (fields: `src`, `title`, `credit`, `license`, `page`).

Fonts: Figtree, SIL Open Font License. Icons: [Lucide](https://lucide.dev), ISC License.

## Testing summary
Manual testing of the main journey: onboarding, plan purchase, redeem, insufficient credits, skip, cancel and refund, pause and resume, scheduling, AI planner, partner and business pages. No automated tests.

## Known limitations
- Data lives in the browser, so there are no cross-device accounts
- No real payments, verification, or live restaurant data
- The AI planner's ranking is a simple heuristic, not a trained model
- Demand forecast and business figures are illustrative