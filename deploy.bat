@echo off
REM Menged Cars Production Deployment Script for Windows
REM This script handles the complete deployment process for the Menged Cars application

setlocal enabledelayedexpansion

REM Configuration
set PROJECT_NAME=menged-cars
set DOCKER_COMPOSE_FILE=docker-compose.prod.yml
set BACKUP_DIR=.\backups
set LOG_FILE=.\deployment.log

REM Create log file
echo [%date% %time%] Starting deployment script >> %LOG_FILE%

REM Function to log messages
:log
echo [%date% %time%] %~1
echo [%date% %time%] %~1 >> %LOG_FILE%
goto :eof

:error
echo [ERROR] %~1
echo [ERROR] %~1 >> %LOG_FILE%
exit /b 1

:success
echo [SUCCESS] %~1
echo [SUCCESS] %~1 >> %LOG_FILE%
goto :eof

REM Check prerequisites
:check_prerequisites
call :log "Checking prerequisites..."

REM Check if Docker is installed
docker --version >nul 2>&1
if errorlevel 1 (
    call :error "Docker is not installed. Please install Docker Desktop first."
    exit /b 1
)

REM Check if Docker Compose is installed
docker-compose --version >nul 2>&1
if errorlevel 1 (
    call :error "Docker Compose is not installed. Please install Docker Compose first."
    exit /b 1
)

REM Check if required files exist
if not exist "%DOCKER_COMPOSE_FILE%" (
    call :error "Docker Compose file not found: %DOCKER_COMPOSE_FILE%"
    exit /b 1
)

if not exist "backend\.env.production" (
    call :error "Production environment file not found: backend\.env.production"
    exit /b 1
)

if not exist "frontend\.env.production" (
    call :error "Frontend production environment file not found: frontend\.env.production"
    exit /b 1
)

call :success "Prerequisites check passed"
goto :eof

REM Create backup before deployment
:create_backup
call :log "Creating backup before deployment..."

REM Create backup directory if it doesn't exist
if not exist "%BACKUP_DIR%" mkdir "%BACKUP_DIR%"

REM Create timestamp for backup
for /f "tokens=2 delims==" %%a in ('wmic OS Get localdatetime /value') do set "dt=%%a"
set "YY=%dt:~2,2%" & set "YYYY=%dt:~0,4%" & set "MM=%dt:~4,2%" & set "DD=%dt:~6,2%"
set "HH=%dt:~8,2%" & set "Min=%dt:~10,2%" & set "Sec=%dt:~12,2%"
set "TIMESTAMP=%YYYY%%MM%%DD%_%HH%%Min%%Sec%"
set "BACKUP_NAME=pre_deployment_backup_%TIMESTAMP%"

REM Check if MongoDB container is running
docker ps | findstr "menged-cars-mongodb" >nul 2>&1
if not errorlevel 1 (
    call :log "Creating database backup..."
    
    REM Create database backup
    docker exec menged-cars-mongodb mongodump --out "/tmp/%BACKUP_NAME%"
    docker cp menged-cars-mongodb:/tmp/%BACKUP_NAME% "%BACKUP_DIR%\"
    
    call :success "Database backup created: %BACKUP_DIR%\%BACKUP_NAME%"
) else (
    call :log "MongoDB container not running, skipping database backup"
)

call :success "Backup process completed"
goto :eof

REM Build Docker images
:build_images
call :log "Building Docker images..."

REM Build frontend image
call :log "Building frontend image..."
docker build -f frontend\Dockerfile.prod -t "%PROJECT_NAME%-frontend:latest" frontend\

REM Build backend image
call :log "Building backend image..."
docker build -f backend\Dockerfile.prod -t "%PROJECT_NAME%-backend:latest" backend\

call :success "Docker images built successfully"
goto :eof

REM Deploy application
:deploy
call :log "Starting deployment..."

REM Pull latest images for third-party services
call :log "Pulling third-party images..."
docker-compose -f "%DOCKER_COMPOSE_FILE%" pull mongodb redis nginx prometheus grafana elasticsearch logstash kibana

REM Stop existing containers gracefully
call :log "Stopping existing containers..."
docker-compose -f "%DOCKER_COMPOSE_FILE%" down --timeout 30

REM Start new containers
call :log "Starting new containers..."
docker-compose -f "%DOCKER_COMPOSE_FILE%" up -d

REM Wait for services to be ready
call :log "Waiting for services to be ready..."
timeout /t 30 /nobreak >nul

REM Check service health
call :check_health

call :success "Deployment completed successfully"
goto :eof

REM Check service health
:check_health
call :log "Checking service health..."

REM Check backend health
set /a attempts=0
:backend_health_loop
set /a attempts+=1
curl -f http://localhost:5000/api/health >nul 2>&1
if not errorlevel 1 (
    call :success "Backend service is healthy"
    goto :frontend_health
)

if %attempts% geq 30 (
    call :error "Backend service health check failed after 30 attempts"
    exit /b 1
)

call :log "Waiting for backend service... (attempt %attempts%/30)"
timeout /t 2 /nobreak >nul
goto :backend_health_loop

:frontend_health
REM Check frontend health
set /a attempts=0
:frontend_health_loop
set /a attempts+=1
curl -f http://localhost:80/health >nul 2>&1
if not errorlevel 1 (
    call :success "Frontend service is healthy"
    goto :database_health
)

if %attempts% geq 30 (
    call :error "Frontend service health check failed after 30 attempts"
    exit /b 1
)

call :log "Waiting for frontend service... (attempt %attempts%/30)"
timeout /t 2 /nobreak >nul
goto :frontend_health_loop

:database_health
REM Check database health
docker exec menged-cars-mongodb mongosh --eval "db.adminCommand('ping')" >nul 2>&1
if not errorlevel 1 (
    call :success "Database service is healthy"
) else (
    call :error "Database service health check failed"
    exit /b 1
)

call :success "All services are healthy"
goto :eof

REM Setup database
:setup_database
call :log "Setting up database..."

REM Wait for MongoDB to be ready
timeout /t 10 /nobreak >nul

REM Create database indexes
call :log "Creating database indexes..."
docker exec menged-cars-backend node scripts/createIndexes.js

call :success "Database setup completed"
goto :eof

REM Show deployment status
:status
call :log "Deployment Status:"
echo ====================

echo Running Containers:
docker-compose -f "%DOCKER_COMPOSE_FILE%" ps

echo.
echo Service URLs:
echo - Frontend: http://localhost:80
echo - Backend API: http://localhost:5000
echo - Grafana: http://localhost:3001
echo - Kibana: http://localhost:5601
echo - Prometheus: http://localhost:9090

echo.
echo Logs location: %LOG_FILE%
goto :eof

REM Show help
:show_help
echo Menged Cars Deployment Script
echo Usage: %0 [COMMAND]
echo.
echo Commands:
echo   deploy     - Full deployment (backup, build, deploy)
echo   build      - Build Docker images only
echo   start      - Start services
echo   stop       - Stop services
echo   restart    - Restart services
echo   status     - Show deployment status
echo   logs       - Show service logs
echo   backup     - Create backup only
echo   health     - Check service health
echo   help       - Show this help message
goto :eof

REM Main script logic
if "%1"=="" set "1=deploy"

if "%1"=="deploy" (
    call :log "Starting full deployment process..."
    call :check_prerequisites
    if errorlevel 1 exit /b 1
    call :create_backup
    call :build_images
    if errorlevel 1 exit /b 1
    call :deploy
    if errorlevel 1 exit /b 1
    call :setup_database
    call :status
    call :success "Full deployment completed successfully!"
) else if "%1"=="build" (
    call :check_prerequisites
    if errorlevel 1 exit /b 1
    call :build_images
) else if "%1"=="start" (
    docker-compose -f "%DOCKER_COMPOSE_FILE%" up -d
    call :success "Services started"
) else if "%1"=="stop" (
    docker-compose -f "%DOCKER_COMPOSE_FILE%" down
    call :success "Services stopped"
) else if "%1"=="restart" (
    docker-compose -f "%DOCKER_COMPOSE_FILE%" restart
    call :success "Services restarted"
) else if "%1"=="status" (
    call :status
) else if "%1"=="logs" (
    docker-compose -f "%DOCKER_COMPOSE_FILE%" logs -f
) else if "%1"=="backup" (
    call :create_backup
) else if "%1"=="health" (
    call :check_health
) else if "%1"=="help" (
    call :show_help
) else (
    call :error "Unknown command: %1"
    call :show_help
    exit /b 1
)

endlocal