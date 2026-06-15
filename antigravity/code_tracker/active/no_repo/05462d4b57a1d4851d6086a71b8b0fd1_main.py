2# execution/main.py
import json, os, asyncio, httpx
from datetime import datetime, timedelta
from fastapi import FastAPI, Request, HTTPException
import sys
sys.path.append('/app')
from utils import logger
from memory.schema import Observation, get_engine
from sqlalchemy.orm import Session

app = FastAPI(title="Paper Execution Service")
engine = get_engine()

# In-memory tracking of open positions
open_positions = {}

# ---------- Helper: Get current price ----------
async def get_current_price(symbol: str) -> float:
    """Fetch current price from Binance ticker"""
    url = f"https://api.binance.com/api/v3/ticker/price?symbol={symbol}"
    async with httpx.AsyncClient() as client:
        resp = await client.get(url)
        resp.raise_for_status()
        data = resp.json()
        return float(data["price"])

# ---------- Monitor loop ----------
async def monitor_loop():
    """Background task that monitors open positions and simulates fills/closes"""
    while True:
        await asyncio.sleep(5)  # Check every 5 seconds
        
        for obs_id, pos in list(open_positions.items()):
            symbol = f"{pos['coin']}USDT"
            
            try:
                current_price = await get_current_price(symbol)
            except Exception as e:
                logger.error(f"Failed to fetch price for {symbol}: {e}")
                continue
            
            # If not entered yet, check if price is in entry range
            if not pos["entered"]:
                entry_low = pos["entry_range"]["low"]
                entry_high = pos["entry_range"]["high"]
                
                if entry_low <= current_price <= entry_high:
                    pos["entered"] = True
                    pos["entry_price"] = current_price
                    pos["entry_timestamp"] = datetime.utcnow()
                    logger.info(f"Position {obs_id} entered at {current_price}")
                else:
                    # Check timeout (15 minutes)
                    with Session(engine) as sess:
                        orig_obs = sess.get(Observation, obs_id)
                        if orig_obs and (datetime.utcnow() - orig_obs.timestamp) > timedelta(minutes=15):
                            pos["outcome"] = "timeout"
                            pos["reason"] = "Never entered entry range"
                            logger.warning(f"Position {obs_id} timed out")
                            # Update in DB
                            orig_obs.payload = pos
                            sess.commit()
                            del open_positions[obs_id]
                continue
            
            # Check SL/TP
            direction = pos["direction"]
            entry_price = pos["entry_price"]
            stop_loss = pos["stop_loss"]
            take_profit = pos["take_profit"]
            leverage = pos["leverage"]
            
            hit_sl = False
            hit_tp = False
            
            if direction == "long":
                if current_price <= stop_loss:
                    hit_sl = True
                elif current_price >= take_profit:
                    hit_tp = True
            else:  # short
                if current_price >= stop_loss:
                    hit_sl = True
                elif current_price <= take_profit:
                    hit_tp = True
            
            if hit_sl or hit_tp:
                exit_price = current_price
                outcome = "sl" if hit_sl else "tp"
                
                # Calculate P&L
                if direction == "long":
                    pnl_pct = ((exit_price - entry_price) / entry_price) * 100 * leverage
                else:
                    pnl_pct = ((entry_price - exit_price) / entry_price) * 100 * leverage
                
                pos["outcome"] = outcome
                pos["exit_price"] = exit_price
                pos["exit_timestamp"] = datetime.utcnow()
                pos["pnl_pct"] = pnl_pct
                
                logger.info(f"Position {obs_id} closed: {outcome} at {exit_price}, P&L: {pnl_pct:.2f}%")
                
                # Update in DB
                with Session(engine) as sess:
                    orig_obs = sess.get(Observation, obs_id)
                    if orig_obs:
                        orig_obs.payload = pos
                        sess.commit()
                
                # Remove from tracking
                del open_positions[obs_id]
                
                # Trigger failure analysis if SL hit
                if outcome == "sl":
                    asyncio.create_task(trigger_failure_analysis(obs_id))

async def trigger_failure_analysis(exec_id: int):
    """Call failure analysis service for failed trades"""
    try:
        async with httpx.AsyncClient() as client:
            await client.post(
                "http://failure-analysis:8012/analyse",
                json={"execution_id": exec_id},
                timeout=30.0
            )
            logger.info(f"Triggered failure analysis for execution {exec_id}")
    except Exception as e:
        logger.error(f"Failed to trigger failure analysis: {e}")

# ---------- Endpoint: Submit trade ----------
@app.post("/execute")
async def execute(req: Request):
    sized = await req.json()  # must be the dict returned by risk-agent
    required = ("coin", "direction", "leverage", "entry_range", "stop_loss", "take_profit", "quantity")
    missing = [k for k in required if k not in sized]
    if missing:
        raise HTTPException(status_code=400, detail=f"Missing fields: {missing}")
    
    # Persist execution request (source="execution")
    with Session(engine) as sess:
        obs = Observation(source="execution", payload=sized)
        sess.add(obs)
        sess.commit()
        obs_id = obs.id
    
    # Register in the monitor dict (position not yet entered)
    open_positions[obs_id] = {
        **sized,
        "entered": False,
        "entry_price": None,
        "entry_timestamp": None,
        "outcome": None,
    }
    
    return {"observation_id": obs_id, "status": "submitted"}

# ---- Start background monitor on startup ----
@app.on_event("startup")
async def startup():
    asyncio.create_task(monitor_loop())
2*cascade082/file:///d:/project/crypto-bot/execution/main.py