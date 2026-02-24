#!/bin/bash
# Script to shrink SQL Server log files
# Run this periodically to prevent log file growth
# Usage: ./shrink-logs.sh (run from project root)

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

echo "=========================================="
echo "SQL Server Log File Management"
echo "=========================================="

# Configuration
SQL_SERVER_CONTAINER="scada-linker-sqlserver"
SA_PASSWORD="${MSSQL_SA_PASSWORD:-ScadaLinker@2025!}"
DATABASE="SCADA_Linker"

cd "$PROJECT_ROOT"

# Check if container is running
if ! docker ps | grep -q "$SQL_SERVER_CONTAINER"; then
    echo "❌ SQL Server container is not running!"
    echo "   Start it with: docker-compose -f docker-compose.yml -f sqlserver/docker-compose.yml up -d sqlserver"
    exit 1
fi

echo "✓ SQL Server container is running"
echo ""

# Shrink log file
echo "Shrinking log file for database: $DATABASE"
docker exec "$SQL_SERVER_CONTAINER" /opt/mssql-tools/bin/sqlcmd \
    -S localhost \
    -U sa \
    -P "$SA_PASSWORD" \
    -d "$DATABASE" \
    -Q "
USE [$DATABASE];
GO

-- Check current log file size
DBCC SQLPERF(LOGSPACE);
GO

-- Shrink log file to 64MB
DBCC SHRINKFILE ([$DATABASE]_log, 64);
GO

-- Check log file size after shrink
DBCC SQLPERF(LOGSPACE);
GO
"

if [ $? -eq 0 ]; then
    echo ""
    echo "✓ Log file shrunk successfully!"
else
    echo ""
    echo "❌ Failed to shrink log file"
    exit 1
fi

# Display current database file sizes
echo ""
echo "Current database file sizes:"
docker exec "$SQL_SERVER_CONTAINER" /opt/mssql-tools/bin/sqlcmd \
    -S localhost \
    -U sa \
    -P "$SA_PASSWORD" \
    -d "$DATABASE" \
    -Q "
SELECT 
    name AS [File Name],
    type_desc AS [Type],
    CAST(size * 8.0 / 1024 AS DECIMAL(10,2)) AS [Size (MB)],
    CAST(max_size * 8.0 / 1024 AS DECIMAL(10,2)) AS [Max Size (MB)]
FROM sys.database_files;
GO
"

echo ""
echo "=========================================="
echo "Log management completed!"
echo "=========================================="

