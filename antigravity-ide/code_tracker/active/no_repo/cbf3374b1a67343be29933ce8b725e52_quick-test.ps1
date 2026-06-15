ç# Ultra-simple test - just install and run
cd d:\project\crypto-bot
pip install fastapi uvicorn httpx python-dotenv pydantic sqlalchemy aiosqlite
$env:PYTHONPATH = "d:\project\crypto-bot"
python -m uvicorn orchestrator.main:app --host 0.0.0.0 --port 8000 --reload
ç*cascade082,file:///d:/project/crypto-bot/quick-test.ps1