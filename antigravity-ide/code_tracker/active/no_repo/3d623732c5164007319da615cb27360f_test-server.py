è"""Ultra simple test server"""
from fastapi import FastAPI
import uvicorn

app = FastAPI()

@app.get("/")
def home():
    return {"message": "Hello! Server is working!"}

@app.get("/test")
def test():
    return {"status": "ok", "test": "passed"}

if __name__ == "__main__":
    print("Starting test server on http://localhost:8000")
    uvicorn.run(app, host="0.0.0.0", port=8000)
è*cascade082,file:///d:/project/crypto-bot/test-server.py