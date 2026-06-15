©"""
Simplified Order Book Agent - Mock version without LLM
Returns simulated order book analysis
"""
from fastapi import FastAPI, Request, HTTPException
import random

app = FastAPI(title="Order Book Agent (Mock)")

@app.post("/process")
async def process(req: Request):
    payload = await req.json()
    coin = payload.get("coin", "BTC")
    
    # Simulate order book analysis
    imbalances = ["bullish", "bearish", "neutral"]
    imbalance = random.choice(imbalances)
    
    analysis = {
        "imbalance": imbalance,
        "bid_volume": random.uniform(1000, 5000),
        "ask_volume": random.uniform(1000, 5000),
        "spread": random.uniform(0.01, 0.1),
        "summary": f"Order book shows {imbalance} pressure"
    }
    
    return {
        "observation_id": random.randint(1, 1000),
        "analysis": analysis
    }

@app.get("/health")
async def health():
    return {"status": "healthy", "mode": "mock"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8002)
©*cascade082Afile:///d:/project/crypto-bot/agents/orderbook_agent/main_mock.py