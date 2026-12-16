
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

const PORT = process.env.PORT || 8787;

// Existing Odds API key
const API_KEY = process.env.ODDS_API_KEY;

// New PropLine API key
const PROPLINE_API_KEY = process.env.PROPLINE_API_KEY;

const SPORTS = {
  NFL: "americanfootball_nfl",
  NBA: "basketball_nba",
  NHL: "icehockey_nhl",
  MLB: "baseball_mlb"
};

const PROPLINE_SPORTS = {
  NFL: "football_nfl",
  NBA: "basketball_nba",
  NHL: "hockey_nhl",
  MLB: "baseball_mlb"
};

app.get("/api/health", (_, res) => {
  res.json({
    ok: true,
    odds_api_configured: !!API_KEY,
    propline_configured: !!PROPLINE_API_KEY,
    odds_provider: "The Odds API",
    splits_provider: "PropLine"
  });
});

// EXISTING ODDS ENDPOINT
app.get("/api/odds/:sport", async (req, res) => {
  if (!API_KEY) {
    return res.status(503).json({
      error: "ODDS_API_KEY is not configured."
    });
  }

  const sport = SPORTS[req.params.sport.toUpperCase()];

  if (!sport) {
    return res.status(400).json({
      error: "Unsupported sport"
    });
  }

  const markets = (
    req.query.markets || "h2h,spreads,totals"
  ).toString();

  try {
    const url = new URL(
      `https://api.the-odds-api.com/v4/sports/${sport}/odds/`
    );

    url.search = new URLSearchParams({
      apiKey: API_KEY,
      regions: "us",
      markets,
      oddsFormat: "american",
      dateFormat: "iso"
    });

    const upstream = await fetch(url);
    const body = await upstream.text();

    res.status(upstream.status);

    for (const header of [
      "x-requests-remaining",
      "x-requests-used",
      "x-requests-last"
    ]) {
      const value = upstream.headers.get(header);
      if (value) res.setHeader(header, value);
    }

    res.type("application/json").send(body);

  } catch (error) {
    res.status(502).json({
      error: "Odds provider request failed",
      detail: error.message
    });
  }
});

// NEW PROPLINE BETTING SPLITS ENDPOINT
app.get("/api/splits/:sport", async (req, res) => {
  if (!PROPLINE_API_KEY) {
    return res.status(503).json({
      error: "PROPLINE_API_KEY is not configured."
    });
  }

  const sport = PROPLINE_SPORTS[
    req.params.sport.toUpperCase()
  ];

  if (!sport) {
    return res.status(400).json({
      error: "Unsupported sport"
    });
  }

  const marketAliases = {
    spread: "spread",
    spreads: "spread",
    moneyline: "moneyline",
    h2h: "moneyline",
    total: "total",
    totals: "total"
  };

  const requestedMarket = (
    req.query.market || "spread"
  ).toString().toLowerCase();

  const market = marketAliases[requestedMarket];

  if (!market) {
    return res.status(400).json({
      error: "Market must be spread, moneyline, or total."
    });
  }

  try {
    const url = new URL(
      `https://api.prop-line.com/v1/sports/${sport}/splits`
    );

    url.searchParams.set("market", market);

    const upstream = await fetch(url, {
      headers: {
        "X-API-Key": PROPLINE_API_KEY,
        "Accept": "application/json"
      }
    });

    const body = await upstream.text();

    res.status(upstream.status);

    for (const header of [
      "x-daily-limit",
      "x-daily-used",
      "x-daily-remaining",
      "x-daily-reset",
      "retry-after"
    ]) {
      const value = upstream.headers.get(header);
      if (value) res.setHeader(header, value);
    }

    res.type("application/json").send(body);

  } catch (error) {
    res.status(502).json({
      error: "PropLine request failed",
      detail: error.message
    });
  }
});

app.listen(PORT, () => {
  console.log(`Line Watch running on port ${PORT}`);
});
