 	"""
Simplified Risk Agent - Mock version without LLM
Returns basic position sizing
"""
from fastapi import FastAPI, Request
import random

app = FastAPI(title="Risk Agent (Mock)")

@app.post("/size")
async def size_position(req: Request):
    payload = await req.json()
    signal = payload.get("signal", {})
    
    coin = signal.get("coin", "BTC")
    direction = signal.get("direction", "long")
    
    # Simple position sizing
    entry_price = 50000 + random.uniform(-1000, 1000)
    
    sized_trade = {
        "coin": coin,
        "direction": direction,
        "leverage": 3,
        "entry_range": {
            "low": entry_price - 100,
            "high": entry_price + 100
        },
        "stop_loss": entry_price - 500 if direction == "long" else entry_price + 500,
        "take_profit": entry_price + 1000 if direction == "long" else entry_price - 1000,
        "position_size": 0.1
    }
    
    return {"sized_trade": sized_trade}

@app.get("/health")
async def health():
    return {"status": "healthy", "mode": "mock"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8004)
 	*cascade082<file:///d:/project/crypto-bot/agents/risk_agent/main_mock.py