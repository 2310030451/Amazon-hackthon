�	# Quick Start Script for Windows
# Run this in PowerShell

Write-Host "🚀 Starting Crypto Trading Bot..." -ForegroundColor Green
Write-Host ""

# Check if Docker is running
try {
    docker info | Out-Null
    Write-Host "✅ Docker is running" -ForegroundColor Green
} catch {
    Write-Host "❌ Error: Docker is not running. Please start Docker Desktop first." -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "📦 Building and starting services (this may take 10-20 minutes on first run)..." -ForegroundColor Yellow
docker-compose up -d --build

Write-Host ""
Write-Host "⏳ Waiting for services to initialize..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

# Check service health
Write-Host ""
Write-Host "🔍 Service Status:" -ForegroundColor Cyan
docker-compose ps

Write-Host ""
Write-Host "✅ System is ready!" -ForegroundColor Green
Write-Host ""
Write-Host "📊 Dashboard: http://localhost:8000" -ForegroundColor Cyan
Write-Host "📝 View logs: docker-compose logs -f" -ForegroundColor Cyan
Write-Host "🛑 Stop system: docker-compose down" -ForegroundColor Cyan
Write-Host ""
Write-Host "💡 Click 'Run One Cycle (BTC)' in the dashboard to start trading!" -ForegroundColor Yellow
�	*cascade082'file:///d:/project/crypto-bot/start.ps1