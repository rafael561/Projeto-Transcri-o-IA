#!/bin/bash

# ================================
# Script de Deploy para Produção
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
DEPLOY_DIR="/opt/transcricao-analise"
BACKUP_DIR="/opt/transcricao-analise/backups"
SERVICE_NAME="transcricao-analise"
DOCKER_COMPOSE_FILE="docker-compose.prod.yml"
HEALTH_CHECK_URL="https://transcricao.suaempresa.com/api/actuator/health"
MAX_HEALTH_CHECKS=30
HEALTH_CHECK_INTERVAL=10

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

check_prerequisites() {
    log_info "Verificando pré-requisitos..."
    
    # Check if running as root or with sudo
    if [ "$EUID" -ne 0 ]; then
        log_error "Este script deve ser executado como root ou com sudo"
        exit 1
    fi
    
    # Check Docker
    if ! command -v docker &> /dev/null; then
        log_error "Docker não encontrado. Por favor, instale o Docker."
        exit 1
    fi
    
    # Check Docker Compose
    if ! command -v docker-compose &> /dev/null; then
        log_error "Docker Compose não encontrado. Por favor, instale o Docker Compose."
        exit 1
    fi
    
    # Check deployment directory
    if [ ! -d "$DEPLOY_DIR" ]; then
        log_error "Diretório de deploy não encontrado: $DEPLOY_DIR"
        exit 1
    fi
    
    # Check environment file
    if [ ! -f "$DEPLOY_DIR/.env" ]; then
        log_error "Arquivo .env não encontrado em $DEPLOY_DIR"
        exit 1
    fi
    
    log_success "Pré-requisitos verificados!"
}

create_backup() {
    log_info "Criando backup..."
    
    BACKUP_TIMESTAMP=$(date +%Y%m%d_%H%M%S)
    BACKUP_PATH="$BACKUP_DIR/backup_$BACKUP_TIMESTAMP"
    
    mkdir -p "$BACKUP_PATH"
    
    # Backup database
    if docker-compose -f "$DEPLOY_DIR/$DOCKER_COMPOSE_FILE" ps postgres | grep -q "Up"; then
        log_info "Fazendo backup do banco de dados..."
        docker-compose -f "$DEPLOY_DIR/$DOCKER_COMPOSE_FILE" exec -T postgres pg_dump -U transcricao_user transcricao_prod | gzip > "$BACKUP_PATH/database_backup.sql.gz"
    fi
    
    # Backup uploaded files
    if [ -d "$DEPLOY_DIR/uploads" ]; then
        log_info "Fazendo backup dos arquivos..."
        tar -czf "$BACKUP_PATH/uploads_backup.tar.gz" -C "$DEPLOY_DIR" uploads/
    fi
    
    # Backup configuration files
    log_info "Fazendo backup das configurações..."
    cp "$DEPLOY_DIR/.env" "$BACKUP_PATH/"
    cp "$DEPLOY_DIR/$DOCKER_COMPOSE_FILE" "$BACKUP_PATH/"
    
    # Create backup info
    cat > "$BACKUP_PATH/backup_info.txt" << EOF
Backup criado em: $(date)
Versão anterior: $(docker-compose -f "$DEPLOY_DIR/$DOCKER_COMPOSE_FILE" images --format "table {{.Repository}}:{{.Tag}}" 2>/dev/null || echo "unknown")
Comando para restaurar:
  - Database: gunzip -c database_backup.sql.gz | docker-compose -f $DOCKER_COMPOSE_FILE exec -T postgres psql -U transcricao_user -d transcricao_prod
  - Uploads: tar -xzf uploads_backup.tar.gz -C $DEPLOY_DIR
EOF
    
    # Keep only last 7 days of backups
    find "$BACKUP_DIR" -name "backup_*" -type d -mtime +7 -exec rm -rf {} \; 2>/dev/null || true
    
    log_success "Backup criado em: $BACKUP_PATH"
}

pull_latest_images() {
    log_info "Baixando imagens mais recentes..."
    
    cd "$DEPLOY_DIR"
    
    # Pull all images
    docker-compose -f "$DOCKER_COMPOSE_FILE" pull
    
    log_success "Imagens atualizadas!"
}

stop_services() {
    log_info "Parando serviços..."
    
    cd "$DEPLOY_DIR"
    
    # Graceful shutdown
    docker-compose -f "$DOCKER_COMPOSE_FILE" stop
    
    # Wait for containers to stop
    sleep 10
    
    log_success "Serviços parados!"
}

update_configuration() {
    log_info "Atualizando configurações..."
    
    # Update SSL certificates if needed
    if [ -f "/etc/letsencrypt/live/transcricao.suaempresa.com/fullchain.pem" ]; then
        log_info "Atualizando certificados SSL..."
        cp /etc/letsencrypt/live/transcricao.suaempresa.com/fullchain.pem "$DEPLOY_DIR/ssl/cert.pem"
        cp /etc/letsencrypt/live/transcricao.suaempresa.com/privkey.pem "$DEPLOY_DIR/ssl/key.pem"
        chmod 600 "$DEPLOY_DIR/ssl/"*.pem
    fi
    
    # Update nginx configuration if new version exists
    if [ -f "$DEPLOY_DIR/nginx/nginx.prod.conf.new" ]; then
        log_info "Atualizando configuração do Nginx..."
        mv "$DEPLOY_DIR/nginx/nginx.prod.conf" "$DEPLOY_DIR/nginx/nginx.prod.conf.old"
        mv "$DEPLOY_DIR/nginx/nginx.prod.conf.new" "$DEPLOY_DIR/nginx/nginx.prod.conf"
    fi
    
    log_success "Configurações atualizadas!"
}

start_services() {
    log_info "Iniciando serviços..."
    
    cd "$DEPLOY_DIR"
    
    # Start services
    docker-compose -f "$DOCKER_COMPOSE_FILE" up -d
    
    log_success "Serviços iniciados!"
}

run_migrations() {
    log_info "Executando migrações do banco de dados..."
    
    cd "$DEPLOY_DIR"
    
    # Wait for database to be ready
    sleep 30
    
    # Run migrations (if backend supports it)
    if docker-compose -f "$DOCKER_COMPOSE_FILE" exec -T backend java -jar app.jar --migrate 2>/dev/null; then
        log_success "Migrações executadas!"
    else
        log_warning "Migrações não disponíveis ou já aplicadas"
    fi
}

health_check() {
    log_info "Verificando saúde dos serviços..."
    
    local checks=0
    local success=false
    
    while [ $checks -lt $MAX_HEALTH_CHECKS ]; do
        checks=$((checks + 1))
        
        log_info "Health check $checks/$MAX_HEALTH_CHECKS..."
        
        # Check backend health
        if curl -f -s -m 10 "$HEALTH_CHECK_URL" > /dev/null 2>&1; then
            success=true
            break
        fi
        
        # Check if containers are running
        cd "$DEPLOY_DIR"
        if ! docker-compose -f "$DOCKER_COMPOSE_FILE" ps | grep -q "Up"; then
            log_error "Containers não estão rodando!"
            docker-compose -f "$DOCKER_COMPOSE_FILE" logs --tail=50
            return 1
        fi
        
        sleep $HEALTH_CHECK_INTERVAL
    done
    
    if [ "$success" = true ]; then
        log_success "Health check passou!"
        return 0
    else
        log_error "Health check falhou após $MAX_HEALTH_CHECKS tentativas"
        return 1
    fi
}

verify_deployment() {
    log_info "Verificando deployment..."
    
    cd "$DEPLOY_DIR"
    
    # Check all containers are running
    local failed_services=""
    
    while IFS= read -r service; do
        if ! docker-compose -f "$DOCKER_COMPOSE_FILE" ps "$service" | grep -q "Up"; then
            failed_services="$failed_services $service"
        fi
    done < <(docker-compose -f "$DOCKER_COMPOSE_FILE" config --services)
    
    if [ -n "$failed_services" ]; then
        log_error "Serviços com falha:$failed_services"
        return 1
    fi
    
    # Test frontend
    if ! curl -f -s -m 10 "https://transcricao.suaempresa.com" > /dev/null 2>&1; then
        log_error "Frontend não está respondendo"
        return 1
    fi
    
    # Test API endpoints
    if ! curl -f -s -m 10 "https://transcricao.suaempresa.com/api/audio/formatos-suportados" > /dev/null 2>&1; then
        log_error "API não está respondendo"
        return 1
    fi
    
    log_success "Deployment verificado com sucesso!"
}

cleanup_old_images() {
    log_info "Limpando imagens antigas..."
    
    # Remove unused images
    docker image prune -f
    
    # Remove old versions (keep last 3)
    docker images --format "table {{.Repository}}:{{.Tag}}" | grep "$PROJECT_NAME" | tail -n +4 | while read line; do
        docker rmi "$line" 2>/dev/null || true
    done
    
    log_success "Limpeza concluída!"
}

rollback() {
    log_error "Iniciando rollback..."
    
    cd "$DEPLOY_DIR"
    
    # Stop current services
    docker-compose -f "$DOCKER_COMPOSE_FILE" stop
    
    # Find latest backup
    LATEST_BACKUP=$(find "$BACKUP_DIR" -name "backup_*" -type d | sort -r | head -n 1)
    
    if [ -z "$LATEST_BACKUP" ]; then
        log_error "Nenhum backup encontrado para rollback!"
        return 1
    fi
    
    log_info "Fazendo rollback para: $LATEST_BACKUP"
    
    # Restore configuration
    cp "$LATEST_BACKUP/.env" "$DEPLOY_DIR/"
    cp "$LATEST_BACKUP/$DOCKER_COMPOSE_FILE" "$DEPLOY_DIR/"
    
    # Restore database if exists
    if [ -f "$LATEST_BACKUP/database_backup.sql.gz" ]; then
        log_info "Restaurando banco de dados..."
        docker-compose -f "$DOCKER_COMPOSE_FILE" up -d postgres
        sleep 30
        gunzip -c "$LATEST_BACKUP/database_backup.sql.gz" | docker-compose -f "$DOCKER_COMPOSE_FILE" exec -T postgres psql -U transcricao_user -d transcricao_prod
    fi
    
    # Restore uploads if exists
    if [ -f "$LATEST_BACKUP/uploads_backup.tar.gz" ]; then
        log_info "Restaurando arquivos..."
        tar -xzf "$LATEST_BACKUP/uploads_backup.tar.gz" -C "$DEPLOY_DIR"
    fi
    
    # Restart all services
    docker-compose -f "$DOCKER_COMPOSE_FILE" up -d
    
    log_success "Rollback concluído!"
}

send_notification() {
    local status=$1
    local message=$2
    
    # Send to Slack (if configured)
    if [ -n "$SLACK_WEBHOOK_URL" ]; then
        curl -X POST -H 'Content-type: application/json' \
            --data "{\"text\":\"Deploy $PROJECT_NAME: $status - $message\"}" \
            "$SLACK_WEBHOOK_URL" 2>/dev/null || true
    fi
    
    # Send email (if configured)
    if [ -n "$NOTIFICATION_EMAIL" ]; then
        echo "$message" | mail -s "Deploy $PROJECT_NAME: $status" "$NOTIFICATION_EMAIL" 2>/dev/null || true
    fi
}

print_deployment_info() {
    log_info "=== INFORMAÇÕES DO DEPLOYMENT ==="
    echo "Data: $(date)"
    echo "Usuário: $(whoami)"
    echo "Host: $(hostname)"
    echo ""
    echo "Versões dos serviços:"
    
    cd "$DEPLOY_DIR"
    docker-compose -f "$DOCKER_COMPOSE_FILE" images --format "table {{.Service}}\t{{.Repository}}:{{.Tag}}"
    
    echo ""
    echo "URLs:"
    echo "  - Frontend: https://transcricao.suaempresa.com"
    echo "  - API: https://transcricao.suaempresa.com/api"
    echo "  - Docs: https://transcricao.suaempresa.com/api/swagger-ui.html"
    echo ""
    log_success "Deployment concluído com sucesso!"
}

# Main deployment function
main() {
    local start_time=$(date +%s)
    
    log_info "Iniciando deployment..."
    
    # Parse command line arguments
    while [[ $# -gt 0 ]]; do
        case $1 in
            --skip-backup)
                SKIP_BACKUP=true
                shift
                ;;
            --skip-health-check)
                SKIP_HEALTH_CHECK=true
                shift
                ;;
            --rollback)
                rollback
                exit 0
                ;;
            --dry-run)
                DRY_RUN=true
                shift
                ;;
            *)
                log_error "Argumento desconhecido: $1"
                exit 1
                ;;
        esac
    done
    
    if [ "$DRY_RUN" = true ]; then
        log_info "Modo dry-run ativado - nenhuma alteração será feita"
        return 0
    fi
    
    # Execute deployment steps
    check_prerequisites
    
    if [ "$SKIP_BACKUP" != true ]; then
        create_backup
    fi
    
    pull_latest_images
    stop_services
    update_configuration
    start_services
    run_migrations
    
    if [ "$SKIP_HEALTH_CHECK" != true ]; then
        if ! health_check; then
            log_error "Health check falhou - iniciando rollback automático"
            rollback
            send_notification "FAILED" "Deploy falhou - rollback executado"
            exit 1
        fi
    fi
    
    if ! verify_deployment; then
        log_error "Verificação do deployment falhou - iniciando rollback automático"
        rollback
        send_notification "FAILED" "Verificação falhou - rollback executado"
        exit 1
    fi
    
    cleanup_old_images
    print_deployment_info
    
    local end_time=$(date +%s)
    local duration=$((end_time - start_time))
    
    send_notification "SUCCESS" "Deploy concluído com sucesso em ${duration}s"
}

# Error handling
trap 'log_error "Deploy falhou na linha $LINENO"; rollback' ERR

# Run main function
main "$@"
