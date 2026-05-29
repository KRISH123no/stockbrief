# StockBrief — NSE Analysis Terminal ✦

[![Electron](https://img.shields.io/badge/Electron-30.0+-blue.svg)](https://www.electronjs.org/)
[![Krish AI](https://img.shields.io/badge/Powered%20by-Krish%20AI-cyan.svg)](#)
[![Market](https://img.shields.io/badge/Market-NSE%20India-orange.svg)](#)

**StockBrief** is a premium, high-fidelity analysis terminal for the Indian stock market (NSE). It leverages the power of **Claude Desktop** and specialized **MCP (Model Context Protocol)** tools to automate fundamental and technical research, delivering structured Graham-style value analysis and momentum insights.

## 🚀 Overview

StockBrief transforms the typical morning research routine into a single-click experience. It automatically triggers a reasoning layer in Claude Desktop that scans your watchlist across multiple dimensions—fundamentals, news sentiment, and technical indicators—outputting a structured `briefing.json` which is then rendered in a beautiful, high-performance Electron dashboard.

### Key Features
- **Automated Research**: One-click analysis of NIFTY 50 and custom watchlists.
- **Multi-Source Data**: Integreates TradingView technicals, Yahoo Finance fundamentals, and NewsAPI sentiment.
- **Deep Insight**: Structured "Buy/Watch/Avoid" decisions with confidence scores.
- **AI Analyst (Krish)**: A dedicated reasoning layer that provides human-like nuances for each trade setup.

---

## 🛠 Tech Stack

- **Frontend**: Electron, HTML5, Vanilla JavaScript, Tailwind CSS.
- **Reasoning Layer**: Claude 3.5 Sonnet / Opus (via Claude Desktop).
- **Data Protocols**: 
  - **TradingView MCP**: Live charts and technical indicators.
  - **Yahoo Finance MCP**: Historical data and fundamental ratios.
  - **NewsAPI**: Real-time market sentiment and stock-specific news.
- **Workflow Automation**: AppleScript (macOS) for seamless inter-process communication.

---

## 🏗 Architecture

The app follows a unique "Sidecar Intelligence" architecture:
1. **Trigger Phase**: The Electron app sends an AppleScript command to Claude Desktop via `trigger.sh`.
2. **Reasoning Phase**: Claude Desktop activates the **StockBrief Project**, pulls live data from the **TradingView**, **Yahoo Finance**, and **NewsAPI** MCPs, and performs a Graham-style evaluation.
3. **Data Exchange**: Claude writes the final analysis as a structured `briefing.json` directly to the project folder.
4. **Rendering Phase**: A `chokidar`-based file watcher in the Electron main process detects the file change and pushes the new data to the frontend for immediate display.

---

## 📦 Installation & Setup

### 1. Prerequisites
- **macOS**: Required for AppleScript automation.
- **Node.js**: v18+ recommended.
- **Claude Desktop**: Installed and configured.

### 2. Clone and Install
```bash
cd ~
git clone https://github.com/your-username/stocks_chat.git
cd stocks_chat
npm install
```
*Note: The project is currently optimized to run from `~/stocks_chat`.*

### 3. Claude Desktop Configuration
Ensure your `claude_desktop_config.json` has the following MCPs configured:
- **yahoo-finance**
- **tradingview**
- **newsapi** (Requires an API key in your `.env` or config)

### 4. Setup Claude Project
1. Open Claude Desktop.
2. Create a new **Project** named `StockBrief`.
3. Add any custom instructions if desired (the `trigger.sh` script provides the primary prompt).

---

## 🚦 How to Run

1. Start the terminal app:
   ```bash
   npm start
   ```
2. Click **RUN ANALYSIS** on the home screen.
3. Watch as Claude Desktop opens and performs the automated NSE briefing.
4. Once Claude finishes writing the `briefing.json`, StockBrief will update automatically.

## 📄 License
MIT License. Created by Krish AI.
