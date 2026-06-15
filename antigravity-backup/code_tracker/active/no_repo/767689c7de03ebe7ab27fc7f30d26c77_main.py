‘# agents/risk_agent/main.py
import json, os
from fastapi import FastAPI, Request, HTTPException
from transformers import pipeline, AutoModelForCausalLM, AutoTokenizer
import sys
sys.path.append('/app')
from utils import logger, load_prompt
from memory.schema import Observation, get_engine
from sqlalchemy.orm import Session

# ---------- 1âƒ£ Load LLM ----------
MODEL_NAME = os.getenv("LLM_MODEL", "meta-llama/Meta-Llama-3-8B-Instruct")
tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME, use_fast=True)
model = AutoModelForCausalLM.from_pretrained(
    MODEL_NAME,
    device_map="auto",
    torch_dtype="auto"
)
llm = pipeline("text-generation", model=model, tokenizer=tokenizer)

# ---------- 2âƒ£ FastAPI ----------
app = FastAPI(title="Risk & Sizing Agent")
prompt_template = load_prompt("agents/risk_agent/prompts/risk.txt")
engine = get_engine()

# Configuration
ACCOUNT_BALANCE = float(os.getenv("ACCOUNT_BALANCE", "10000"))  # USDT
MAX_RISK_PCT = float(os.getenv("MAX_RISK_PCT", "2.0"))  # 2% per trade
MAX_LEVERAGE = int(os.getenv("MAX_LEVERAGE", "5"))

# ---------- 3âƒ£ Endpoint ----------
@app.post("/size")
async def size_position(req: Request):
    payload = await req.json()
    signal = payload.get("signal")
    if not signal:
        raise HTTPException(status_code=400, detail="Missing 'signal'")
    
    filled_prompt = (prompt_template
                     .replace("{{SIGNAL}}", json.dumps(signal))
                     .replace("{{BALANCE}}", str(ACCOUNT_BALANCE))
                     .replace("{{MAX_RISK_PCT}}", str(MAX_RISK_PCT)))
    
    raw = llm(
        filled_prompt,
        max_new_tokens=512,
        temperature=0.0,
        do_sample=False
    )[0]["generated_text"]
    
    # Extract JSON
    try:
        start = raw.find("{")
        end = raw.rfind("}") + 1
        sized = json.loads(raw[start:end])
    except Exception as exc:
        logger.error(f"JSON parse error: {exc}")
        raise HTTPException(status_code=500, detail="Failed to parse LLM output")
    
    # Apply hard caps
    if sized.get("leverage", 1) > MAX_LEVERAGE:
        sized["leverage"] = MAX_LEVERAGE
    
    # Persist to memory
    with Session(engine) as sess:
        obs = Observation(source="risk", payload=sized)
        sess.add(obs)
        sess.commit()
        obs_id = obs.id
    
    return {"observation_id": obs_id, "sized_trade": sized}
‘*cascade0827file:///d:/project/crypto-bot/agents/risk_agent/main.py