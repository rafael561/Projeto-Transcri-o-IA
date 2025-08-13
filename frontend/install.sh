#!/bin/bash

# ================================
# INSTALAÇÃO PARA WINDOWS (GIT BASH)
# Sistema de Transcrição e Análise
# ================================

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Functions for colored logs
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# ================================
# DETECT WINDOWS WITH GIT BASH
# ================================
detect_os() {
    log_info "Detectando sistema operacional..."
    
    if [[ "$OSTYPE" == "msys" ]] || [[ "$OSTYPE" == "cygwin" ]] || [[ -n "$WINDIR" ]]; then
        OS="windows"
        log_info "Sistema detectado: Windows 11 com Git Bash"
    else
        log_error "Sistema operacional não suportado: $OSTYPE"
        exit 1
    fi
}

# ================================
# CHECK IF RUNNING AS ADMIN
# ================================
check_admin() {
    log_info "Verificando privilégios de administrador..."
    
    # Try to create a file in System32 to check admin rights
    if ! touch "/c/Windows/System32/test_admin_rights" 2>/dev/null; then
        log_warning "Executando sem privilégios de administrador"
        log_warning "Para melhor experiência, execute o Git Bash como Administrador"
        
        read -p "Continuar mesmo assim? (y/N): " -n 1 -r
        echo ""
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            log_info "Instalação cancelada. Reinicie o Git Bash como Administrador."
            exit 0
        fi
    else
        rm "/c/Windows/System32/test_admin_rights" 2>/dev/null || true
        log_success "Executando com privilégios de administrador"
    fi
}

# ================================
# CHECK CHOCOLATEY
# ================================
check_chocolatey() {
    log_info "Verificando Chocolatey..."
    
    if ! command -v choco &> /dev/null; then
        log_warning "Chocolatey não encontrado. Instalação manual será necessária."
        return 1
    else
        log_success "Chocolatey encontrado: $(choco --version)"
        return 0
    fi
}

# ================================
# INSTALL CHOCOLATEY
# ================================
install_chocolatey() {
    log_info "Instalando Chocolatey..."
    
    # Check if PowerShell is available
    if ! command -v powershell.exe &> /dev/null; then
        log_error "PowerShell não encontrado. Por favor, instale manualmente as dependências."
        exit 1
    fi
    
    log_info "Instalando Chocolatey via PowerShell..."
    powershell.exe -Command "Set-ExecutionPolicy Bypass -Scope Process -Force; [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072; iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))"
    
    # Refresh PATH
    export PATH="/c/ProgramData/chocolatey/bin:$PATH"
    
    if command -v choco &> /dev/null; then
        log_success "Chocolatey instalado com sucesso!"
    else
        log_error "Falha ao instalar Chocolatey. Instalação manual necessária."
        exit 1
    fi
}

# ================================
# INSTALL SYSTEM DEPENDENCIES
# ================================
install_system_dependencies() {
    log_info "Verificando e instalando dependências do sistema..."
    
    # Check and install Node.js
    if ! command -v node &> /dev/null; then
        log_info "Instalando Node.js 18..."
        if command -v choco &> /dev/null; then
            powershell.exe -Command "choco install nodejs --version=18.19.0 -y"
        else
            log_warning "Chocolatey não disponível. Baixe Node.js de: https://nodejs.org"
            read -p "Pressione Enter após instalar Node.js..."
        fi
    else
        log_success "Node.js encontrado: $(node --version)"
    fi
    
    # Check and install Java
    if ! command -v java &> /dev/null; then
        log_info "Instalando Java 21..."
        if command -v choco &> /dev/null; then
            powershell.exe -Command "choco install openjdk --version=21.0.1 -y"
        else
            log_warning "Chocolatey não disponível. Baixe Java de: https://adoptium.net"
            read -p "Pressione Enter após instalar Java..."
        fi
    else
        log_success "Java encontrado: $(java --version 2>&1 | head -n 1)"
    fi
    
    # Check and install Maven
    if ! command -v mvn &> /dev/null; then
        log_info "Instalando Maven..."
        if command -v choco &> /dev/null; then
            powershell.exe -Command "choco install maven -y"
        else
            log_warning "Chocolatey não disponível. Baixe Maven de: https://maven.apache.org"
            read -p "Pressione Enter após instalar Maven..."
        fi
    else
        log_success "Maven encontrado: $(mvn --version | head -n 1)"
    fi
    
    # Check and install Docker
    if ! command -v docker &> /dev/null; then
        log_info "Instalando Docker Desktop..."
        if command -v choco &> /dev/null; then
            powershell.exe -Command "choco install docker-desktop -y"
            log_warning "IMPORTANTE: Reinicie o computador após a instalação do Docker!"
        else
            log_warning "Chocolatey não disponível. Baixe Docker Desktop de: https://docker.com"
            read -p "Pressione Enter após instalar Docker Desktop..."
        fi
    else
        log_success "Docker encontrado: $(docker --version)"
    fi
    
    # Refresh PATH
    log_info "Atualizando PATH..."
    export PATH="/c/Program Files/nodejs:/c/Program Files/Java/jdk-21/bin:/c/Program Files/Apache/maven/bin:/c/Program Files/Docker/Docker/resources/bin:$PATH"
}

# ================================
# VERIFY INSTALLATIONS
# ================================
verify_installations() {
    log_info "Verificando instalações..."
    
    # Refresh PATH first
    export PATH="/c/Program Files/nodejs:/c/Program Files/Java/jdk-21/bin:/c/Program Files/Apache/maven/bin:/c/Program Files/Docker/Docker/resources/bin:$PATH"
    
    local all_good=true
    
    if command -v node &> /dev/null; then
        log_success "Node.js: $(node --version)"
    else
        log_error "Node.js não encontrado no PATH"
        all_good=false
    fi
    
    if command -v npm &> /dev/null; then
        log_success "npm: $(npm --version)"
    else
        log_error "npm não encontrado no PATH"
        all_good=false
    fi
    
    if command -v java &> /dev/null; then
        log_success "Java: $(java --version 2>&1 | head -n 1)"
    else
        log_error "Java não encontrado no PATH"
        all_good=false
    fi
    
    if command -v mvn &> /dev/null; then
        log_success "Maven: $(mvn --version | head -n 1)"
    else
        log_error "Maven não encontrado no PATH"
        all_good=false
    fi
    
    if command -v docker &> /dev/null; then
        log_success "Docker: $(docker --version)"
    else
        log_warning "Docker não encontrado - será usado via Docker Desktop"
    fi
    
    if [ "$all_good" = false ]; then
        log_warning "Algumas dependências não foram encontradas."
        log_warning "Reinicie o Git Bash para atualizar o PATH."
        read -p "Continuar mesmo assim? (y/N): " -n 1 -r
        echo ""
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            log_info "Reinicie o Git Bash e execute o script novamente."
            exit 1
        fi
    fi
}

# ================================
# CREATE PROJECT STRUCTURE
# ================================
create_project_structure() {
    log_info "Criando estrutura do projeto..."
    
    # Create directories (Windows compatible)
    mkdir -p backend/src/{main,test}/{java,resources}
    mkdir -p backend/src/main/java/com/enterprise/trabscricao/{config,controller,dto,entity,enums,repository,service,utils}
    mkdir -p frontend/src/{app,components,hooks,lib,store,types,utils}
    mkdir -p frontend/public
    mkdir -p scripts/{dev,prod}
    mkdir -p docs
    mkdir -p nginx
    mkdir -p uploads
    mkdir -p logs
    mkdir -p backups
    
    # Set proper permissions for uploads directory
    chmod 755 uploads 2>/dev/null || true
    
    log_success "Estrutura do projeto criada"
}

# ================================
# CREATE CONFIGURATION FILES
# ================================
create_configuration_files() {
    log_info "Criando arquivos de configuração..."
    
    # Create .env file
    if [ ! -f ".env" ]; then
        cat > .env << 'EOF'
# Development Environment for Windows
NODE_ENV=development

# Database (Docker)
POSTGRES_DB=transcricao_dev
POSTGRES_USER=transcricao_user
POSTGRES_PASSWORD=transcricao_pass

# Redis
REDIS_PASSWORD=

# API Keys (CONFIGURE ESTAS CHAVES)
TRANSKRIPTOR_API_KEY=YOUR_TRANSKRIPTOR_API_KEY
DEEPSEEK_API_KEY=YOUR_DEEPSEEK_API_KEY

# Security
JWT_SECRET=your-jwt-secret-for-development-only

# Upload settings
MAX_FILE_SIZE=100MB
UPLOAD_DIR=./uploads

# Windows specific
JAVA_HOME=/c/Program Files/Java/jdk-21
MAVEN_HOME=/c/Program Files/Apache/maven
EOF
        log_success "Arquivo .env criado"
    fi
    
    # Create root package.json
    if [ ! -f "package.json" ]; then
        cat > package.json << 'EOF'
{
  "name": "transcricao-analise",
  "version": "1.0.0",
  "description": "Sistema de Transcrição e Análise Inteligente",
  "private": true,
  "workspaces": [
    "frontend"
  ],
  "scripts": {
    "dev": "concurrently \"npm run dev:backend\" \"npm run dev:frontend\"",
    "dev:backend": "cd backend && ./mvnw.cmd spring-boot:run -Dspring-boot.run.profiles=dev",
    "dev:frontend": "cd frontend && npm run dev",
    "build": "npm run build:backend && npm run build:frontend",
    "build:backend": "cd backend && ./mvnw.cmd clean package -DskipTests",
    "build:frontend": "cd frontend && npm run build",
    "docker:up": "docker-compose up -d",
    "docker:down": "docker-compose down"
  },
  "devDependencies": {
    "concurrently": "^8.2.2",
    "cross-env": "^7.0.3"
  }
}
EOF
        log_success "Package.json root criado"
    fi
    
    # Create Docker Compose for development
    if [ ! -f "docker-compose.yml" ]; then
        cat > docker-compose.yml << 'EOF'
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: transcricao_dev
      POSTGRES_USER: transcricao_user
      POSTGRES_PASSWORD: transcricao_pass
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U transcricao_user"]
      interval: 30s
      timeout: 10s
      retries: 3

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 30s
      timeout: 10s
      retries: 3

volumes:
  postgres_data:
  redis_data:
EOF
        log_success "Docker Compose criado"
    fi
}

# ================================
# CREATE BACKEND STRUCTURE
# ================================
create_backend_structure() {
    log_info "Criando estrutura do backend..."
    
    # Create pom.xml
    if [ ! -f "backend/pom.xml" ]; then
        cat > backend/pom.xml << 'EOF'
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 http://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>
    
    <groupId>com.enterprise</groupId>
    <artifactId>transcricao-analise-backend</artifactId>
    <version>1.0.0</version>
    <packaging>jar</packaging>
    
    <name>Transcrição e Análise - Backend</name>
    <description>Sistema de transcrição e análise inteligente - Backend</description>
    
    <parent>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-parent</artifactId>
        <version>3.2.0</version>
        <relativePath/>
    </parent>
    
    <properties>
        <java.version>21</java.version>
    </properties>
    
    <dependencies>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-web</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-data-jpa</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-actuator</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-test</artifactId>
            <scope>test</scope>
        </dependency>
        <dependency>
            <groupId>org.postgresql</groupId>
            <artifactId>postgresql</artifactId>
        </dependency>
    </dependencies>
    
    <build>
        <plugins>
            <plugin>
                <groupId>org.springframework.boot</groupId>
                <artifactId>spring-boot-maven-plugin</artifactId>
            </plugin>
        </plugins>
    </build>
</project>
EOF
        log_success "Backend pom.xml criado"
    fi
    
    # Create main Application class
    mkdir -p backend/src/main/java/com/enterprise/trabscricao
    if [ ! -f "backend/src/main/java/com/enterprise/trabscricao/Application.java" ]; then
        cat > backend/src/main/java/com/enterprise/trabscricao/Application.java << 'EOF'
package com.enterprise.trabscricao;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class Application {
    public static void main(String[] args) {
        SpringApplication.run(Application.class, args);
    }
}
EOF
        log_success "Application.java criado"
    fi
    
    # Create application.yml
    mkdir -p backend/src/main/resources
    if [ ! -f "backend/src/main/resources/application.yml" ]; then
        cat > backend/src/main/resources/application.yml << 'EOF'
spring:
  application:
    name: transcricao-analise-backend
  
  datasource:
    url: jdbc:postgresql://localhost:5432/transcricao_dev
    username: transcricao_user
    password: transcricao_pass
    driver-class-name: org.postgresql.Driver
    
  jpa:
    hibernate:
      ddl-auto: create-drop
    show-sql: true
    database-platform: org.hibernate.dialect.PostgreSQLDialect
    
  servlet:
    multipart:
      max-file-size: 100MB
      max-request-size: 100MB

server:
  port: 8080

management:
  endpoints:
    web:
      exposure:
        include: health,info,metrics
      base-path: /actuator

logging:
  level:
    com.enterprise.trabscricao: DEBUG
    org.springframework.web: INFO
EOF
        log_success "application.yml criado"
    fi
    
    # Create Maven Wrapper (Windows compatible)
    cd backend
    if command -v mvn &> /dev/null; then
        mvn wrapper:wrapper 2>/dev/null || log_warning "Maven wrapper não pôde ser criado"
    fi
    cd ..
}

# ================================
# CREATE FRONTEND STRUCTURE
# ================================
create_frontend_structure() {
    log_info "Criando estrutura do frontend..."
    
    # Create frontend package.json
    if [ ! -f "frontend/package.json" ]; then
        cat > frontend/package.json << 'EOF'
{
  "name": "@transcricao-analise/frontend",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "type-check": "tsc --noEmit"
  },
  "dependencies": {
    "next": "14.0.4",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "typescript": "^5.3.3"
  },
  "devDependencies": {
    "@types/node": "^20.10.4",
    "@types/react": "^18.2.45",
    "@types/react-dom": "^18.2.18",
    "eslint": "^8.55.0",
    "eslint-config-next": "14.0.4"
  }
}
EOF
        log_success "Frontend package.json criado"
    fi
    
    # Create Next.js config
    if [ ! -f "frontend/next.config.js" ]; then
        cat > frontend/next.config.js << 'EOF'
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    appDir: true,
  },
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080',
  },
}

module.exports = nextConfig
EOF
        log_success "next.config.js criado"
    fi
    
    # Create tsconfig.json
    if [ ! -f "frontend/tsconfig.json" ]; then
        cat > frontend/tsconfig.json << 'EOF'
{
  "compilerOptions": {
    "target": "es5",
    "lib": ["dom", "dom.iterable", "es6"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [
      {
        "name": "next"
      }
    ],
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
EOF
        log_success "tsconfig.json criado"
    fi
    
    # Create basic app structure
    mkdir -p frontend/src/app
    if [ ! -f "frontend/src/app/page.tsx" ]; then
        cat > frontend/src/app/page.tsx << 'EOF'
export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">
          Sistema de Transcrição e Análise
        </h1>
        <p className="text-xl text-gray-600">
          Bem-vindo ao sistema inteligente de transcrição!
        </p>
        <div className="mt-8 p-4 bg-green-100 rounded-lg">
          <p className="text-green-800">
            ✅ Frontend configurado e funcionando!
          </p>
        </div>
      </div>
    </main>
  )
}
EOF
        log_success "Frontend page.tsx criado"
    fi
    
    if [ ! -f "frontend/src/app/layout.tsx" ]; then
        cat > frontend/src/app/layout.tsx << 'EOF'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Transcrição e Análise',
  description: 'Sistema inteligente de transcrição e análise',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  )
}
EOF
        log_success "Frontend layout.tsx criado"
    fi
}

# ================================
# INSTALL PROJECT DEPENDENCIES
# ================================
install_project_dependencies() {
    log_info "Instalando dependências do projeto..."
    
    # Install root dependencies
    log_info "Instalando dependências globais..."
    npm install || log_warning "Algumas dependências podem ter falhado"
    
    # Install frontend dependencies
    log_info "Instalando dependências do frontend..."
    cd frontend
    npm install || log_warning "Algumas dependências do frontend podem ter falhado"
    cd ..
    
    log_success "Dependências do projeto instaladas"
}

# ================================
# CREATE HELPER SCRIPTS
# ================================
create_helper_scripts() {
    log_info "Criando scripts auxiliares para Windows/Git Bash..."
    
    # Create start-dev.sh (Git Bash compatible)
    cat > start-dev.sh << 'EOF'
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
EOF
    
    chmod +x start-dev.sh
    
    # Create reset-env.sh (Git Bash compatible)
    cat > reset-env.sh << 'EOF'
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
EOF
    
    chmod +x reset-env.sh
    
    # Create windows-setup.cmd (Batch file for Windows)
    cat > windows-setup.cmd << 'EOF'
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
EOF
    
    log_success "Scripts auxiliares criados"
}

# ================================
# MAIN INSTALLATION FUNCTION
# ================================
main() {
    echo "🚀 Iniciando instalação do Sistema de Transcrição e Análise para Windows..."
    echo ""
    
    detect_os
    check_admin
    
    # Ask for confirmation
    log_warning "Este script irá instalar/configurar:"
    echo "  - Node.js 18+ (se não estiver instalado)"
    echo "  - Java 21 (se não estiver instalado)"
    echo "  - Maven (se não estiver instalado)"
    echo "  - Docker Desktop (se não estiver instalado)"
    echo "  - Estrutura completa do projeto"
    echo ""
    
    read -p "Deseja continuar? (y/N): " -n 1 -r
    echo ""
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        log_info "Instalação cancelada pelo usuário."
        exit 0
    fi
    
    # Check Chocolatey
    if ! check_chocolatey; then
        log_info "Instalando Chocolatey para gerenciar dependências..."
        install_chocolatey
    fi
    
    # Install system dependencies
    install_system_dependencies
    verify_installations
    
    # Create project
    create_project_structure
    create_configuration_files
    create_backend_structure
    create_frontend_structure
    install_project_dependencies
    create_helper_scripts
    
    # Final instructions
    show_final_instructions
}

# ================================
# SHOW FINAL INSTRUCTIONS
# ================================
show_final_instructions() {
    echo ""
    log_success "🎉 INSTALAÇÃO CONCLUÍDA PARA WINDOWS + GIT BASH!"
    echo ""
    echo "📋 PRÓXIMOS PASSOS:"
    echo ""
    echo "1. 🐳 Certifique-se de que o Docker Desktop está rodando"
    echo "   - Abra o Docker Desktop do menu Iniciar"
    echo "   - Aguarde até ficar verde"
    echo ""
    echo "2. 🔑 Configure as API keys no arquivo .env:"
    echo "   code .env  # ou notepad .env"
    echo "   - TRANSKRIPTOR_API_KEY (https://transkriptor.com)"
    echo "   - DEEPSEEK_API_KEY (https://deepseek.com)"
    echo ""
    echo "3. 🚀 Para iniciar o desenvolvimento:"
    echo "   ./start-dev.sh"
    echo ""
    echo "4. 🌐 URLs da aplicação:"
    echo "   - Frontend: http://localhost:3000"
    echo "   - Backend:  http://localhost:8080"
    echo "   - API Health: http://localhost:8080/actuator/health"
    echo ""
    echo "5. 🛠️ Comandos úteis (no Git Bash):"
    echo "   ./start-dev.sh       # Iniciar desenvolvimento"
    echo "   ./reset-env.sh       # Reset completo"
    echo "   npm run docker:up    # Apenas containers"
    echo ""
    echo "6. 💡 Se algo não funcionar:"
    echo "   - Reinicie o Git Bash para atualizar o PATH"
    echo "   - Certifique-se de que o Docker Desktop está rodando"
    echo "   - Execute './reset-env.sh' e tente novamente"
    echo ""
    log_success "✨ Sistema pronto para desenvolvimento no Windows!"
}

# ================================
# RUN INSTALLATION
# ================================
main "$@"
