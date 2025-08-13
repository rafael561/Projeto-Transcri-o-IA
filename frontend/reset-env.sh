#!/bin/bash

echo "🔄 Resetando ambiente de desenvolvimento..."

# Stop processes
echo "⏹️  Parando processos..."
pkill -f "spring-boot" 2>/dev/null || true
pkill -f "next-dev" 2>/dev/null || true

# Stop Docker containers
echo "🐳 Parando containers Docker..."
docker-compose down 2>/dev/null || true

# Clean builds and caches
echo "🧹 Limpando builds e caches..."
rm -rf node_modules 2>/dev/null || true
rm -rf frontend/node_modules 2>/dev/null || true
rm -rf backend/target 2>/dev/null || true
rm -rf frontend/.next 2>/dev/null || true

# Clean npm cache
npm cache clean --force 2>/dev/null || true

echo "✅ Ambiente resetado!"
echo "Execute './start-dev.sh' para reiniciar."
