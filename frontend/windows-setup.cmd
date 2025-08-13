@echo off
echo 🚀 Setup adicional para Windows

echo Verificando se o Docker Desktop está rodando...
docker version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker Desktop não está rodando!
    echo Por favor, inicie o Docker Desktop e tente novamente.
    pause
    exit /b 1
)

echo ✅ Docker Desktop está rodando!

echo Iniciando containers...
docker-compose up -d

echo ✅ Setup concluído!
echo Execute 'bash start-dev.sh' no Git Bash para iniciar o desenvolvimento.
pause
