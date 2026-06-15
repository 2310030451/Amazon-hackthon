�# agents/orderbook_agent/main.py
import json, os, httpx, asyncio
from fastapi import FastAPI, Request, HTTPException
from transformers import pipeline, AutoModelForCausalLM, AutoTokenizer
import sys
sys.path.append('/app')
from utils import logger, load_prompt
from memory.schema import Observation, get_engine
from memory.faiss_index import VectorStore
from sqlalchemy.orm import Session

# ---------- 1⃣ Load LLM ----------
MODEL_NAME = os.getenv("LLM_MODEL", "meta-llama/Meta-Llama-3-8B-Instruct")
tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME, use_fast=True)
model = AutoModelForCausalLM.from_pretrained(
    MODEL_NAME,
    device_map="auto",
    torch_dtype="auto"
)
llm = pipeline("text-generation", model=model, tokenizer=tokenizer)

# ---------- 2⃣ FastAPI ----------
app = FastAPI(title="Order Book Agent")
prompt_template = load_prompt("agents/orderbook_agent/prompts/orderbook.txt")
engine = get_engine()
vector_store = VectorStore(dim=384)

# ---------- 3⃣ Fetch order book from Binance public API ----------
async def fetch_orderbook(symbol: str = "BTCUSDT", limit: int = 20):
    """Fetch order book depth from Binance public API"""
    url = f"https://api.binance.com/api/v3/depth?symbol={symbol}&limit={limit}"
    async with httpx.AsyncClient() as client:
        resp = await client.get(url)
        resp.raise_for_status()
        return resp.json()

# ---------- 4⃣ Endpoint ----------
@app.post("/process")
async def process(req: Request):
    payload = await req.json()
    coin = payload.get("coin", "BTC")
    symbol = f"{coin}USDT"
    
    try:
        ob_data = await fetch_orderbook(symbol)
    except Exception as e:
        logger.error(f"Failed to fetch orderbook for {symbol}: {e}")
        raise HTTPException(status_code=500, detail=f"Orderbook fetch failed: {e}")
    
    # Format bids and asks for the LLM
    bids = ob_data.get("bids", [])[:10]
    asks = ob_data.get("asks", [])[:10]
    
    bids_str = "\n".join([f"Price: {b[0]}, Volume: {b[1]}" for b in bids])
    asks_str = "\n".join([f"Price: {a[0]}, Volume: {a[1]}" for a in asks])
    
    filled_prompt = prompt_template.replace("{{BIDS}}", bids_str).replace("{{ASKS}}", asks_str)
    
    raw = llm(
        filled_prompt,
        max_new_tokens=512,
        temperature=0.2,
        do_sample=False
    )[0]["generated_text"]
    
    # Extract JSON
    try:
        start = raw.find("{")
        end = raw.rfind("}") + 1
        analysis = json.loads(raw[start:end])
    except Exception as exc:
        logger.error(f"JSON parse error: {exc}")
        analysis = {"error": "LLM output could not be parsed"}
    
    # Persist to memory
    with Session(engine) as sess:
        obs = Observation(source="orderbook", payload={"coin": coin, "symbol": symbol, **analysis})
        sess.add(obs)
        sess.commit()
        obs_id = obs.id
    
    # Add to vector store
    vector_store.add(json.dumps(analysis), obs_id)
    vector_store.save()
    
    return {"observation_id": obs_id, "analysis": analysis}
�*cascade082<file:///d:/project/crypto-bot/agents/orderbook_agent/main.py