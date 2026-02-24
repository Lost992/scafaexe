# SQL Server Express 2025 Setup Guide

คู่มือการใช้งาน SQL Server Express 2025 สำหรับการทดสอบระบบ SCADA LINKER

## 📋 Overview

SQL Server Express 2025 ถูกแยกออกมาเป็น optional service ใน `sqlserver/docker-compose.yml` เพื่อใช้สำหรับการทดสอบระบบ โดยไม่จำเป็นต้องรันใน production environment

## 🚀 Quick Start

### Start with SQL Server

```bash
# Start all services including SQL Server
docker-compose -f docker-compose.yml -f sqlserver/docker-compose.yml up -d

# View SQL Server logs
docker-compose logs -f sqlserver

# Check SQL Server status
docker-compose ps sqlserver
```

### Start without SQL Server (Default)

```bash
# Start only main services (no SQL Server)
docker-compose up -d
```

## 🔧 Configuration

### Default SQL Server Settings

- **Host:** `sqlserver` (container name)
- **Port:** `1433`
- **Username:** `sa`
- **Password:** `ScadaLinker@2025!` (⚠️ Change in production!)
- **Database:** `SCADA_Linker`
- **Edition:** Express (Free)
- **Memory Limit:** 2GB

### Connection String Examples

**From API Container:**
```
Server=sqlserver,1433;Database=SCADA_Linker;User Id=sa;Password=ScadaLinker@2025!;TrustServerCertificate=yes;
```

**From Host Machine:**
```
Server=localhost,1433;Database=SCADA_Linker;User Id=sa;Password=ScadaLinker@2025!;TrustServerCertificate=yes;
```

**Using pymssql:**
```python
import pymssql
conn = pymssql.connect(
    server='sqlserver',  # or 'localhost' from host
    port=1433,
    user='sa',
    password='ScadaLinker@2025!',
    database='SCADA_Linker'
)
```

## 🗄️ Database Initialization

### Automatic Initialization

SQL Server จะสร้าง database `SCADA_Linker` อัตโนมัติเมื่อ container เริ่มต้น

Scripts ใน `scripts/init/` จะถูกรันอัตโนมัติ:
- `ms_create_script.sql` - Database schema
- `99-log-management.sql` - Log management configuration

### Manual Initialization

```bash
# Connect to SQL Server container
docker-compose exec sqlserver /opt/mssql-tools/bin/sqlcmd \
  -S localhost -U sa -P "ScadaLinker@2025!" \
  -Q "CREATE DATABASE SCADA_Linker"

# Run schema script
docker-compose exec sqlserver /opt/mssql-tools/bin/sqlcmd \
  -S localhost -U sa -P "ScadaLinker@2025!" \
  -d SCADA_Linker \
  -i /docker-entrypoint-initdb.d/ms_create_script.sql
```

## 🔍 Testing Connection

### Test from Host Machine

```bash
# Using sqlcmd (if installed)
sqlcmd -S localhost,1433 -U sa -P "ScadaLinker@2025!" -Q "SELECT @@VERSION"

# Using Docker exec
docker-compose exec sqlserver /opt/mssql-tools/bin/sqlcmd \
  -S localhost -U sa -P "ScadaLinker@2025!" \
  -Q "SELECT @@VERSION"

# Using test script
./sqlserver/test-connection.sh
```

### Test from API Container

```bash
# Run test script
./sqlserver/test-connection.sh

# Or manually
docker-compose exec api python3 -c "
import pymssql
conn = pymssql.connect(
    server='sqlserver',
    port=1433,
    user='sa',
    password='ScadaLinker@2025!',
    database='SCADA_Linker'
)
print('Connection successful!')
conn.close()
"
```

## 📊 Access SQL Server

### Using Azure Data Studio

1. Download Azure Data Studio: https://aka.ms/azuredatastudio
2. Connect with:
   - **Server:** `localhost,1433`
   - **Authentication:** SQL Login
   - **Username:** `sa`
   - **Password:** `ScadaLinker@2025!`
   - **Database:** `SCADA_Linker`

### Using SQL Server Management Studio (SSMS)

1. Download SSMS: https://aka.ms/ssmsfullsetup
2. Connect with:
   - **Server name:** `localhost,1433`
   - **Authentication:** SQL Server Authentication
   - **Login:** `sa`
   - **Password:** `ScadaLinker@2025!`

### Using Command Line

```bash
# Connect to SQL Server container
docker-compose exec sqlserver /opt/mssql-tools/bin/sqlcmd \
  -S localhost -U sa -P "ScadaLinker@2025!" \
  -d SCADA_Linker

# Then run SQL commands
SELECT * FROM INFORMATION_SCHEMA.TABLES;
GO
```

## 📊 Log File Management (ป้องกัน Log บวม)

SQL Server log files สามารถบวมได้อย่างรวดเร็ว ระบบได้ตั้งค่าการจัดการ logs อัตโนมัติ:

### Automatic Log Management

1. **Recovery Model:** ตั้งเป็น `SIMPLE` (ลด log growth)
2. **Auto-Shrink:** เปิดใช้งาน (shrink logs อัตโนมัติ)
3. **Max Log Size:** จำกัดที่ 512MB
4. **Log Growth:** 64MB per growth

### Manual Log Shrinking

```bash
# Shrink log files manually
./sqlserver/shrink-logs.sh

# Or using Docker exec
docker-compose exec sqlserver /opt/mssql-tools/bin/sqlcmd \
  -S localhost -U sa -P "ScadaLinker@2025!" \
  -d SCADA_Linker \
  -Q "DBCC SHRINKFILE (SCADA_Linker_log, 64)"
```

### Scheduled Log Maintenance (Recommended)

สร้าง cron job หรือ scheduled task เพื่อ shrink logs เป็นระยะ:

**Linux/macOS (crontab):**
```bash
# Edit crontab
crontab -e

# Add this line to shrink logs daily at 2 AM
0 2 * * * cd /path/to/project && ./sqlserver/shrink-logs.sh >> /var/log/sqlserver-shrink.log 2>&1
```

**Windows (Task Scheduler):**
- Create a scheduled task to run `sqlserver/shrink-logs.sh` daily

### Check Log File Size

```bash
# Check current log file sizes
docker-compose exec sqlserver /opt/mssql-tools/bin/sqlcmd \
  -S localhost -U sa -P "ScadaLinker@2025!" \
  -d SCADA_Linker \
  -Q "DBCC SQLPERF(LOGSPACE)"
```

### Log Management Scripts

- `scripts/log-management.sql` - Initial log configuration
- `scripts/maintenance-job.sql` - SQL Server Agent job for automatic maintenance
- `shrink-logs.sh` - Manual log shrinking script

### Best Practices

1. **Regular Shrinking:** Run `shrink-logs.sh` daily or weekly
2. **Monitor Log Size:** Check log file size regularly
3. **Backup Before Shrinking:** Always backup before major operations
4. **Use SIMPLE Recovery:** For testing/development (not for production with point-in-time recovery needs)

## 🔐 Security Notes

⚠️ **Important for Production:**

1. **Change Default Password:**
   ```yaml
   environment:
     - MSSQL_SA_PASSWORD=YourStrongPassword123!
   ```

2. **Use Environment Variables:**
   ```bash
   # Create .env file
   echo "MSSQL_SA_PASSWORD=YourStrongPassword123!" > .env
   ```

3. **Restrict Network Access:**
   - Don't expose port 1433 to public
   - Use Docker network only
   - Remove port mapping in production

4. **Enable Encryption:**
   - SQL Server 2025 uses TLS by default
   - Use `TrustServerCertificate=yes` only for testing

## 💾 Data Persistence

SQL Server data ถูกเก็บใน Docker volume `sqlserver_data`:

```bash
# View volumes
docker volume inspect scada-linker-sqlserver-data
docker volume inspect scada-linker-sqlserver-logs
docker volume inspect scada-linker-sqlserver-backup

# Backup data
docker run --rm \
  -v scada-linker-sqlserver-data:/data \
  -v $(pwd):/backup \
  alpine tar czf /backup/sqlserver_backup.tar.gz /data

# Restore data
docker run --rm \
  -v scada-linker-sqlserver-data:/data \
  -v $(pwd):/backup \
  alpine tar xzf /backup/sqlserver_backup.tar.gz -C /data
```

### Volume Management

- **sqlserver_data:** Database files (MDF, NDF)
- **sqlserver_logs:** SQL Server log files (separate volume for easier management)
- **sqlserver_backup:** Backup files (if using SQL Server backup)

## 🛠️ Troubleshooting

### SQL Server Won't Start

```bash
# Check logs
docker-compose logs sqlserver

# Check if port is in use
lsof -i :1433

# Restart service
docker-compose restart sqlserver
```

### Connection Refused

```bash
# Check if SQL Server is running
docker-compose ps sqlserver

# Check network connectivity
docker-compose exec api ping sqlserver

# Test connection from container
docker-compose exec sqlserver /opt/mssql-tools/bin/sqlcmd \
  -S localhost -U sa -P "ScadaLinker@2025!" \
  -Q "SELECT 1"
```

### Password Issues

```bash
# Reset SA password
docker-compose exec sqlserver /opt/mssql-tools/bin/sqlcmd \
  -S localhost -U sa -P "ScadaLinker@2025!" \
  -Q "ALTER LOGIN sa WITH PASSWORD='NewPassword123!'"
```

### Performance Issues

SQL Server Express มีข้อจำกัด:
- **Max Memory:** 2GB (configurable)
- **Max Database Size:** 10GB
- **Max CPUs:** 4 cores

ปรับ memory limit ใน `docker-compose.yml`:

```yaml
environment:
  - MSSQL_MEMORY_LIMIT_MB=4096
  - MSSQL_MAX_MEMORY_MB=4096
```

## 📝 Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `ACCEPT_EULA` | `Y` | Accept SQL Server EULA |
| `MSSQL_SA_PASSWORD` | `ScadaLinker@2025!` | SA password |
| `MSSQL_PID` | `Express` | Edition (Express/Developer/Standard) |
| `MSSQL_AGENT_ENABLED` | `true` | Enable SQL Server Agent |
| `MSSQL_COLLATION` | `SQL_Latin1_General_CP1_CI_AS` | Database collation |
| `MSSQL_MEMORY_LIMIT_MB` | `2048` | Memory limit |
| `MSSQL_MAX_MEMORY_MB` | `2048` | Max memory |

## 🔗 Integration with SCADA LINKER

### Update API Configuration

ใน Web UI (Settings page):
- **Server Address:** `sqlserver` (from API container) หรือ `localhost` (from host)
- **Port:** `1433`
- **Database Name:** `SCADA_Linker`
- **Username:** `sa`
- **Password:** `ScadaLinker@2025!`
- **SQL Version:** `SQL Server 2025`

### Connection Manager

API จะใช้ connection settings จาก SQLite database (`config/scada_linker_v1.db`) หรือ environment variables:

```bash
# Set environment variables
export SQL_SERVER_HOST=sqlserver
export SQL_SERVER_PORT=1433
export SQL_SERVER_USER=sa
export SQL_SERVER_PASSWORD=ScadaLinker@2025!
export SQL_SERVER_DATABASE=SCADA_Linker
```

## 📁 Directory Structure

```
sqlserver/
├── docker-compose.yml          # SQL Server service configuration
├── README.md                    # This file
├── test-connection.sh           # Test connection script
├── shrink-logs.sh              # Log shrinking script
└── scripts/
    ├── init/                    # Initialization scripts
    │   └── ms_create_script.sql
    ├── log-management.sql      # Log management configuration
    └── maintenance-job.sql     # SQL Server Agent job
```

## 📚 Additional Resources

- [SQL Server 2025 Documentation](https://learn.microsoft.com/en-us/sql/sql-server/)
- [SQL Server on Linux](https://learn.microsoft.com/en-us/sql/linux/)
- [Docker Hub - SQL Server](https://hub.docker.com/_/microsoft-mssql-server)
- [ODBC Driver for SQL Server](https://learn.microsoft.com/en-us/sql/connect/odbc/)
