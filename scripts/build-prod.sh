#!/bin/bash

# ================================
# Script de Build para Produção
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
BUILD_DIR="./build"
DOCKER_REGISTRY="your-registry.com"
VERSION=$(date +%Y%m%d-%H%M%S)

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

cleanup() {
    log_info "Limpando arquivos temporários..."
    rm -rf node_modules/.cache 2>/dev/null || true
    rm -rf .next 2>/dev/null || true
    rm -rf dist 2>/dev/null || true
    rm -rf build 2>/dev/null || true
}

check_prerequisites() {
    log_info "Verificando pré-requisitos..."
    
    # Check Node.js version
    if ! command -v node &> /dev/null; then
        log_error "Node.js não encontrado. Por favor, instale Node.js 18+."
        exit 1
    fi
    
    NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
    if [ "$NODE_VERSION" -lt 18 ]; then
        log_error "Node.js versão 18+ é necessária. Versão atual: $(node -v)"
        exit 1
    fi
    
    # Check npm
    if ! command -v npm &> /dev/null; then
        log_error "npm não encontrado."
        exit 1
    fi
    
    # Check Docker
    if ! command -v docker &> /dev/null; then
        log_warning "Docker não encontrado. Build de containers será ignorado."
        SKIP_DOCKER=true
    fi
    
    # Check environment file
    if [ ! -f ".env.production" ]; then
        log_warning "Arquivo .env.production não encontrado. Usando .env.example como base."
        if [ -f ".env.example" ]; then
            cp .env.example .env.production
        fi
    fi
    
    log_success "Pré-requisitos verificados!"
}

install_dependencies() {
    log_info "Instalando dependências do backend..."
    
    # Backend dependencies
    cd backend
    if [ -f "pom.xml" ]; then
        ./mvnw clean install -DskipTests
    else
        log_error "Backend: pom.xml não encontrado!"
        exit 1
    fi
    cd ..
    
    log_info "Instalando dependências do frontend..."
    
    # Frontend dependencies
    cd frontend
    if [ -f "package.json" ]; then
        npm ci --production=false
    else
        log_error "Frontend: package.json não encontrado!"
        exit 1
    fi
    cd ..
    
    log_success "Dependências instaladas!"
}

run_tests() {
    log_info "Executando testes..."
    
    # Backend tests
    log_info "Executando testes do backend..."
    cd backend
    ./mvnw test
    cd ..
    
    # Frontend tests
    log_info "Executando testes do frontend..."
    cd frontend
    npm run test -- --coverage --watchAll=false
    cd ..
    
    log_success "Todos os testes passaram!"
}

run_linting() {
    log_info "Executando análise de código..."
    
    # Backend linting (if configured)
    cd backend
    if [ -f "checkstyle.xml" ]; then
        ./mvnw checkstyle:check
    fi
    cd ..
    
    # Frontend linting
    cd frontend
    npm run lint
    npm run type-check
    cd ..
    
    log_success "Análise de código concluída!"
}

build_backend() {
    log_info "Building backend..."
    
    cd backend
    
    # Maven build with production profile
    ./mvnw clean package -Pprod -DskipTests
    
    # Verify JAR was created
    if [ ! -f "target/${PROJECT_NAME}-backend.jar" ]; then
        log_error "JAR do backend não foi criado!"
        exit 1
    fi
    
    cd ..
    log_success "Backend build concluído!"
}

build_frontend() {
    log_info "Building frontend..."
    
    cd frontend
    
    # Set production environment
    export NODE_ENV=production
    
    # Next.js build
    npm run build
    
    # Verify build was created
    if [ ! -d ".next" ]; then
        log_error "Build do frontend falhou!"
        exit 1
    fi
    
    # Optional: Generate static export if needed
    if [ "$STATIC_EXPORT" = "true" ]; then
        npm run export
    fi
    
    cd ..
    log_success "Frontend build concluído!"
}

optimize_assets() {
    log_info "Otimizando assets..."
    
    # Compress images (if imagemin is available)
    if command -v imagemin &> /dev/null; then
        find frontend/public -name "*.jpg" -o -name "*.jpeg" -o -name "*.png" | xargs imagemin --out-dir=frontend/public
    fi
    
    # Generate service worker manifest (if needed)
    cd frontend
    if [ -f "public/manifest.json" ]; then
        log_info "Manifest PWA encontrado"
    fi
    cd ..
    
    log_success "Assets otimizados!"
}

build_docker_images() {
    if [ "$SKIP_DOCKER" = "true" ]; then
        log_warning "Pulando build do Docker..."
        return
    fi
    
    log_info "Building imagens Docker..."
    
    # Build backend image
    log_info "Building backend Docker image..."
    docker build -t ${PROJECT_NAME}-backend:${VERSION} -t ${PROJECT_NAME}-backend:latest -f backend/Dockerfile backend/
    
    # Build frontend image
    log_info "Building frontend Docker image..."
    docker build -t ${PROJECT_NAME}-frontend:${VERSION} -t ${PROJECT_NAME}-frontend:latest -f frontend/Dockerfile frontend/
    
    log_success "Imagens Docker criadas!"
}

create_deployment_package() {
    log_info "Criando pacote de deployment..."
    
    mkdir -p ${BUILD_DIR}
    
    # Copy backend JAR
    cp backend/target/${PROJECT_NAME}-backend.jar ${BUILD_DIR}/
    
    # Copy frontend build
    cp -r frontend/.next ${BUILD_DIR}/frontend-build
    cp -r frontend/public ${BUILD_DIR}/frontend-public
    cp frontend/package.json ${BUILD_DIR}/frontend-package.json
    
    # Copy deployment files
    cp docker-compose.yml ${BUILD_DIR}/
    cp docker-compose.prod.yml ${BUILD_DIR}/
    cp -r nginx ${BUILD_DIR}/
    cp -r scripts ${BUILD_DIR}/
    
    # Copy environment template
    cp .env.example ${BUILD_DIR}/
    
    # Create deployment info
    cat > ${BUILD_DIR}/deployment-info.json << EOF
{
  "version": "${VERSION}",
  "buildDate": "$(date -u +%Y-%m-%dT%H:%M:%SZ)",
  "gitCommit": "$(git rev-parse HEAD 2>/dev/null || echo 'unknown')",
  "gitBranch": "$(git branch --show-current 2>/dev/null || echo 'unknown')",
  "nodeVersion": "$(node -v)",
  "npmVersion": "$(npm -v)"
}
EOF
    
    # Create deployment archive
    tar -czf ${BUILD_DIR}/${PROJECT_NAME}-${VERSION}.tar.gz -C ${BUILD_DIR} .
    
    log_success "Pacote de deployment criado: ${BUILD_DIR}/${PROJECT_NAME}-${VERSION}.tar.gz"
}

push_docker_images() {
    if [ "$SKIP_DOCKER" = "true" ] || [ -z "$DOCKER_REGISTRY" ] || [ "$DOCKER_REGISTRY" = "your-registry.com" ]; then
        log_warning "Pulando push das imagens Docker..."
        return
    fi
    
    log_info "Fazendo push das imagens Docker..."
    
    # Tag and push backend
    docker tag ${PROJECT_NAME}-backend:${VERSION} ${DOCKER_REGISTRY}/${PROJECT_NAME}-backend:${VERSION}
    docker tag ${PROJECT_NAME}-backend:latest ${DOCKER_REGISTRY}/${PROJECT_NAME}-backend:latest
    
    docker push ${DOCKER_REGISTRY}/${PROJECT_NAME}-backend:${VERSION}
    docker push ${DOCKER_REGISTRY}/${PROJECT_NAME}-backend:latest
    
    # Tag and push frontend
    docker tag ${PROJECT_NAME}-frontend:${VERSION} ${DOCKER_REGISTRY}/${PROJECT_NAME}-frontend:${VERSION}
    docker tag ${PROJECT_NAME}-frontend:latest ${DOCKER_REGISTRY}/${PROJECT_NAME}-frontend:latest
    
    docker push ${DOCKER_REGISTRY}/${PROJECT_NAME}-frontend:${VERSION}
    docker push ${DOCKER_REGISTRY}/${PROJECT_NAME}-frontend:latest
    
    log_success "Imagens Docker enviadas para registry!"
}

generate_documentation() {
    log_info "Gerando documentação..."
    
    # Generate API documentation (if Swagger is configured)
    if [ -f "backend/src/main/resources/application.yml" ]; then
        log_info "Documentação da API será gerada no startup"
    fi
    
    # Generate frontend documentation (if configured)
    cd frontend
    if [ -f "package.json" ] && grep -q "build:docs" package.json; then
        npm run build:docs
    fi
    cd ..
    
    log_success "Documentação gerada!"
}

print_summary() {
    log_info "=== RESUMO DO BUILD ==="
    echo "Versão: ${VERSION}"
    echo "Data: $(date)"
    echo "Commit: $(git rev-parse HEAD 2>/dev/null || echo 'unknown')"
    echo "Branch: $(git branch --show-current 2>/dev/null || echo 'unknown')"
    echo ""
    echo "Artefatos gerados:"
    echo "  - Backend JAR: backend/target/${PROJECT_NAME}-backend.jar"
    echo "  - Frontend Build: frontend/.next"
    
    if [ "$SKIP_DOCKER" != "true" ]; then
        echo "  - Docker Images:"
        echo "    - ${PROJECT_NAME}-backend:${VERSION}"
        echo "    - ${PROJECT_NAME}-frontend:${VERSION}"
    fi
    
    echo "  - Pacote de deployment: ${BUILD_DIR}/${PROJECT_NAME}-${VERSION}.tar.gz"
    echo ""
    log_success "Build concluído com sucesso!"
}

# Main execution
main() {
    log_info "Iniciando build de produção..."
    log_info "Versão: ${VERSION}"
    
    # Parse command line arguments
    while [[ $# -gt 0 ]]; do
        case $1 in
            --skip-tests)
                SKIP_TESTS=true
                shift
                ;;
            --skip-docker)
                SKIP_DOCKER=true
                shift
                ;;
            --skip-push)
                SKIP_PUSH=true
                shift
                ;;
            --static-export)
                STATIC_EXPORT=true
                shift
                ;;
            --version)
                VERSION=$2
                shift 2
                ;;
            *)
                log_error "Argumento desconhecido: $1"
                exit 1
                ;;
        esac
    done
    
    # Execute build steps
    cleanup
    check_prerequisites
    install_dependencies
    
    if [ "$SKIP_TESTS" != "true" ]; then
        run_tests
        run_linting
    fi
    
    build_backend
    build_frontend
    optimize_assets
    
    if [ "$SKIP_DOCKER" != "true" ]; then
        build_docker_images
    fi
    
    create_deployment_package
    generate_documentation
    
    if [ "$SKIP_PUSH" != "true" ]; then
        push_docker_images
    fi
    
    print_summary
}

# Error handling
trap 'log_error "Build falhou na linha $LINENO"' ERR

# Run main function
main "$@"
