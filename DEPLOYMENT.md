# Menged Cars - Production Deployment Guide

This guide covers the complete production deployment process for the Menged Cars marketplace application.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Environment Setup](#environment-setup)
3. [Configuration](#configuration)
4. [Deployment Process](#deployment-process)
5. [Monitoring and Maintenance](#monitoring-and-maintenance)
6. [Backup and Recovery](#backup-and-recovery)
7. [Troubleshooting](#troubleshooting)
8. [Security Considerations](#security-considerations)

## Prerequisites

### System Requirements

- **Operating System**: Linux (Ubuntu 20.04+ recommended) or Windows Server 2019+
- **RAM**: Minimum 8GB, Recommended 16GB+
- **Storage**: Minimum 100GB SSD
- **CPU**: Minimum 4 cores, Recommended 8+ cores
- **Network**: Stable internet connection with sufficient bandwidth

### Software Requirements

- **Docker**: Version 20.10+
- **Docker Compose**: Version 2.0+
- **Git**: For code deployment
- **curl**: For health checks
- **Node.js**: Version 18+ (for local development/testing)

### Domain and SSL

- Registered domain name (e.g., mengedcars.com)
- SSL certificate (Let's Encrypt recommended)
- DNS configuration pointing to your server

## Environment Setup

### 1. Server Preparation

```bash
# Update system packages
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Add user to docker group
sudo usermod -aG docker $USER
```

### 2. Clone Repository

```bash
git clone https://github.com/your-org/menged-cars.git
cd menged-cars
```

### 3. Create Directory Structure

```bash
# Create necessary directories
mkdir -p logs backups uploads ssl monitoring/grafana/provisioning
sudo chown -R $USER:$USER logs backups uploads
```

## Configuration

### 1. Backend Environment Configuration

Copy and configure the production environment file:

```bash
cp backend/.env.production backend/.env
```

Edit `backend/.env` with your production values:

```env
# Database
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/menged-cars-prod

# JWT Secrets (generate strong secrets)
JWT_SECRET=your-super-secure-jwt-secret-key-min-32-chars
JWT_REFRESH_SECRET=your-super-secure-refresh-secret-key-min-32-chars

# Domain Configuration
FRONTEND_URL=https://mengedcars.com
ALLOWED_ORIGINS=https://mengedcars.com,https://www.mengedcars.com

# Cloudinary Configuration
CLOUDINARY_CLOUD_NAME=your-cloudinary-cloud-name
CLOUDINARY_API_KEY=your-cloudinary-api-key
CLOUDINARY_API_SECRET=your-cloudinary-api-secret

# Email Configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_USER=your-production-email@gmail.com
EMAIL_PASS=your-app-specific-password
EMAIL_FROM=noreply@mengedcars.com

# External Services
SENTRY_DSN=your-sentry-dsn-for-error-tracking
```

### 2. Frontend Environment Configuration

Copy and configure the frontend environment file:

```bash
cp frontend/.env.production frontend/.env
```

Edit `frontend/.env` with your production values:

```env
# API Configuration
VITE_API_URL=https://api.mengedcars.com/api

# Domain Configuration
VITE_APP_URL=https://mengedcars.com

# Cloudinary Configuration
VITE_CLOUDINARY_CLOUD_NAME=your-cloudinary-cloud-name

# Analytics
VITE_GOOGLE_ANALYTICS_ID=G-XXXXXXXXXX
VITE_SENTRY_DSN=your-sentry-dsn-for-frontend-errors
```

### 3. Docker Compose Configuration

Create environment file for Docker Compose:

```bash
# Create .env file for docker-compose
cat > .env << EOF
MONGO_ROOT_USERNAME=admin
MONGO_ROOT_PASSWORD=your-secure-mongo-password
GRAFANA_ADMIN_USER=admin
GRAFANA_ADMIN_PASSWORD=your-secure-grafana-password
EOF
```

### 4. SSL Certificate Setup

For Let's Encrypt SSL certificate:

```bash
# Install certbot
sudo apt install certbot

# Generate SSL certificate
sudo certbot certonly --standalone -d mengedcars.com -d www.mengedcars.com

# Copy certificates to project directory
sudo cp /etc/letsencrypt/live/mengedcars.com/fullchain.pem ssl/mengedcars.crt
sudo cp /etc/letsencrypt/live/mengedcars.com/privkey.pem ssl/mengedcars.key
sudo chown $USER:$USER ssl/*
```

## Deployment Process

### Automated Deployment (Recommended)

#### Linux/macOS:
```bash
# Make deployment script executable
chmod +x deploy.sh

# Run full deployment
./deploy.sh deploy
```

#### Windows:
```cmd
# Run deployment script
deploy.bat deploy
```

### Manual Deployment Steps

If you prefer manual deployment:

#### 1. Build Images
```bash
# Build frontend image
docker build -f frontend/Dockerfile.prod -t menged-cars-frontend:latest frontend/

# Build backend image
docker build -f backend/Dockerfile.prod -t menged-cars-backend:latest backend/
```

#### 2. Start Services
```bash
# Start all services
docker-compose -f docker-compose.prod.yml up -d

# Check service status
docker-compose -f docker-compose.prod.yml ps
```

#### 3. Initialize Database
```bash
# Create database indexes
docker exec menged-cars-backend node scripts/createIndexes.js

# Verify database connection
docker exec menged-cars-mongodb mongosh --eval "db.adminCommand('ping')"
```

#### 4. Verify Deployment
```bash
# Check service health
curl -f http://localhost:5000/api/health
curl -f http://localhost:80/health

# Check logs
docker-compose -f docker-compose.prod.yml logs -f
```

## Monitoring and Maintenance

### Service URLs

After successful deployment, access these services:

- **Application**: https://mengedcars.com
- **API**: https://api.mengedcars.com/api
- **Grafana Dashboard**: http://your-server:3001
- **Kibana Logs**: http://your-server:5601
- **Prometheus Metrics**: http://your-server:9090

### Health Monitoring

```bash
# Check all service health
./deploy.sh health

# View service status
./deploy.sh status

# View logs
./deploy.sh logs
```

### Performance Monitoring

Access Grafana dashboard at `http://your-server:3001`:
- Default credentials: admin / (password from .env file)
- Import pre-configured dashboards for application metrics
- Set up alerts for critical metrics

### Log Management

Access Kibana at `http://your-server:5601`:
- View application logs in real-time
- Set up log-based alerts
- Create custom dashboards for log analysis

## Backup and Recovery

### Automated Backups

Backups are automatically created:
- **Schedule**: Daily at 2:00 AM (configurable)
- **Retention**: 30 days (configurable)
- **Location**: `./backups` directory

### Manual Backup

```bash
# Create manual backup
./deploy.sh backup

# List available backups
node backend/scripts/backup.js list
```

### Database Restore

```bash
# Restore from specific backup
node backend/scripts/backup.js restore /path/to/backup.tar.gz

# Restore with options
node backend/scripts/backup.js restore /path/to/backup.tar.gz --drop-database
```

### Application Rollback

```bash
# Rollback to previous version
./deploy.sh rollback
```

## Troubleshooting

### Common Issues

#### 1. Service Won't Start
```bash
# Check container logs
docker-compose -f docker-compose.prod.yml logs [service-name]

# Check system resources
docker system df
free -h
df -h
```

#### 2. Database Connection Issues
```bash
# Check MongoDB logs
docker logs menged-cars-mongodb

# Test database connection
docker exec menged-cars-mongodb mongosh --eval "db.adminCommand('ping')"

# Check network connectivity
docker network ls
docker network inspect menged-cars_menged-cars-network
```

#### 3. SSL Certificate Issues
```bash
# Check certificate validity
openssl x509 -in ssl/mengedcars.crt -text -noout

# Renew Let's Encrypt certificate
sudo certbot renew
```

#### 4. Performance Issues
```bash
# Check resource usage
docker stats

# Check application metrics
curl http://localhost:5000/api/performance/summary

# Check cache statistics
curl http://localhost:5000/api/cache/stats
```

### Log Locations

- **Application Logs**: `./logs/`
- **Docker Logs**: `docker logs [container-name]`
- **Nginx Logs**: `./nginx/logs/`
- **Database Logs**: `docker logs menged-cars-mongodb`

## Security Considerations

### 1. Environment Variables
- Never commit `.env` files to version control
- Use strong, unique passwords for all services
- Rotate secrets regularly

### 2. Network Security
- Configure firewall to allow only necessary ports
- Use VPN for administrative access
- Enable fail2ban for SSH protection

### 3. SSL/TLS
- Use strong SSL certificates
- Enable HSTS headers
- Configure secure cipher suites

### 4. Database Security
- Use strong MongoDB credentials
- Enable MongoDB authentication
- Restrict database network access

### 5. Container Security
- Run containers as non-root users
- Keep base images updated
- Scan images for vulnerabilities

### 6. Monitoring and Alerting
- Set up security event monitoring
- Configure alerts for suspicious activities
- Regular security audits

## Maintenance Tasks

### Daily
- Monitor service health
- Check error logs
- Verify backup completion

### Weekly
- Review performance metrics
- Update security patches
- Clean up old logs and backups

### Monthly
- Security audit
- Performance optimization review
- Dependency updates

### Quarterly
- Full system backup test
- Disaster recovery drill
- Security penetration testing

## Support and Documentation

For additional support:
- **Technical Documentation**: `/docs` directory
- **API Documentation**: `https://api.mengedcars.com/api/docs`
- **Issue Tracking**: GitHub Issues
- **Emergency Contact**: [Your emergency contact information]

---

**Note**: This deployment guide assumes a production environment. Always test deployments in a staging environment first.