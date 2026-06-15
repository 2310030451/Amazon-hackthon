À# Quick Test Script - Run services without full LLM models
# This creates a minimal test to verify the architecture works

Write-Host "ðŸ§ª Creating simplified test setup..." -ForegroundColor Cyan

# Create a simple docker-compose-test.yml for testing
$testCompose = @"
version: '3.8'

services:
  # Simple test orchestrator without LLMs
  orchestrator-test:
    build: .
    container_name: orchestrator-test
    ports:
      - "8000:8000"
    volumes:
      - ./orchestrator:/app/orchestrator
      - ./ui:/app/ui
      - ./memory:/app/memory
      - ./utils.py:/app/utils.py
    command: uvicorn orchestrator.main:app --host 0.0.0.0 --port 8000 --reload
    networks:
      - crypto-net-test

networks:
  crypto-net-test:
    driver: bridge
"@

Set-Content -Path "docker-compose-test.yml" -Value $testCompose

Write-Host "âœ… Test configuration created" -ForegroundColor Green
Write-Host ""
Write-Host "To test the orchestrator only:" -ForegroundColor Yellow
Write-Host "  docker-compose -f docker-compose-test.yml up --build" -ForegroundColor Cyan
À*cascade082,file:///d:/project/crypto-bot/test-setup.ps1