Ž# Check which services are running
Write-Host "Checking running services..." -ForegroundColor Cyan
Write-Host ""

$ports = @(8001, 8002, 8003, 8004, 8010, 8000)
$services = @("News Agent", "Order Book", "On-Chain", "Risk Agent", "Execution", "Orchestrator")

for ($i = 0; $i -lt $ports.Length; $i++) {
    $port = $ports[$i]
    $service = $services[$i]
    
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:$port/health" -TimeoutSec 2 -ErrorAction Stop
        Write-Host "[OK] $service running on port $port" -ForegroundColor Green
    } catch {
        Write-Host "[--] $service NOT running on port $port" -ForegroundColor Gray
    }
}

Write-Host ""
Write-Host "Checking for orchestrator on port 8000..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:8000/api/health" -TimeoutSec 2 -ErrorAction Stop
    Write-Host "[OK] Orchestrator API is responding!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Dashboard should be at: http://localhost:8000" -ForegroundColor Cyan
    Start-Process "http://localhost:8000"
} catch {
    Write-Host "[--] Orchestrator not responding on port 8000" -ForegroundColor Red
    Write-Host ""
    Write-Host "Try these URLs:" -ForegroundColor Yellow
    Write-Host "  http://localhost:8001" -ForegroundColor White
    Write-Host "  http://localhost:8000" -ForegroundColor White
}
Ž*cascade0820file:///d:/project/crypto-bot/check-services.ps1