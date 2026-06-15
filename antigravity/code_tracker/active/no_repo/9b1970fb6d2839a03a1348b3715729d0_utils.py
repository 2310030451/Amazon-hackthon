Ô# utils.py
import logging
from pathlib import Path
from dotenv import load_dotenv

load_dotenv()
logging.basicConfig(level=logging.INFO,
                    format="%(asctime)s %(levelname)s %(message)s")
logger = logging.getLogger(__name__)

def load_prompt(path: str) -> str:
    return Path(path).read_text(encoding="utf-8")
Ô*cascade082&file:///d:/project/crypto-bot/utils.py