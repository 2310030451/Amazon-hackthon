�# agents/news_agent/main.py
import json, os, feedparser, asyncio
from fastapi import FastAPI, Request, HTTPException
from newspaper import Article
from transformers import pipeline, AutoModelForCausalLM, AutoTokenizer
import sys
sys.path.append('/app')
from utils import logger, load_prompt
from memory.schema import Observation, get_engine
from memory.faiss_index import VectorStore
from sqlalchemy.orm import Session

# ---------- 1⃣ Load the local LLM (any 8-B-ish model will do) ----------
MODEL_NAME = os.getenv("LLM_MODEL", "meta-llama/Meta-Llama-3-8B-Instruct")
tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME, use_fast=True)
model = AutoModelForCausalLM.from_pretrained(
    MODEL_NAME,
    device_map="auto",
    torch_dtype="auto"
)
llm = pipeline("text-generation", model=model, tokenizer=tokenizer)

# ---------- 2⃣ FastAPI ----------
app = FastAPI(title="News Sentiment Agent")
prompt_template = load_prompt("agents/news_agent/prompts/news.txt")
engine = get_engine()
vector_store = VectorStore(dim=384)

# ---------- 3⃣ Helper – fetch RSS → extract article URLs ----------
def rss_url_for_coin(coin: str) -> str:
    # Google News RSS (public, no key)
    q = f"{coin}+cryptocurrency"
    return f"https://news.google.com/rss/search?q={q}&hl=en-US&gl=US&ceid=US:en"

async def fetch_top_articles(coin: str, limit=3):
    feed = feedparser.parse(rss_url_for_coin(coin))
    articles = []
    for entry in feed.entries[:limit]:
        url = entry.link
        try:
            article = Article(url)
            article.download()
            article.parse()
            articles.append({"title": entry.title, "url": url, "text": article.text})
        except Exception as e:
            logger.warning(f"Failed to download {url}: {e}")
    return articles

# ---------- 4⃣ Endpoint ----------
@app.post("/process")
async def process(req: Request):
    payload = await req.json()
    coin = payload.get("coin")
    if not coin:
        raise HTTPException(status_code=400, detail="Missing 'coin'")
    articles = await fetch_top_articles(coin)
    if not articles:
        raise HTTPException(status_code=404, detail="No articles found")

    # For simplicity we concatenate the texts (max ~3000 words)
    merged_text = "\n".join([a["text"] for a in articles])[:4000]

    filled_prompt = prompt_template.replace("{{ARTICLE}}", merged_text)
    raw = llm(
        filled_prompt,
        max_new_tokens=512,
        temperature=0.2,
        do_sample=False
    )[0]["generated_text"]

    # Extract JSON block
    try:
        start = raw.find("{")
        end = raw.rfind("}") + 1
        analysis = json.loads(raw[start:end])
    except Exception as exc:
        logger.error(f"JSON parse error: {exc}")
        analysis = {"error": "LLM output could not be parsed"}

    # Persist to memory + FAISS
    with Session(engine) as sess:
        obs = Observation(source="news", payload={"coin": coin, **analysis})
        sess.add(obs)
        sess.commit()
        obs_id = obs.id
    vector_store.add(merged_text, obs_id)
    vector_store.save()

    return {"observation_id": obs_id, "analysis": analysis}
�*cascade0827file:///d:/project/crypto-bot/agents/news_agent/main.py