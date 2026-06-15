³"""
Simplified News Agent - Mock version without LLM
Returns simulated sentiment analysis
"""
from fastapi import FastAPI, Request, HTTPException
import random
import datetime

app = FastAPI(title="News Sentiment Agent (Mock)")

@app.post("/process")
async def process(req: Request):
    payload = await req.json()
    coin = payload.get("coin", "BTC")
    
    # Simulate news analysis
    sentiments = ["positive", "negative", "neutral"]
    sentiment = random.choice(sentiments)
    
    analysis = {
        "summary": f"Recent {coin} news shows {sentiment} market sentiment.",
        "sentiment": sentiment,
        "events": [f"{coin} trading volume increased", "Market showing volatility"],
        "score": random.uniform(-1.0, 1.0)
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
    uvicorn.run(app, host="0.0.0.0", port=8001)
³*cascade082<file:///d:/project/crypto-bot/agents/news_agent/main_mock.py