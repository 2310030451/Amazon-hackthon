Ó"# failure_analysis/main.py
import json, os, logging, datetime
from fastapi import FastAPI, Request, HTTPException
from transformers import pipeline, AutoModelForCausalLM, AutoTokenizer
import sys
sys.path.append('/app')
from utils import logger, load_prompt
from memory.schema import Observation, get_engine
from memory.faiss_index import VectorStore
from sqlalchemy.orm import Session

app = FastAPI(title="Failure Analysis Service")
engine = get_engine()
vector_store = VectorStore(dim=384)

# Load the same LLM (or a smaller one)
MODEL_NAME = os.getenv("LLM_MODEL", "meta-llama/Meta-Llama-3-8B-Instruct")
tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME, use_fast=True)
model = AutoModelForCausalLM.from_pretrained(
    MODEL_NAME,
    device_map="auto",
    torch_dtype="auto"
)
llm = pipeline("text-generation", model=model, tokenizer=tokenizer)
prompt_template = load_prompt("failure_analysis/prompts/postmortem.txt")

def gather_context(exec_obs: Observation) -> dict:
    """Gather context from related observations for failure analysis"""
    trade = exec_obs.payload
    ts = exec_obs.timestamp
    
    with Session(engine) as sess:
        news = (
            sess.query(Observation)
            .filter(Observation.source == "news")
            .filter(Observation.timestamp <= ts)
            .order_by(Observation.timestamp.desc())
            .first()
        )
        ob = (
            sess.query(Observation)
            .filter(Observation.source == "orderbook")
            .filter(Observation.timestamp <= ts)
            .order_by(Observation.timestamp.desc())
            .first()
        )
    
    # ATR proxy using entry range width
    atr_est = (trade["entry_range"]["high"] - trade["entry_range"]["low"]) / 2.0
    
    ctx = {
        "coin": trade["coin"],
        "direction": trade["direction"],
        "leverage": trade["leverage"],
        "entry_low": trade["entry_range"]["low"],
        "entry_high": trade["entry_range"]["high"],
        "stop_loss": trade["stop_loss"],
        "take_profit": trade["take_profit"],
        "outcome": trade.get("outcome", "unknown"),
        "reason": trade.get("reason", trade.get("outcome", "unknown")),
        "news_sentiment": news.payload.get("sentiment", "unknown") if news else "unknown",
        "news_summary": news.payload.get("summary", "") if news else "",
        "imbalance": ob.payload.get("imbalance", "unknown") if ob else "unknown",
        "atr": atr_est,
    }
    return ctx

@app.post("/analyse")
async def analyse(req: Request):
    payload = await req.json()
    exec_id = payload.get("execution_id")
    if not exec_id:
        raise HTTPException(status_code=400, detail="Missing execution_id")
    
    with Session(engine) as sess:
        exec_obs = sess.get(Observation, exec_id)
        if not exec_obs:
            raise HTTPException(status_code=404, detail="Execution observation not found")
    
    context = gather_context(exec_obs)
    
    # Fill prompt template
    filled_prompt = prompt_template
    for k, v in context.items():
        placeholder = f"{{{{{k}}}}}"
        filled_prompt = filled_prompt.replace(placeholder, str(v))
    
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
        analysis = json.loads(raw[start:end])
    except Exception as exc:
        logger.error(f"Post-mortem parse error: {exc}")
        analysis = {"error": "LLM output could not be parsed"}
    
    # Persist the analysis
    with Session(engine) as sess:
        obs = Observation(source="failure_analysis", 
                         payload={"execution_id": exec_id, "analysis": analysis})
        sess.add(obs)
        sess.commit()
        obs_id = obs.id
    
    # Store corrected parameters for learning
    if "new_params" in analysis:
        with Session(engine) as sess:
            corr = Observation(source="corrected_signal",
                             payload={"original_execution_id": exec_id,
                                    "new_params": analysis["new_params"]})
            sess.add(corr)
            sess.commit()
    
    return {"failure_analysis_id": obs_id, "analysis": analysis}
Ó"*cascade0826file:///d:/project/crypto-bot/failure_analysis/main.py