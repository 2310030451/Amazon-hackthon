ı@"""
All-in-One Demo - Single file that runs all services
Run this with: python demo-all-in-one.py
"""
import asyncio
import random
from fastapi import FastAPI, Request
from fastapi.responses import HTMLResponse
import uvicorn

app = FastAPI(title="Crypto Trading Bot - All-in-One Demo")

# Mock News Agent
@app.post("/news/process")
async def news_process(req: Request):
    payload = await req.json()
    coin = payload.get("coin", "BTC")
    sentiment = random.choice(["positive", "negative", "neutral"])
    return {
        "observation_id": random.randint(1, 1000),
        "analysis": {
            "summary": f"Recent {coin} news shows {sentiment} sentiment",
            "sentiment": sentiment,
            "score": random.uniform(-1.0, 1.0)
        }
    }

# Mock Order Book Agent
@app.post("/orderbook/process")
async def orderbook_process(req: Request):
    payload = await req.json()
    imbalance = random.choice(["bullish", "bearish", "neutral"])
    return {
        "observation_id": random.randint(1, 1000),
        "analysis": {
            "imbalance": imbalance,
            "summary": f"Order book shows {imbalance} pressure"
        }
    }

# Mock On-Chain Agent
@app.post("/onchain/process")
async def onchain_process(req: Request):
    return {
        "observation_id": 1,
        "analysis": {"status": "neutral"}
    }

# Mock Risk Agent
@app.post("/risk/size")
async def risk_size(req: Request):
    payload = await req.json()
    signal = payload.get("signal", {})
    coin = signal.get("coin", "BTC")
    direction = signal.get("direction", "long")
    entry_price = 50000 + random.uniform(-1000, 1000)
    
    return {
        "sized_trade": {
            "coin": coin,
            "direction": direction,
            "leverage": 3,
            "entry_range": {"low": entry_price - 100, "high": entry_price + 100},
            "stop_loss": entry_price - 500 if direction == "long" else entry_price + 500,
            "take_profit": entry_price + 1000 if direction == "long" else entry_price - 1000,
            "position_size": 0.1
        }
    }

# Mock Execution
@app.post("/execution/execute")
async def execute_trade(req: Request):
    trade = await req.json()
    return {
        "observation_id": random.randint(1, 1000),
        "status": "executed",
        "trade": trade,
        "message": f"Paper trade executed: {trade['direction']} {trade['coin']}"
    }

# Orchestrator - Run Cycle
@app.post("/run_cycle")
async def run_cycle(req: Request):
    payload = await req.json()
    coin = payload.get("coin", "BTC")
    
    # Generate mock news analysis
    news_sentiment = random.choice(["positive", "negative", "neutral"])
    news_analysis = {
        "summary": f"Recent {coin} news shows {news_sentiment} sentiment",
        "sentiment": news_sentiment,
        "score": random.uniform(-1.0, 1.0)
    }
    
    # Generate mock orderbook analysis
    ob_imbalance = random.choice(["bullish", "bearish", "neutral"])
    ob_analysis = {
        "imbalance": ob_imbalance,
        "summary": f"Order book shows {ob_imbalance} pressure"
    }
    
    # Vote on signal
    if news_sentiment == "positive" and ob_imbalance == "bullish":
        direction = "long"
        confidence = 0.8
    elif news_sentiment == "negative" and ob_imbalance == "bearish":
        direction = "short"
        confidence = 0.8
    elif news_sentiment == "positive" or ob_imbalance == "bullish":
        direction = "long"
        confidence = 0.5
    elif news_sentiment == "negative" or ob_imbalance == "bearish":
        direction = "short"
        confidence = 0.5
    else:
        return {"status": "no_signal", "reason": "Neutral signals"}
    
    signal = {
        "coin": coin,
        "direction": direction,
        "confidence": confidence,
        "news_sentiment": news_sentiment,
        "orderbook_imbalance": ob_imbalance
    }
    
    # Size position
    entry_price = 50000 + random.uniform(-1000, 1000)
    sized_trade = {
        "coin": coin,
        "direction": direction,
        "leverage": 3,
        "entry_range": {"low": entry_price - 100, "high": entry_price + 100},
        "stop_loss": entry_price - 500 if direction == "long" else entry_price + 500,
        "take_profit": entry_price + 1000 if direction == "long" else entry_price - 1000,
        "position_size": 0.1
    }
    
    # Return result
    return {
        "status": "success",
        "trade": sized_trade,
        "news_sentiment": news_sentiment,
        "orderbook_imbalance": ob_imbalance
    }

# Dashboard HTML
@app.get("/", response_class=HTMLResponse)
async def dashboard():
    return """
    <!DOCTYPE html>
    <html>
    <head>
        <title>Crypto Trading Bot - Demo</title>
        <style>
            body { font-family: Arial; max-width: 800px; margin: 50px auto; padding: 20px; background: #1a1a2e; color: #eee; }
            h1 { color: #0f3; }
            button { background: #0f3; color: #000; border: none; padding: 15px 30px; font-size: 18px; cursor: pointer; border-radius: 5px; }
            button:hover { background: #0c2; }
            #result { margin-top: 20px; padding: 20px; background: #16213e; border-radius: 5px; }
            .trade { background: #0f3; color: #000; padding: 10px; margin: 10px 0; border-radius: 5px; }
            .signal { color: #0f3; font-weight: bold; }
        </style>
    </head>
    <body>
        <h1>üöÄ Crypto Trading Bot - Demo Mode</h1>
        <p>Click the button to run a trading cycle with mock data</p>
        <button onclick="runCycle()">Run One Cycle (BTC)</button>
        <div id="result"></div>
        
        <script>
            async function runCycle() {
                document.getElementById('result').innerHTML = '<p>Running cycle...</p>';
                try {
                    const response = await fetch('/run_cycle', {
                        method: 'POST',
                        headers: {'Content-Type': 'application/json'},
                        body: JSON.stringify({coin: 'BTC'})
                    });
                    const data = await response.json();
                    
                    if (data.status === 'success') {
                        const trade = data.trade;
                        document.getElementById('result').innerHTML = `
                            <h2>‚úÖ Trade Signal Generated!</h2>
                            <div class="trade">
                                <p><strong>Coin:</strong> ${trade.coin}</p>
                                <p><strong>Direction:</strong> <span class="signal">${trade.direction.toUpperCase()}</span></p>
                                <p><strong>Leverage:</strong> ${trade.leverage}x</p>
                                <p><strong>Entry Range:</strong> $${trade.entry_range.low.toFixed(2)} - $${trade.entry_range.high.toFixed(2)}</p>
                                <p><strong>Stop Loss:</strong> $${trade.stop_loss.toFixed(2)}</p>
                                <p><strong>Take Profit:</strong> $${trade.take_profit.toFixed(2)}</p>
                                <p><strong>Position Size:</strong> ${trade.position_size} BTC</p>
                            </div>
                            <p><strong>News Sentiment:</strong> ${data.news_sentiment}</p>
                            <p><strong>Order Book:</strong> ${data.orderbook_imbalance}</p>
                        `;
                    } else {
                        document.getElementById('result').innerHTML = `<p>No trade signal: ${data.reason}</p>`;
                    }
                } catch (error) {
                    document.getElementById('result').innerHTML = `<p style="color:red">Error: ${error}</p>`;
                }
            }
        </script>
    </body>
    </html>
    """

if __name__ == "__main__":
    print("=" * 50)
    print("  Crypto Trading Bot - All-in-One Demo")
    print("=" * 50)
    print()
    print("Starting server...")
    print("Dashboard: http://localhost:8080")
    print()
    print("Press Ctrl+C to stop")
    print()
    uvicorn.run(app, host="0.0.0.0", port=8080)
‚ *cascade08‚Á*cascade08ÁË *cascade08ËÍ*cascade08Í *cascade08Ò*cascade08ÒÚ *cascade08Úˆ*cascade08ˆ˜ *cascade08˜¸*cascade08¸à *cascade08àé*cascade08éè *cascade08èê*cascade08êî *cascade08îï*cascade08ïó *cascade08óù*cascade08ùû *cascade08ûü*cascade08ü¢ *cascade08¢¶*cascade08¶ß *cascade08ß®*cascade08®© *cascade08©´*cascade08´≠ *cascade08≠Æ*cascade08Æ∞ *cascade08∞¥*cascade08¥µ *cascade08µ∏*cascade08∏º *cascade08ºΩ*cascade08Ωæ *cascade08æø*cascade08ø¿ *cascade08¿√*cascade08√ƒ *cascade08ƒ»*cascade08»… *cascade08…À*cascade08ÀÃ *cascade08ÃÕ*cascade08ÕŒ *cascade08Œ◊*cascade08◊ÿ *cascade08ÿ⁄*cascade08⁄› *cascade08›Á*cascade08ÁË *cascade08ËÓ*cascade08ÓÙ *cascade08Ùˆ*cascade08ˆ˜ *cascade08˜¯*cascade08¯˘ *cascade08˘˚*cascade08˚Å *cascade08ÅÇ*cascade08ÇÑ *cascade08ÑÜ*cascade08Üá *cascade08áâ*cascade08âä *cascade08äã*cascade08ãç *cascade08çê*cascade08êë *cascade08ëí*cascade08íï *cascade08ïñ*cascade08ñó *cascade08óò*cascade08òö *cascade08öõ*cascade08õû *cascade08ûü*cascade08ü° *cascade08°¢*cascade08¢£ *cascade08£§*cascade08§¶ *cascade08¶©*cascade08©≥ *cascade08≥µ*cascade08µ∑ *cascade08∑∏*cascade08∏π *cascade08πø*cascade08ø∆ *cascade08∆»*cascade08»… *cascade08…Ã*cascade08ÃÕ *cascade08Õœ*cascade08œ’ *cascade08’◊*cascade08◊Ÿ *cascade08Ÿ‹*cascade08‹‡ *cascade08‡„*cascade08„Â *cascade08ÂÎ*cascade08ÎÏ *cascade08ÏÇ*cascade08Çê *cascade08êñ*cascade08ñò *cascade08òù*cascade08ùü *cascade08üß*cascade08ß® *cascade08®©*cascade08©¨ *cascade08¨∞*cascade08∞∂ *cascade08∂∏*cascade08∏ª *cascade08ªø*cascade08ø¿ *cascade08¿¬*cascade08¬≈ *cascade08≈∆*cascade08∆» *cascade08»œ*cascade08œ– *cascade08–—*cascade08—” *cascade08”‘*cascade08‘’ *cascade08’⁄*cascade08⁄€ *cascade08€·*cascade08·‚ *cascade08‚‰*cascade08‰Â *cascade08ÂÁ*cascade08ÁÛ *cascade08ÛÙ*cascade08Ù˛ *cascade08˛ï*cascade08ïû *cascade08û†*cascade08†§ *cascade08§©*cascade08©´ *cascade08´Ω*cascade08Ωæ *cascade08æø*cascade08ø¿ *cascade08¿–*cascade08–— *cascade08—‘*cascade08‘’ *cascade08’⁄*cascade08⁄„ *cascade08„‰*cascade08‰Â *cascade08ÂÁ*cascade08ÁË *cascade08ËÍ*cascade08ÍÏ *cascade08ÏÌ*cascade08ÌÓ *cascade08Ó˚*cascade08˚Å *cascade08Åë*cascade08ë¿ *cascade08¿√*cascade08√ƒ *cascade08ƒ≈*cascade08≈∆ *cascade08∆«*cascade08«» *cascade08» *cascade08 Œ *cascade08Œ’*cascade08’◊ *cascade08◊ﬂ*cascade08ﬂ‡ *cascade08‡˜*cascade08˜˚ *cascade08˚˝*cascade08˝˛ *cascade08˛Å *cascade08Å Ç  *cascade08Ç É *cascade08É Ñ  *cascade08Ñ Ö *cascade08Ö Ü  *cascade08Ü ê *cascade08ê ë  *cascade08ë ï *cascade08ï ò  *cascade08ò ú *cascade08ú ù  *cascade08ù ¶ *cascade08¶ ®  *cascade08® ´ *cascade08´ ¨  *cascade08¨ ≠ *cascade08≠ Æ  *cascade08Æ Ø *cascade08Ø ∞  *cascade08∞ ± *cascade08± ¥  *cascade08¥ ∂ *cascade08∂ π  *cascade08π   *cascade08  Õ  *cascade08Õ Œ *cascade08Œ œ  *cascade08œ Ë *cascade08Ë È  *cascade08È Ì *cascade08Ì Ò  *cascade08Ò Ú *cascade08Ú Û  *cascade08Û Ù *cascade08Ù ˜  *cascade08˜ ä!*cascade08ä!ã! *cascade08ã!å!*cascade08å!é! *cascade08é!è!*cascade08è!ë! *cascade08ë!í!*cascade08í!î! *cascade08î!õ!*cascade08õ!ù! *cascade08ù!£!*cascade08£!§! *cascade08§!•!*cascade08•!´! *cascade08´!∞!*cascade08∞!±! *cascade08±!º!*cascade08º!Ω! *cascade08Ω!æ!*cascade08æ!¿! *cascade08¿!∆!*cascade08∆!»! *cascade08»!…!*cascade08…! ! *cascade08 !Œ!*cascade08Œ!œ! *cascade08œ!”!*cascade08”!’! *cascade08’!÷!*cascade08÷!◊! *cascade08◊!ﬁ!*cascade08ﬁ!ﬂ! *cascade08ﬂ!Á!*cascade08Á!È! *cascade08È!Ï!*cascade08Ï!Ó! *cascade08Ó!Ù!*cascade08Ù!ı! *cascade08ı!¸!*cascade08¸!Ü" *cascade08Ü"î"*cascade08î"ñ" *cascade08ñ"û"*cascade08û"°" *cascade08°"¢"*cascade08¢"£" *cascade08£"ß"*cascade08ß"®" *cascade08®"™"*cascade08™"´" *cascade08´"≠"*cascade08≠"Ø" *cascade08Ø"∞"*cascade08∞"±" *cascade08±"¥"*cascade08¥"µ" *cascade08µ"∂"*cascade08∂"∏" *cascade08∏"æ"*cascade08æ"¿" *cascade08¿"¬"*cascade08¬"√" *cascade08√"ƒ"*cascade08ƒ"≈" *cascade08≈"∆"*cascade08∆"…" *cascade08…" "*cascade08 "À" *cascade08À"Œ"*cascade08Œ"œ" *cascade08œ"—"*cascade08—"“" *cascade08“"÷"*cascade08÷"◊" *cascade08◊"Ÿ"*cascade08Ÿ"⁄" *cascade08⁄"ﬁ"*cascade08ﬁ"‚" *cascade08‚"„"*cascade08„"Â" *cascade08Â"Ê"*cascade08Ê"Á" *cascade08Á"Î"*cascade08Î"Ô" *cascade08Ô"Û"*cascade08Û"Ù" *cascade08Ù"˚"*cascade08˚"Ç# *cascade08Ç#ó#*cascade08ó#Å@ *cascade08Å@Ç@*cascade08Ç@@ *cascade08@Ò@*cascade08Ò@ı@ *cascade0820file:///d:/project/crypto-bot/demo-all-in-one.py