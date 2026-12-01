# StockBrief

**A one-click morning briefing for the Indian stock market, written by Claude.**

Click one button and Claude Desktop researches your NSE watchlist. It pulls technicals, fundamentals
and news through MCP tools, gives each stock a Buy / Watch / Avoid call with a confidence score, and
writes the result as `briefing.json`. A small Electron dashboard watches that file and shows the
briefing as soon as it lands.

It is a worked example of Claude + MCP used as a daily workflow rather than a chat window.

> Not financial advice. StockBrief is a research aid. Check everything it says before acting on it.

## How it works

```
Electron app ──trigger.sh──▶ Claude Desktop ──MCP──▶ TradingView · Yahoo Finance · NewsAPI
     ▲                             │
     └──── file watcher ◀── briefing.json
```

1. **Trigger.** The app runs `trigger.sh`, which opens Claude Desktop, selects the `StockBrief`
   project and sends the briefing prompt (AppleScript, so macOS only).
2. **Research.** Claude calls the MCP tools for live technicals, fundamental ratios and news, and does
   a Graham-style value check plus a momentum read on each stock.
3. **Hand-off.** Claude saves the analysis as `briefing.json` in the project folder.
4. **Render.** A `chokidar` watcher (with a 4-second polling fallback) sees the new file and pushes it
   to the dashboard.

## Setup

You need macOS, Node.js 18+, and Claude Desktop.

```bash
git clone https://github.com/KRISH123no/stockbrief.git
cd stockbrief
npm install
```

In Claude Desktop:

1. Add these MCP servers to `claude_desktop_config.json`: **yahoo-finance**, **tradingview** and
   **newsapi** (the last one needs a NewsAPI key).
2. Create a Project named exactly `StockBrief`. The trigger script looks for that name.
3. Give the app Accessibility permission (System Settings → Privacy & Security → Accessibility) so
   the script can type into Claude Desktop.

## Run

```bash
npm start
```

Click **RUN ANALYSIS**. Claude Desktop opens and works through the watchlist. When it writes
`briefing.json`, the dashboard updates by itself.

## Stack

Electron, vanilla JavaScript and Tailwind for the app. Claude Desktop for the reasoning, with the
TradingView, Yahoo Finance and NewsAPI MCP servers for data. AppleScript for the hand-off.

## License

MIT. See [LICENSE](LICENSE).
