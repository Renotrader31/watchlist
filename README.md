# Watchlist

A simple ticker watchlist with price tracking and notes.

## Features
- Add/remove stock tickers
- Live price and daily change % from Finnhub
- Freeform notes for each ticker (auto-saves)
- Data persists in browser localStorage

## Setup

### 1. Get Finnhub API Key (Free)
1. Go to [finnhub.io/register](https://finnhub.io/register)
2. Create a free account
3. Copy your API key from the dashboard
4. Free tier: 60 API calls/minute

### 2. Deploy to Vercel

**Option A: Via GitHub**
1. Push this folder to a GitHub repo
2. Go to [vercel.com](https://vercel.com) and import the repo
3. Deploy (no config needed)

**Option B: Via Vercel CLI**
```bash
npm i -g vercel
cd watchlist
vercel
```

### 3. Add Your API Key
1. Open the deployed app
2. Click the ⚙️ settings icon
3. Paste your Finnhub API key
4. Key is saved in your browser's localStorage

## Local Development
```bash
npm install
npm run dev
```

## Usage
- Type a ticker symbol and click "Add"
- Click "Refresh Prices" to fetch latest data
- Type notes directly in the notes field (auto-saves)
- Click ✕ to remove a ticker

## Notes
- Free tier allows 60 API calls/minute
- Each ticker refresh = 1 API call
- Your watchlist and API key stay in your browser only
