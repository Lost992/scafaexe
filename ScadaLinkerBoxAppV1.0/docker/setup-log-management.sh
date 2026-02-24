#!/bin/bash
# Setup SQL Server log management after container starts
# This script configures database to prevent log file bloat

echo "=========================================="
echo "Setting up SQL Server Log Management"
echo "=========================================="

SQL_SERVER_CONTAINER="scada-linker-sqlserver"
SA_PASSWORD="${MSSQL_SA_PASSWORD:-ScadaLinker@2025!}"
DATABASE="SCADA_Linker"

# Wait for SQL Server to be ready
echo "Waiting for SQL Server to be ready..."
sleep 10

# Check if container is running
if ! docker ps | grep -q "$SQL_SERVER_CONTAINER"; then
    echo "❌ SQL Server container is not running!"
    exit 1
fi

# Wait for database to be created
echo "Waiting for database to be created..."
for i in {1..30}; do
    if docker exec "$SQL_SERVER_CONTAINER" /opt/mssql-tools/bin/sqlcmd \
        -S localhost -U sa -P "$SA_PASSWORD" \
        -Q "SELECT 1 FROM sys.databases WHERE name = '$DATABASE'" 2>/dev/null | grep -q "1"; then
        echo "✓ Database found"
        break
    fi
    sleep 2
done

# Run log management script
echo "Applying log management configuration..."
docker exec "$SQL_SERVER_CONTAINER" /opt/mssql-tools/bin/sqlcmd \
    -S localhost \
    -U sa \
    -P "$SA_PASSWORD" \
    -d "$DATABASE" \
    -i /docker-entrypoint-initdb.d/99-log-management.sql

if [ $? -eq 0 ]; then
    echo "✓ Log management configured successfully!"
else
    echo "⚠ Warning: Log management script may have failed (database might not exist yet)"
    echo "   Run manually later with: ./docker/shrink-logs.sh"
fi

echo ""
echo "=========================================="
echo "Setup complete!"
echo "=========================================="

