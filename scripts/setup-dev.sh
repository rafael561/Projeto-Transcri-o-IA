#!/bin/bash

# ================================
# Script de Setup para Desenvolvimento
# ================================

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
PROJECT_NAME="transcricao-analise"
NODE_VERSION="18"
JAVA_VERSION="21"

# Functions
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

# Check operating system
detect_os() {
    if [[ "$OSTYPE" == "linux-gnu"* ]]; then
        OS="linux"
        if command -v apt-get &> /dev/null; then
            DISTRO="ubuntu"
        elif command -v yum &> /dev/null; then
            DISTRO="centos"
        fi
    elif [[ "$OSTYPE" == "darwin"* ]]; then
        OS="macos"
    elif [[ "$OSTYPE" == "msys" ]] || [[ "$OSTYPE" == "cygwin" ]]; then
        OS="windows"
    else
        OS="unknown"
    fi
    
    log_info "Sistema operacional detectado: $OS"
}

# Install Node.js
install_nodejs() {
    log_info "Verificando Node.js..."
    
    if command -v node &> /dev/null; then
        CURRENT_NODE_VERSION=$(node -v | sed 's/v//' | cut -d'.' -f1)
        if [ "$CURRENT_NODE_VERSION" -ge "$NODE_VERSION" ]; then
            log_success "Node.js $(node -v) já está instalado"
            return
        else
            log_warning "Node.js versão $(node -v) encontrada, mas versão $NODE_VERSION+ é necessária"
        fi
    fi
    
    log_info "Instalando Node.js $NODE_VERSION..."
    
    case $OS in
        "linux")
            case $DISTRO in
                "ubuntu")
                    curl -fsSL https://deb.nodesource.com/setup_${NODE_VERSION}.x | sudo -E bash -
                    sudo apt-get install -y nodejs
                    ;;
                "centos")
                    curl -fsSL https://rpm.nodesource.com/setup_${NODE_VERSION}.x | sudo bash -
                    sudo yum install -y nodejs npm
                    ;;
            esac
            ;;
        "macos")
            if command -v brew &> /dev/null; then
                brew install node@${NODE_VERSION}
                brew link --overwrite node@${NODE_VERSION}
            else
                log_error "Homebrew não encontrado. Por favor, instale o Homebrew primeiro."
                exit 1
            fi
            ;;
        "windows")
            log_warning "Por favor, baixe e instale Node.js manualmente de https://nodejs.org"
            ;;
    esac
    
    log_success "Node.js instalado com sucesso!"
}

# Install Java
install_java() {
    log_info "Verificando Java..."
    
    if command -v java &> /dev/null; then
        JAVA_VERSION_OUTPUT=$(java -version 2>&1 | head -n 1)
        if echo "$JAVA_VERSION_OUTPUT" | grep -q "21\|22\|23"; then
            log_success "Java $(java -version 2>&1 | head -n 1 | cut -d'"' -f2) já está instalado"
            return
        else
            log_warning "Versão do Java incompatível encontrada"
        fi
    fi
    
    log_info "Instalando Java $JAVA_VERSION..."
    
    case $OS in
        "linux")
            case $DISTRO in
                "ubuntu")
                    sudo apt-get update
                    sudo apt-get install -y openjdk-${JAVA_VERSION}-jdk
                    ;;
                "centos")
                    sudo yum install -y java-${JAVA_VERSION}-openjdk-devel
                    ;;
            esac
            ;;
        "macos")
            if command -v brew &> /dev/null; then
                brew install openjdk@${JAVA_VERSION}
                sudo ln -sfn $(brew --prefix)/opt/openjdk@${JAVA_VERSION}/libexec/openjdk.jdk /Library/Java/JavaVirtualMachines/openjdk-${JAVA_VERSION}.jdk
            else
                log_error "Homebrew não encontrado. Por favor, instale o Homebrew primeiro."
                exit 1
            fi
            ;;
        "windows")
            log_warning "Por favor, baixe e instale Java JDK manualmente de https://adoptium.net"
            ;;
    esac
    
    log_success "Java instalado com sucesso!"
}

# Install Maven
install_maven() {
    log_info "Verificando Maven..."
    
    if command -v mvn &> /dev/null; then
        log_success "Maven $(mvn -version | head -n 1 | cut -d' ' -f3) já está instalado"
        return
    fi
    
    log_info "Instalando Maven..."
    
    case $OS in
        "linux")
            case $DISTRO in
                "ubuntu")
                    sudo apt-get install -y maven
                    ;;
                "centos")
                    sudo yum install -y maven
                    ;;
            esac
            ;;
        "macos")
            if command -v brew &> /dev/null; then
                brew install maven
            else
                log_error "Homebrew não encontrado. Por favor, instale o Homebrew primeiro."
                exit 1
            fi
            ;;
        "windows")
            log_warning "Por favor, instale Maven manualmente"
            ;;
    esac
    
    log_success "Maven instalado com sucesso!"
}

# Install Docker
install_docker() {
    log_info "Verificando Docker..."
    
    if command -v docker &> /dev/null; then
        log_success "Docker $(docker --version | cut -d' ' -f3 | cut -d',' -f1) já está instalado"
        if ! docker ps &> /dev/null; then
            log_warning "Docker está instalado mas não está rodando. Por favor, inicie o Docker."
        fi
        return
    fi
    
    log_info "Instalando Docker..."
    
    case $OS in
        "linux")
            curl -fsSL https://get.docker.com -o get-docker.sh
            sudo sh get-docker.sh
            sudo usermod -aG docker $USER
            rm get-docker.sh
            
            # Install Docker Compose
            sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
            sudo chmod +x /usr/local/bin/docker-compose
            ;;
        "macos")
            if command -v brew &> /dev/null; then
                brew install --cask docker
                log_warning "Por favor, abra o Docker Desktop manualmente após a instalação"
            else
                log_warning "Por favor, baixe e instale Docker Desktop manualmente de https://docker.com"
            fi
            ;;
        "windows")
            log_warning "Por favor, baixe e instale Docker Desktop manualmente de https://docker.com"
            ;;
    esac
    
    log_success "Docker instalado com sucesso!"
}

# Install PostgreSQL (for local development)
install_postgresql() {
    log_info "Verificando PostgreSQL..."
    
    if command -v psql &> /dev/null; then
        log_success "PostgreSQL já está instalado"
        return
    fi
    
    log_info "Instalando PostgreSQL..."
    
    case $OS in
        "linux")
            case $DISTRO in
                "ubuntu")
                    sudo apt-get update
                    sudo apt-get install -y postgresql postgresql-contrib
                    sudo systemctl enable postgresql
                    sudo systemctl start postgresql
                    ;;
                "centos")
                    sudo yum install -y postgresql-server postgresql-contrib
                    sudo postgresql-setup initdb
                    sudo systemctl enable postgresql
                    sudo systemctl start postgresql
                    ;;
            esac
            ;;
        "macos")
            if command -v brew &> /dev/null; then
                brew install postgresql@15
                brew services start postgresql@15
            else
                log_error "Homebrew não encontrado. Por favor, instale o Homebrew primeiro."
                exit 1
            fi
            ;;
        "windows")
            log_warning "Por favor, instale PostgreSQL manualmente ou use Docker"
            ;;
    esac
    
    log_success "PostgreSQL instalado com sucesso!"
}

# Install Redis
install_redis() {
    log_info "Verificando Redis..."
    
    if command -v redis-server &> /dev/null; then
        log_success "Redis já está instalado"
        return
    fi
    
    log_info "Instalando Redis..."
    
    case $OS in
        "linux")
            case $DISTRO in
                "ubuntu")
                    sudo apt-get install -y redis-server
                    sudo systemctl enable redis-server
                    sudo systemctl start redis-server
                    ;;
                "centos")
                    sudo yum install -y redis
                    sudo systemctl enable redis
                    sudo systemctl start redis
                    ;;
            esac
            ;;
        "macos")
            if command -v brew &> /dev/null; then
                brew install redis
                brew services start redis
            else
                log_error "Homebrew não encontrado. Por favor, instale o Homebrew primeiro."
                exit 1
            fi
            ;;
        "windows")
            log_warning "Por favor, instale Redis manualmente ou use Docker"
            ;;
    esac
    
    log_success "Redis instalado com sucesso!"
}

# Setup environment files
setup_environment() {
    log_info "Configurando arquivos de ambiente..."
    
    # Backend environment
    if [ ! -f "backend/src/main/resources/application-dev.yml" ]; then
        cat > backend/src/main/resources/application-dev.yml << EOF
spring:
  profiles:
    active: dev
    
  datasource:
    url: jdbc:postgresql://localhost:5432/transcricao_dev
    username: transcricao_user
    password: transcricao_pass
    driver-class-name: org.postgresql.Driver
    
  jpa:
    hibernate:
      ddl-auto: create-drop
    show-sql: true
    properties:
      hibernate:
        format_sql: true
        
  redis:
    host: localhost
    port: 6379
    password: 
    
  servlet:
    multipart:
      max-file-size: 100MB
      max-request-size: 100MB

logging:
  level:
    com.enterprise.trabscricao: DEBUG
    org.springframework.web: DEBUG
    
management:
  endpoints:
    web:
      exposure:
        include: health,info,metrics
        
server:
  port: 8080
  
# API Keys (configure these)
transkriptor:
  api-key: YOUR_TRANSKRIPTOR_API_KEY
  api-url: https://api.transkriptor.com
  
deepseek:
  api-key: YOUR_DEEPSEEK_API_KEY  
  api-url: https://api.deepseek.com
EOF
    fi
    
    # Frontend environment
    if [ ! -f "frontend/.env.local" ]; then
        cp frontend/.env.local.example frontend/.env.local 2>/dev/null || {
            cat > frontend/.env.local << EOF
NEXT_PUBLIC_API_URL=http://localhost:8080
NEXT_PUBLIC_MAX_FILE_SIZE=104857600
NEXT_PUBLIC_ALLOWED_FILE_TYPES="audio/mpeg,audio/wav,audio/mp4,video/mp4,video/quicktime,audio/m4a"
NEXT_PUBLIC_ENABLE_ANALYTICS=false
NODE_ENV=development
NEXT_TELEMETRY_DISABLED=1
EOF
        }
    fi
    
    # Main environment file
    if [ ! -f ".env" ]; then
        cp .env.example .env 2>/dev/null || {
            cat > .env << EOF
# Development Environment
NODE_ENV=development

# Database
POSTGRES_DB=transcricao_dev
POSTGRES_USER=transcricao_user
POSTGRES_PASSWORD=transcricao_pass

# Redis
REDIS_PASSWORD=

# API Keys (configure these)
TRANSKRIPTOR_API_KEY=YOUR_TRANSKRIPTOR_API_KEY
DEEPSEEK_API_KEY=YOUR_DEEPSEEK_API_KEY

# Security
JWT_SECRET=your-jwt-secret-for-development-only
EOF
        }
    fi
    
    log_success "Arquivos de ambiente configurados!"
}

# Setup database
setup_database() {
    log_info "Configurando banco de dados..."
    
    # Check if PostgreSQL is running
    if ! pg_isready -h localhost -p 5432 &> /dev/null; then
        log_warning "PostgreSQL não está rodando. Tentando iniciar..."
        case $OS in
            "linux")
                sudo systemctl start postgresql
                ;;
            "macos")
                brew services start postgresql@15
                ;;
        esac
        sleep 5
    fi
    
    # Create database and user
    sudo -u postgres psql << EOF
CREATE DATABASE transcricao_dev;
CREATE USER transcricao_user WITH ENCRYPTED PASSWORD 'transcricao_pass';
GRANT ALL PRIVILEGES ON DATABASE transcricao_dev TO transcricao_user;
ALTER USER transcricao_user CREATEDB;
\q
EOF
    
    log_success "Banco de dados configurado!"
}

# Install project dependencies
install_dependencies() {
    log_info "Instalando dependências do projeto..."
    
    # Backend dependencies
    log_info "Instalando dependências do backend..."
    cd backend
    if [ -f "mvnw" ]; then
        ./mvnw clean install -DskipTests
    else
        mvn clean install -DskipTests
    fi
    cd ..
    
    # Frontend dependencies
    log_info "Instalando dependências do frontend..."
    cd frontend
    npm install
    cd ..
    
    log_success "Dependências instaladas!"
}

# Setup IDE configurations
setup_ide() {
    log_info "Configurando IDE..."
    
    # VS Code settings
    mkdir -p .vscode
    
    cat > .vscode/settings.json << EOF
{
  "editor.formatOnSave": true,
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "typescript.preferences.importModuleSpecifier": "relative",
  "java.configuration.updateBuildConfiguration": "automatic",
  "java.compile.nullAnalysis.mode": "automatic",
  "files.exclude": {
    "**/node_modules": true,
    "**/target": true,
    "**/.next": true
  }
}
EOF

    cat > .vscode/extensions.json << EOF
{
  "recommendations": [
    "esbenp.prettier-vscode",
    "bradlc.vscode-tailwindcss",
    "ms-vscode.vscode-typescript-next",
    "vscjava.vscode-java-pack",
    "vscjava.vscode-spring-boot-dashboard",
    "ms-vscode.vscode-json"
  ]
}
EOF

    cat > .vscode/launch.json << EOF
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "java",
      "name": "Launch Backend",
      "request": "launch",
      "mainClass": "com.enterprise.trabscricao.Application",
      "projectName": "transcricao-backend",
      "args": "--spring.profiles.active=dev"
    },
    {
      "name": "Launch Frontend",
      "request": "launch",
      "type": "node",
      "program": "\${workspaceFolder}/frontend/node_modules/.bin/next",
      "args": ["dev"],
      "cwd": "\${workspaceFolder}/frontend",
      "runtimeArgs": ["--inspect"],
      "env": {
        "NODE_ENV": "development"
      }
    }
  ]
}
EOF

    log_success "IDE configurado!"
}

# Create helpful scripts
create_dev_scripts() {
    log_info "Criando scripts de desenvolvimento..."
    
    mkdir -p scripts/dev
    
    # Start backend script
    cat > scripts/dev/start-backend.sh << 'EOF'
#!/bin/bash
cd backend
if [ -f "mvnw" ]; then
    ./mvnw spring-boot:run -Dspring-boot.run.profiles=dev
else
    mvn spring-boot:run -Dspring-boot.run.profiles=dev
fi
EOF
    chmod +x scripts/dev/start-backend.sh
    
    # Start frontend script
    cat > scripts/dev/start-frontend.sh << 'EOF'
#!/bin/bash
cd frontend
npm run dev
EOF
    chmod +x scripts/dev/start-frontend.sh
    
    # Start all services script
    cat > scripts/dev/start-all.sh << 'EOF'
#!/bin/bash
echo "Iniciando todos os serviços de desenvolvimento..."

# Start PostgreSQL and Redis if not running
if ! pg_isready -h localhost -p 5432 &> /dev/null; then
    echo "Iniciando PostgreSQL..."
    if [[ "$OSTYPE" == "darwin"* ]]; then
        brew services start postgresql@15
    else
        sudo systemctl start postgresql
    fi
fi

if ! redis-cli ping &> /dev/null; then
    echo "Iniciando Redis..."
    if [[ "$OSTYPE" == "darwin"* ]]; then
        brew services start redis
    else
        sudo systemctl start redis
    fi
fi

# Start backend in background
echo "Iniciando backend..."
./scripts/dev/start-backend.sh &
BACKEND_PID=$!

# Wait for backend to start
sleep 30

# Start frontend
echo "Iniciando frontend..."
./scripts/dev/start-frontend.sh &
FRONTEND_PID=$!

echo "Serviços iniciados!"
echo "Frontend: http://localhost:3000"
echo "Backend: http://localhost:8080"
echo "API Docs: http://localhost:8080/swagger-ui.html"
echo ""
echo "Para parar os serviços, pressione Ctrl+C"

# Wait for interrupt
trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null" EXIT
wait
EOF
    chmod +x scripts/dev/start-all.sh
    
    # Database reset script
    cat > scripts/dev/reset-database.sh << 'EOF'
#!/bin/bash
echo "Resetando banco de dados..."

sudo -u postgres psql << EOSQL
DROP DATABASE IF EXISTS transcricao_dev;
CREATE DATABASE transcricao_dev;
GRANT ALL PRIVILEGES ON DATABASE transcricao_dev TO transcricao_user;
\q
EOSQL

echo "Banco de dados resetado!"
EOF
    chmod +x scripts/dev/reset-database.sh
    
    log_success "Scripts de desenvolvimento criados!"
}

# Print development info
print_dev_info() {
    log_info "=== SETUP DE DESENVOLVIMENTO CONCLUÍDO ==="
    echo ""
    echo "🚀 Para iniciar o desenvolvimento:"
    echo "  ./scripts/dev/start-all.sh"
    echo ""
    echo "🔧 Scripts disponíveis:"
    echo "  ./scripts/dev/start-backend.sh  - Apenas backend"
    echo "  ./scripts/dev/start-frontend.sh - Apenas frontend" 
    echo "  ./scripts/dev/reset-database.sh - Reset do banco"
    echo ""
    echo "🌐 URLs importantes:"
    echo "  Frontend:  http://localhost:3000"
    echo "  Backend:   http://localhost:8080"
    echo "  API Docs:  http://localhost:8080/swagger-ui.html"
    echo "  Database:  localhost:5432/transcricao_dev"
    echo "  Redis:     localhost:6379"
    echo ""
    echo "⚙️ Configuração:"
    echo "  - Configure as API keys no arquivo backend/src/main/resources/application-dev.yml"
    echo "  - Ajuste as configurações no arquivo .env se necessário"
    echo ""
    echo "📚 Documentação:"
    echo "  - README.md - Informações gerais"
    echo "  - docs/ - Documentação detalhada"
    echo ""
    log_success "Ambiente de desenvolvimento pronto! 🎉"
}

# Main setup function
main() {
    log_info "Iniciando setup do ambiente de desenvolvimento..."
    
    detect_os
    
    # Install system dependencies
    install_nodejs
    install_java
    install_maven
    install_docker
    install_postgresql
    install_redis
    
    # Setup project
    setup_environment
    setup_database
    install_dependencies
    setup_ide
    create_dev_scripts
    
    print_dev_info
}

# Error handling
trap 'log_error "Setup falhou na linha $LINENO"' ERR

# Run main function
main "$@"
