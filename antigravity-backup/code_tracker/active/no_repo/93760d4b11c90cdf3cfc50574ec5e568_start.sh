�#!/usr/bin/env bash
# Quick start script for crypto trading bot

echo "🚀 Starting Crypto Trading Bot..."
echo ""

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Error: Docker is not running. Please start Docker Desktop first."
    exit 1
fi

echo "✅ Docker is running"
echo ""

# Build and start services
echo "📦 Building and starting services (this may take 10-20 minutes on first run)..."
docker-compose up -d --build

echo ""
echo "⏳ Waiting for services to initialize..."
sleep 10

# Check service health
echo ""
echo "🔍 Service Status:"
docker-compose ps

echo ""
echo "✅ System is ready!"
echo ""
echo "📊 Dashboard: http://localhost:8000"
echo "📝 View logs: docker-compose logs -f"
echo "🛑 Stop system: docker-compose down"
echo ""
echo "💡 Click 'Run One Cycle (BTC)' in the dashboard to start trading!"
�*cascade082&file:///d:/project/crypto-bot/start.sh