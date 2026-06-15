# 🎮 DEMO MODE - Quick Start

## What is Demo Mode?

A simplified version that runs **WITHOUT**:
- ❌ Docker
- ❌ LLMs (no AI models to download)
- ❌ Complex dependencies

Uses **mock services** that simulate the trading bot behavior with random data.

---

## ⚡ Quick Start (3 Steps)

### Step 1: Install Python

**Download**: https://www.python.org/downloads/windows/

**During installation**: ✅ Check "Add Python to PATH"

**Verify**:
```powershell
python --version
```
Should show Python 3.x

---

### Step 2: Run Demo

Open PowerShell and run:

```powershell
cd d:\project\crypto-bot
.\demo.ps1
```

The script will:
1. Install minimal dependencies (fastapi, uvicorn)
2. Start 6 mock services
3. Open the dashboard

**Time**: 2-3 minutes

---

### Step 3: Open Dashboard

Browser will auto-open to: **http://localhost:8000**

Or manually open: http://localhost:8000

---

## 🎯 What Works in Demo Mode

✅ **Web Dashboard** - Full UI
✅ **Trading Cycle** - Click "Run One Cycle (BTC)"
✅ **Mock Signals** - Simulated buy/sell signals
✅ **Mock Execution** - Simulated paper trades
✅ **All Services** - 6 microservices running

❌ **Real News** - Uses random sentiment
❌ **Real Market Data** - Uses random prices
❌ **AI Analysis** - No LLM reasoning

**Perfect for**: Testing the architecture and UI

---

## 🔧 Troubleshooting

### "Python not found"
Install Python from python.org and restart PowerShell

### "Port already in use"
Something is using port 8000. Stop it or change port in demo.ps1

### Services won't start
Run PowerShell as Administrator

---

## 📊 Services Running

When demo.ps1 runs, you'll have:

| Service | Port | Purpose |
|---------|------|---------|
| News Agent | 8001 | Mock sentiment |
| Order Book | 8002 | Mock depth data |
| On-Chain | 8003 | Placeholder |
| Risk Agent | 8004 | Position sizing |
| Execution | 8010 | Paper trading |
| Orchestrator | 8000 | Main dashboard |

---

## 🚀 Upgrade to Full Version

Once Docker Desktop works, switch to full version:

```powershell
# Stop demo
Ctrl+C

# Start full version with Docker
docker-compose up -d --build
```

Full version adds:
- Real news from Google RSS
- Real market data from Binance
- AI analysis with LLMs
- Persistent memory (SQLite + FAISS)

---

## 💡 Demo Commands

```powershell
# Start demo
cd d:\project\crypto-bot
.\demo.ps1

# Stop demo
Press Ctrl+C

# Test individual service
python agents/news_agent/main_mock.py
# Then open: http://localhost:8001/health
```

---

## Bottom Line

**Demo mode = Quick test without Docker hassles**

Just install Python and run `.\demo.ps1` - you'll have a working crypto bot UI in 3 minutes!
