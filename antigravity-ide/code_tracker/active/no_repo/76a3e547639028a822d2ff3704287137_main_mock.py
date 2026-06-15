Ý"""
Simplified Execution Service - Mock version
Simulates paper trading
"""
from fastapi import FastAPI, Request
import random
import datetime

app = FastAPI(title="Execution Service (Mock)")

@app.post("/execute")
async def execute_trade(req: Request):
    trade = await req.json()
    
    # Simulate execution
    result = {
        "observation_id": random.randint(1, 1000),
        "status": "executed",
        "trade": trade,
        "executed_at": datetime.datetime.utcnow().isoformat(),
        "entry_price": trade["entry_range"]["low"] + random.uniform(0, trade["entry_range"]["high"] - trade["entry_range"]["low"]),
        "message": f"Paper trade executed: {trade['direction']} {trade['coin']} at {trade['leverage']}x leverage"
    }
    
    return result

@app.get("/health")
async def health():
    return {"status": "healthy", "mode": "mock"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8010)
Ý*cascade0824file:///d:/project/crypto-bot/execution/main_mock.py