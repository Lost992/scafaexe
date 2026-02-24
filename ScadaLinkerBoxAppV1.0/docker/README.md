# Docker Setup Guide

คู่มือการใช้งาน Docker และ Docker Compose สำหรับ SCADA LINKER Platform

## 📋 Prerequisites

- Docker Desktop หรือ Docker Engine + Docker Compose
- Docker version 20.10+
- Docker Compose version 2.0+

## 🚀 Quick Start

### Development Mode (Without SQL Server)

```bash
# Start all services (default)
docker-compose up

# Start in background
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Development Mode (With SQL Server for Testing)

```bash
# Start all services including SQL Server Express 2025
docker-compose -f docker-compose.yml -f docker-compose.test.yml up -d

# View logs
docker-compose logs -f

# Test SQL Server connection
./docker/test-connection.sh

# Stop services
docker-compose -f docker-compose.yml -f docker-compose.test.yml down
```

### Production Mode

```bash
# Build and start production services
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d

# View logs
docker-compose -f docker-compose.yml -f docker-compose.prod.yml logs -f
```

**Note:** SQL Server Express is **NOT** included in production mode. Use your own SQL Server instance.

## 📦 Services

### 1. API Service (Backend)
- **Port:** 5000
- **Image:** Built from `api/Dockerfile`
- **Volumes:**
  - `./api` → `/app` (code)
  - `./config` → `/app/config` (database)
  - `./logs` → `/app/logs` (logs)

### 2. Frontend Service
- **Port:** 8081
- **Image:** Built from `webapp/frontend/Dockerfile`
- **Volumes:**
  - `./webapp/frontend` → `/app` (code)
  - `node_modules` (separate volume)

### 3. Nginx Reverse Proxy
- **Ports:** 80, 443
- **Image:** `nginx:alpine`
- **Config:** `nginx/scada-linker-docker.conf`

### 4. SQL Server Express 2025 (Optional - Testing Only)
- **Port:** 1433
- **Image:** `mcr.microsoft.com/mssql/server:2025-latest`
- **Database:** `SCADA_Linker`
- **Username:** `sa`
- **Password:** `ScadaLinker@2025!` (⚠️ Change in production!)
- **Volumes:**
  - `sqlserver_data` → `/var/opt/mssql` (persistent data)
- **Only included when using:** `docker-compose.test.yml`

ดูรายละเอียดเพิ่มเติมที่: [SQL_SERVER_SETUP.md](SQL_SERVER_SETUP.md)

## 🔧 Configuration

### Environment Variables

Create `.env` file in project root:

```env
# API Configuration
FLASK_ENV=development
JWT_SECRET=your-secret-key-here

# Frontend Configuration
VITE_API_URL=https://api.scada-linker.app

# Database
DB_PATH=/app/config/scada_linker_v1.db
```

### SSL Certificates

Certificates need to be copied to volumes:

```bash
# Copy certificates to volumes
docker cp webapp/frontend/certs/scada-linker.app.pem scada-linker-frontend:/app/certs/
docker cp api/certs/scada-linker.app.pem scada-linker-api:/app/certs/
```

Or mount them directly in `docker-compose.yml`:

```yaml
volumes:
  - ./webapp/frontend/certs:/app/certs:ro
```

## 🛠️ Common Commands

### Build Images

```bash
# Build all services
docker-compose build

# Build specific service
docker-compose build api
docker-compose build frontend
```

### View Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f api
docker-compose logs -f frontend
docker-compose logs -f nginx
```

### Execute Commands

```bash
# Run command in API container
docker-compose exec api python manage.py migrate

# Run command in Frontend container
docker-compose exec frontend npm install

# Access shell
docker-compose exec api bash
docker-compose exec frontend sh
```

### Restart Services

```bash
# Restart all
docker-compose restart

# Restart specific service
docker-compose restart api
```

### Clean Up

```bash
# Stop and remove containers
docker-compose down

# Remove volumes (⚠️ deletes data)
docker-compose down -v

# Remove images
docker-compose down --rmi all
```

## 🌐 Network Configuration

### Default Network

All services are connected via `scada-linker-network` bridge network.

### Access URLs

- **Frontend:** `https://scada-linker.app` (via Nginx)
- **Backend API:** `https://api.scada-linker.app` (via Nginx)
- **Direct API:** `https://localhost:5000`
- **Direct Frontend:** `https://localhost:8081`

### Dual LAN Support

For production with Dual LAN (OT/IT separation), you may need to:

1. Use host network mode for specific services
2. Configure Docker network bridges
3. Use network policies

Example:

```yaml
services:
  api:
    network_mode: "host"  # For direct hardware access
```

## 🔍 Troubleshooting

### Port Already in Use

```bash
# Check what's using the port
lsof -i :5000
lsof -i :8081
lsof -i :443

# Stop conflicting services or change ports in docker-compose.yml
```

### Certificate Errors

```bash
# Verify certificates exist
ls -la webapp/frontend/certs/
ls -la api/certs/

# Copy certificates to containers
docker cp webapp/frontend/certs scada-linker-frontend:/app/
docker cp api/certs scada-linker-api:/app/
```

### Database Issues

```bash
# Check database file permissions
ls -la config/scada_linker_v1.db

# Fix permissions
chmod 666 config/scada_linker_v1.db

# Or recreate database
docker-compose exec api python -c "from auth import init_auth_db; init_auth_db()"
```

### Container Won't Start

```bash
# Check logs
docker-compose logs api
docker-compose logs frontend

# Check container status
docker-compose ps

# Rebuild containers
docker-compose build --no-cache
docker-compose up
```

## 📝 Development Workflow

### 1. First Time Setup

```bash
# Clone repository
git clone <repo-url>
cd ScadaLinkerBoxAppV1.0

# Setup hosts file
sudo sh -c 'echo "127.0.0.1 scada-linker.app api.scada-linker.app" >> /etc/hosts'

# Generate SSL certificates
cd webapp/frontend/certs
mkcert -cert-file scada-linker.app.pem -key-file scada-linker.app-key.pem scada-linker.app api.scada-linker.app localhost 127.0.0.1
cp *.pem ../../api/certs/

# Start services
cd ../../..
docker-compose up
```

### 2. Daily Development

```bash
# Start services
docker-compose up -d

# View logs
docker-compose logs -f

# Make code changes (auto-reload enabled)

# Stop services
docker-compose down
```

### 3. Testing Changes

```bash
# Rebuild after dependency changes
docker-compose build api
docker-compose up -d api

# Restart service
docker-compose restart api
```

## 🚀 Production Deployment

### Build Production Images

```bash
docker-compose -f docker-compose.yml -f docker-compose.prod.yml build
```

### Deploy

```bash
# Start production services
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d

# Monitor
docker-compose -f docker-compose.yml -f docker-compose.prod.yml logs -f
```

### Backup

```bash
# Backup database
docker-compose exec api cp /app/config/scada_linker_v1.db /app/logs/backup_$(date +%Y%m%d).db

# Backup volumes
docker run --rm -v scada-linker_config:/data -v $(pwd):/backup alpine tar czf /backup/config_backup.tar.gz /data
```

## ⚠️ Important Notes

1. **Network Access:** For Dual LAN support, you may need host network mode or custom network configuration
2. **Hardware Access:** OPC drivers may require host network mode or device passthrough
3. **Performance:** Development mode uses volume mounts which may be slower than production builds
4. **Security:** Change default passwords and secrets in production
5. **SSL Certificates:** Use proper certificates in production (not mkcert)

## 📚 Additional Resources

- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [Nginx Docker Image](https://hub.docker.com/_/nginx)
- [SQL Server Setup Guide](SQL_SERVER_SETUP.md) 🗄️
- [SQL Server 2025 Documentation](https://learn.microsoft.com/en-us/sql/sql-server/)

