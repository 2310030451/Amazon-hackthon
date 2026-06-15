‚"""
Simplified On-Chain Agent - Mock version
"""
from fastapi import FastAPI, Request

app = FastAPI(title="On-Chain Agent (Mock)")

@app.post("/process")
async def process(req: Request):
    return {
        "observation_id": 1,
        "analysis": {"status": "neutral", "note": "Mock on-chain data"}
    }

@app.get("/health")
async def health():
    return {"status": "healthy", "mode": "mock"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8003)
‚*cascade082?file:///d:/project/crypto-bot/agents/onchain_agent/main_mock.py