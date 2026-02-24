#!/bin/bash
# Initialize SQL Server with SCADA LINKER database schema
# This script runs inside the SQL Server container

echo "Waiting for SQL Server to start..."
sleep 30

echo "Initializing SCADA LINKER database..."

# Wait for SQL Server to be ready
until /opt/mssql-tools/bin/sqlcmd -S localhost -U sa -P "$MSSQL_SA_PASSWORD" -Q "SELECT 1" &> /dev/null
do
    echo "Waiting for SQL Server..."
    sleep 2
done

echo "SQL Server is ready!"

# Create database
/opt/mssql-tools/bin/sqlcmd -S localhost -U sa -P "$MSSQL_SA_PASSWORD" -Q "
IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = 'SCADA_Linker')
BEGIN
    CREATE DATABASE SCADA_Linker;
    PRINT 'Database SCADA_Linker created successfully';
END
ELSE
BEGIN
    PRINT 'Database SCADA_Linker already exists';
END
"

# Run initialization scripts if they exist
if [ -d "/docker-entrypoint-initdb.d" ]; then
    echo "Running initialization scripts..."
    for script in /docker-entrypoint-initdb.d/*.sql; do
        if [ -f "$script" ]; then
            echo "Executing $script..."
            /opt/mssql-tools/bin/sqlcmd -S localhost -U sa -P "$MSSQL_SA_PASSWORD" -d SCADA_Linker -i "$script"
        fi
    done
fi

echo "SQL Server initialization complete!"

