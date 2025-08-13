#!/bin/bash

echo "🚀 Iniciando ambiente de desenvolvimento no Windows..."

# Check if Docker is available
if ! command -v docker &> /dev/null; then
    echo "❌ Docker não encontrado. Certifique-se de que o Docker Desktop está instalado e rodando."
    echo "Baixe em: https://docker.com"
    read -p "Pressione Enter após instalar e iniciar o Docker Desktop..."
fi

# Start Docker containers
echo "🐳 Iniciando containers Docker..."
docker-compose up -d

# Wait for databases
echo "⏰ Aguardando banco de dados inicializar..."
sleep 15

# Check if containers are running
if docker-compose ps | grep -q "Up"; then
    echo "✅ Containers iniciados com sucesso!"
else
    echo "❌ Problema ao iniciar containers. Verifique o Docker Desktop."
    echo "Tentando continuar mesmo assim..."
fi

echo ""
echo "🌐 URLs da aplicação:"
echo "   Frontend:  http://localhost:3000"
echo "   Backend:   http://localhost:8080"
echo "   API Health: http://localhost:8080/actuator/health"
echo ""
echo "Para parar, pressione Ctrl+C"
echo ""

# Start development
npm run dev
