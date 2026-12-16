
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

// Serve the homepage from the root of the repository
app.use(express.static(__dirname));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

const PORT = process.env.PORT || 8787;
const API_KEY = process.env.ODDS_API_KEY;

const SPORTS = {
  NFL: "americanfootball_nfl",
  NBA: "basketball_nba",
  NHL: "icehockey_nhl",
  MLB: "baseball_mlb"
};

app.get("/api/health", (_, res) => {
  res.json({
    ok: true,
    configured: !!API_KEY,
    provider: "The Odds API"
  });
});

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

  const markets = (req.query.markets || "h2h,spreads,totals").toString();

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

app.listen(PORT, () => {
  console.log(`Line Watch running on port ${PORT}`);
});
