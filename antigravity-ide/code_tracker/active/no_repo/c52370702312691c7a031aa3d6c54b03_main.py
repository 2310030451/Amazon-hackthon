š(# orchestrator/main.py
import json, httpx, asyncio
from typing import Optional
from fastapi import FastAPI, Request
from fastapi.staticfiles import StaticFiles
from fastapi.responses import RedirectResponse
import sys
sys.path.append('/app')
from utils import logger
from memory.schema import Observation, get_engine
from sqlalchemy.orm import Session

app = FastAPI(title="Orchestrator")
engine = get_engine()

# Service URLs (Docker internal DNS)
NEWS_SERVICE = "http://news-agent:8001"
ORDERBOOK_SERVICE = "http://orderbook-agent:8002"
ONCHAIN_SERVICE = "http://onchain-agent:8003"
RISK_SERVICE = "http://risk-agent:8004"
EXECUTION_SERVICE = "http://execution:8010"

async def call_service(url: str, payload: dict, timeout: float = 30.0):
    """Helper to call a microservice"""
    try:
        async with httpx.AsyncClient() as client:
            resp = await client.post(url, json=payload, timeout=timeout)
            resp.raise_for_status()
            return resp.json()
    except Exception as e:
        logger.error(f"Failed to call {url}: {e}")
        return {"error": str(e)}

def vote_signal(news_analysis: dict, ob_analysis: dict, onchain_analysis: dict) -> Optional[dict]:
    """Simple rule-based voting logic to generate a trade signal"""
    # Extract signals
    news_sentiment = news_analysis.get("sentiment", "neutral")
    news_score = news_analysis.get("score", 0.0)
    ob_imbalance = ob_analysis.get("imbalance", "neutral")
    
    # Simple voting rules
    direction = None
    confidence = 0.0
    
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
        direction = "neutral"
        confidence = 0.0
    
    if direction == "neutral" or confidence < 0.4:
        return None  # No trade
    
    # Generate basic signal (risk agent will refine)
    signal = {
        "coin": "BTC",
        "direction": direction,
        "confidence": confidence,
        "news_sentiment": news_sentiment,
        "orderbook_imbalance": ob_imbalance
    }
    
    return signal

@app.get("/api/health")
async def health():
    """Health check endpoint"""
    return {"status": "healthy"}

@app.post("/run_cycle")
async def run_cycle(req: Request):
    """Run one complete trading cycle"""
    payload = await req.json()
    coin = payload.get("coin", "BTC")
    
    logger.info(f"Starting trading cycle for {coin}")
    
    # Step 1: Gather data from all agents
    news_result = await call_service(f"{NEWS_SERVICE}/process", {"coin": coin})
    ob_result = await call_service(f"{ORDERBOOK_SERVICE}/process", {"coin": coin})
    onchain_result = await call_service(f"{ONCHAIN_SERVICE}/process", {"coin": coin})
    
    news_analysis = news_result.get("analysis", {})
    ob_analysis = ob_result.get("analysis", {})
    onchain_analysis = onchain_result.get("analysis", {})
    
    # Step 2: Vote on signal
    signal = vote_signal(news_analysis, ob_analysis, onchain_analysis)
    
    if not signal:
        logger.info("No trade signal generated")
        return {"status": "no_signal", "reason": "Insufficient confidence or neutral signals"}
    
    # Persist signal
    with Session(engine) as sess:
        obs = Observation(source="signal", payload=signal)
        sess.add(obs)
        sess.commit()
        signal_id = obs.id
    
    # Step 3: Size the position with risk agent
    risk_result = await call_service(f"{RISK_SERVICE}/size", {"signal": signal})
    sized_trade = risk_result.get("sized_trade")
    
    if not sized_trade:
        logger.error("Risk agent failed to size trade")
        return {"status": "error", "reason": "Risk sizing failed"}
    
    # Step 4: Execute the trade (paper)
    exec_result = await call_service(f"{EXECUTION_SERVICE}/execute", sized_trade)
    
    logger.info(f"Trade cycle completed: {exec_result}")
    
    return {
        "status": "success",
        "signal_id": signal_id,
        "execution_id": exec_result.get("observation_id"),
        "trade": sized_trade
    }

@app.get("/observations")
def list_obs(source: str, limit: int = 50):
    """List observations by source (used by UI)"""
    with Session(engine) as sess:
        rows = (
            sess.query(Observation)
            .filter(Observation.source == source)
            .order_by(Observation.timestamp.desc())
            .limit(limit)
            .all()
        )
        return [{"id": r.id, "payload": r.payload, "timestamp": r.timestamp.isoformat()} for r in rows]

# Mount static UI files LAST to avoid catching API routes
app.mount("/", StaticFiles(directory="/app/ui", html=True), name="ui")
: *cascade08:W*cascade08W¥ *cascade08¥Õ*cascade08Õ¹	 *cascade08¹	Â	*cascade08Â	Æ	 *cascade08Æ	Ç	*cascade08Ç	Ö *cascade08ÖÉ*cascade08É¬' *cascade08¬'Î'*cascade08Î'š( *cascade0822file:///d:/project/crypto-bot/orchestrator/main.py