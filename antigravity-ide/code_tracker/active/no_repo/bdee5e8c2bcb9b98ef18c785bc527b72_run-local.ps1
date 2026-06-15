Š# Simple launcher for running without Docker
# Runs only the orchestrator and UI

$env:PYTHONPATH = "d:\project\crypto-bot"

Write-Host "Starting Crypto Bot (No Docker Mode)" -ForegroundColor Cyan
Write-Host ""
Write-Host "Note: Agent services won't work without Docker" -ForegroundColor Yellow
Write-Host "This runs the UI only for testing" -ForegroundColor Yellow
Write-Host ""
Write-Host "Dashboard will be at: http://localhost:8000" -ForegroundColor Green
Write-Host ""
Write-Host "Press Ctrl+C to stop" -ForegroundColor Gray
Write-Host ""

# Check if dependencies are installed
try {
    python -c "import fastapi" 2>$null
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Dependencies not installed. Installing..." -ForegroundColor Red
        pip install -r requirements.txt
    }
} catch {
    Write-Host "Dependencies not installed. Installing..." -ForegroundColor Red
    pip install -r requirements.txt
}

# Start orchestrator
uvicorn orchestrator.main:app --host 0.0.0.0 --port 8000 --reload
º *cascade08ºº*cascade08ºÆ *cascade08ÆÆ*cascade08ÆŠ *cascade082+file:///d:/project/crypto-bot/run-local.ps1