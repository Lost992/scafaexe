#!/bin/bash
# Setup SQL Server Agent job for automatic log maintenance
# This creates a scheduled job to shrink logs daily

echo "=========================================="
echo "Setting up SQL Server Log Maintenance Job"
echo "=========================================="

SQL_SERVER_CONTAINER="scada-linker-sqlserver"
SA_PASSWORD="${MSSQL_SA_PASSWORD:-ScadaLinker@2025!}"
DATABASE="SCADA_Linker"

# Check if container is running
if ! docker ps | grep -q "$SQL_SERVER_CONTAINER"; then
    echo "❌ SQL Server container is not running!"
    echo "   Start it with: docker-compose -f docker-compose.yml -f docker-compose.test.yml up -d sqlserver"
    exit 1
fi

echo "✓ SQL Server container is running"
echo ""

# Wait for SQL Server Agent to be ready
echo "Waiting for SQL Server Agent..."
sleep 5

# Create maintenance job
echo "Creating log maintenance job..."
docker exec "$SQL_SERVER_CONTAINER" /opt/mssql-tools/bin/sqlcmd \
    -S localhost \
    -U sa \
    -P "$SA_PASSWORD" \
    -i /docker-entrypoint-initdb.d/sqlserver-maintenance-job.sql 2>/dev/null

if [ $? -eq 0 ]; then
    echo "✓ Maintenance job created successfully!"
    echo ""
    echo "Job Details:"
    echo "  - Name: SCADA_Linker_Log_Maintenance"
    echo "  - Schedule: Daily at 2:00 AM"
    echo "  - Action: Shrink log file if > 128MB"
else
    echo "⚠ Warning: Could not create maintenance job"
    echo "   SQL Server Agent might not be enabled"
    echo "   You can still use manual shrinking: ./docker/shrink-logs.sh"
fi

echo ""
echo "=========================================="
echo "Setup complete!"
echo "=========================================="

