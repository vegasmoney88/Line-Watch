# Line Watch

A local web app for tracking NFL, NBA, NHL and MLB odds from The Odds API.

## What it does
- Pulls current US-region bookmaker odds for moneyline, spreads and totals.
- Compares each bookmaker/market with snapshots recorded in this browser.
- Flags potential line movement / steam candidates.
- Lets you enter public ticket and money percentages when you have a trustworthy source.
- Keeps snapshots and entered splits in browser local storage.

## Important limitations
- You need an API key from [The Odds API](https://the-odds-api.com/). The app does not include a key or paid subscription.
- Standard odds feeds do not provide public ticket % / money %; those must be entered from a separate source. Without a verified split, the app does not claim RLM.
- A first snapshot establishes a baseline; movement detection needs a later refresh.
- This is a local app. Keep it running and the browser open for one-minute polling. Actual provider update cadence and API quota limits apply.
- Circa / Pinnacle will only appear if the plan and region return them. Do not treat every sportsbook as a sharp book.
- No picks or betting guarantees are generated.

## Run on Windows / Mac
1. Install Node.js 18 or newer.
2. Get an API key from The Odds API.
3. Copy `.env.example` to `.env`.
4. Put your key after `ODDS_API_KEY=` in `.env`.
5. In this folder, run:
   ```bash
   npm install
   npm start
   ```
6. Open http://localhost:8787

The API key stays on the local server in `.env` and is not exposed in the browser.
