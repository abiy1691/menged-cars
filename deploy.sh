#!/bin/bash

# Menged Cars Production Deployment Script
# This script handles the complete deployment process for the Menged Cars application

set -e  # Exit on any error

# Configuration
PROJECT_NAME="menged-cars"
DOCKER_COMPOSE_FILE="docker-compose.prod.yml"
BACKUP_DIR="./backups"
LOG_FILE="./deployment.log"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Logging function
log() {
    echo -e "${BLUE}[$(date +'%Y-%m-%d %H:%M:%S')]${NC} $1" | tee -a "$LOG_FILE"
}

error() {
    echo -e "${RED}[ERROR]${NC} $1" | tee -a "$LOG_FILE"
    exit 1
}

warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1" | tee -a "$LOG_FILE"
}

success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1" | tee -a "$LOG_FILE"
}

# Check prerequisites
check_prerequisites() {
    log "Checking prerequisites..."
    
    # Check if Docker is installed
    if ! command -v docker &> /dev/null; then
        error "Docker is not installed. Please install Docker first."
    fi
    
    # Check if Docker Compose is installed
    if ! command -v docker-compose &> /dev/null; then
        error "Docker Compose is not installed. Please install Docker Compose first."
    fi
    
    # Check if required files exist
    if [ ! -f "$DOCKER_COMPOSE_FILE" ]; then
        error "Docker Compose file not found: $DOCKER_COMPOSE_FILE"
    fi
    
    if [ ! -f "backend/.env.production" ]; then
        error "Production environment file not found: backend/.env.production"
    fi
    
    if [ ! -f "frontend/.env.production" ]; then
        error "Frontend production environment file not found: frontend/.env.production"
    fi
    
    success "Prerequisites check passed"
}

# Create backup before deployment
create_backup() {
    log "Creating backup before deployment..."
    
    # Create backup directory if it doesn't exist
    mkdir -p "$BACKUP_DIR"
    
    # Create timestamp for backup
    TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
    BACKUP_NAME="pre_deployment_backup_$TIMESTAMP"
    
    # Check if MongoDB container is running
    if docker ps | grep -q "menged-cars-mongodb"; then
        log "Creating database backup..."
        
        # Create database backup
        docker exec menged-cars-mongodb mongodump --out "/tmp/$BACKUP_NAME"
        docker cp "menged-cars-mongodb:/tmp/$BACKUP_NAME" "$BACKUP_DIR/"
        
        success "Database backup created: $BACKUP_DIR/$BACKUP_NAME"
    else
        warning "MongoDB container not running, skipping database backup"
    fi
    
    # Backup current application files
    log "Creating application files backup..."
    tar -czf "$BACKUP_DIR/app_backup_$TIMESTAMP.tar.gz" \
        --exclude=node_modules \
        --exclude=.git \
        --exclude=logs \
        --exclude=backups \
        backend/ frontend/ docker-compose.prod.yml
    
    success "Application backup created: $BACKUP_DIR/app_backup_$TIMESTAMP.tar.gz"
}

# Build Docker images
build_images() {
    log "Building Docker images..."
    
    # Build frontend image
    log "Building frontend image..."
    docker build -f frontend/Dockerfile.prod -t "$PROJECT_NAME-frontend:latest" frontend/
    
    # Build backend image
    log "Building backend image..."
    docker build -f backend/Dockerfile.prod -t "$PROJECT_NAME-backend:latest" backend/
    
    success "Docker images built successfully"
}

# Deploy application
deploy() {
    log "Starting deployment..."
    
    # Pull latest images for third-party services
    log "Pulling third-party images..."
    docker-compose -f "$DOCKER_COMPOSE_FILE" pull mongodb redis nginx prometheus grafana elasticsearch logstash kibana
    
    # Stop existing containers gracefully
    log "Stopping existing containers..."
    docker-compose -f "$DOCKER_COMPOSE_FILE" down --timeout 30
    
    # Start new containers
    log "Starting new containers..."
    docker-compose -f "$DOCKER_COMPOSE_FILE" up -d
    
    # Wait for services to be ready
    log "Waiting for services to be ready..."
    sleep 30
    
    # Check service health
    check_health
    
    success "Deployment completed successfully"
}

# Check service health
check_health() {
    log "Checking service health..."
    
    # Check backend health
    for i in {1..30}; do
        if curl -f http://localhost:5000/api/health &> /dev/null; then
            success "Backend service is healthy"
            break
        fi
        
        if [ $i -eq 30 ]; then
            error "Backend service health check failed after 30 attempts"
        fi
        
        log "Waiting for backend service... (attempt $i/30)"
        sleep 2
    done
    
    # Check frontend health
    for i in {1..30}; do
        if curl -f http://localhost:80/health &> /dev/null; then
            success "Frontend service is healthy"
            break
        fi
        
        if [ $i -eq 30 ]; then
            error "Frontend service health check failed after 30 attempts"
        fi
        
        log "Waiting for frontend service... (attempt $i/30)"
        sleep 2
    done
    
    # Check database health
    if docker exec menged-cars-mongodb mongosh --eval "db.adminCommand('ping')" &> /dev/null; then
        success "Database service is healthy"
    else
        error "Database service health check failed"
    fi
    
    success "All services are healthy"
}

# Run database migrations/setup
setup_database() {
    log "Setting up database..."
    
    # Wait for MongoDB to be ready
    sleep 10
    
    # Create database indexes
    log "Creating database indexes..."
    docker exec menged-cars-backend node scripts/createIndexes.js
    
    success "Database setup completed"
}

# Clean up old Docker resources
cleanup() {
    log "Cleaning up old Docker resources..."
    
    # Remove unused images
    docker image prune -f
    
    # Remove unused volumes (be careful with this in production)
    # docker volume prune -f
    
    # Remove unused networks
    docker network prune -f
    
    success "Cleanup completed"
}

# Rollback function
rollback() {
    log "Rolling back deployment..."
    
    # Stop current containers
    docker-compose -f "$DOCKER_COMPOSE_FILE" down
    
    # Find latest backup
    LATEST_BACKUP=$(ls -t "$BACKUP_DIR"/pre_deployment_backup_* 2>/dev/null | head -n1)
    
    if [ -n "$LATEST_BACKUP" ]; then
        log "Restoring from backup: $LATEST_BACKUP"
        
        # Restore database backup
        docker-compose -f "$DOCKER_COMPOSE_FILE" up -d mongodb
        sleep 10
        
        docker cp "$LATEST_BACKUP" menged-cars-mongodb:/tmp/
        docker exec menged-cars-mongodb mongorestore --drop "/tmp/$(basename "$LATEST_BACKUP")"
        
        success "Rollback completed"
    else
        error "No backup found for rollback"
    fi
}

# Show deployment status
status() {
    log "Deployment Status:"
    echo "===================="
    
    # Show running containers
    echo "Running Containers:"
    docker-compose -f "$DOCKER_COMPOSE_FILE" ps
    
    echo ""
    echo "Service URLs:"
    echo "- Frontend: http://localhost:80"
    echo "- Backend API: http://localhost:5000"
    echo "- Grafana: http://localhost:3001"
    echo "- Kibana: http://localhost:5601"
    echo "- Prometheus: http://localhost:9090"
    
    echo ""
    echo "Logs location: $LOG_FILE"
}

# Show help
show_help() {
    echo "Menged Cars Deployment Script"
    echo "Usage: $0 [COMMAND]"
    echo ""
    echo "Commands:"
    echo "  deploy     - Full deployment (backup, build, deploy)"
    echo "  build      - Build Docker images only"
    echo "  start      - Start services"
    echo "  stop       - Stop services"
    echo "  restart    - Restart services"
    echo "  status     - Show deployment status"
    echo "  logs       - Show service logs"
    echo "  backup     - Create backup only"
    echo "  rollback   - Rollback to previous version"
    echo "  cleanup    - Clean up Docker resources"
    echo "  health     - Check service health"
    echo "  help       - Show this help message"
}

# Main script logic
case "${1:-deploy}" in
    "deploy")
        log "Starting full deployment process..."
        check_prerequisites
        create_backup
        build_images
        deploy
        setup_database
        cleanup
        status
        success "Full deployment completed successfully!"
        ;;
    "build")
        check_prerequisites
        build_images
        ;;
    "start")
        docker-compose -f "$DOCKER_COMPOSE_FILE" up -d
        success "Services started"
        ;;
    "stop")
        docker-compose -f "$DOCKER_COMPOSE_FILE" down
        success "Services stopped"
        ;;
    "restart")
        docker-compose -f "$DOCKER_COMPOSE_FILE" restart
        success "Services restarted"
        ;;
    "status")
        status
        ;;
    "logs")
        docker-compose -f "$DOCKER_COMPOSE_FILE" logs -f
        ;;
    "backup")
        create_backup
        ;;
    "rollback")
        rollback
        ;;
    "cleanup")
        cleanup
        ;;
    "health")
        check_health
        ;;
    "help")
        show_help
        ;;
    *)
        error "Unknown command: $1"
        show_help
        exit 1
        ;;
esac