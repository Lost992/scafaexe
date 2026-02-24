#!/bin/bash
# Test SQL Server connection from API container
# Usage: ./test-connection.sh (run from project root)

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

echo "Testing SQL Server connection..."

# Test connection using sqlcmd (if available)
if command -v sqlcmd &> /dev/null; then
    sqlcmd -S localhost,1433 -U sa -P "ScadaLinker@2025!" -Q "SELECT @@VERSION"
else
    echo "sqlcmd not found. Testing with Python..."
    cd "$PROJECT_ROOT"
    docker-compose exec api python3 << 'EOF'
import pyodbc
import pymssql

# Test with pyodbc
try:
    conn = pyodbc.connect(
        'DRIVER={ODBC Driver 18 for SQL Server};'
        'SERVER=sqlserver,1433;'
        'DATABASE=SCADA_Linker;'
        'UID=sa;'
        'PWD=ScadaLinker@2025!;'
        'TrustServerCertificate=yes;'
    )
    cursor = conn.cursor()
    cursor.execute("SELECT @@VERSION")
    version = cursor.fetchone()[0]
    print(f"✓ Connection successful!")
    print(f"SQL Server Version: {version[:50]}...")
    conn.close()
except Exception as e:
    print(f"✗ Connection failed: {e}")

# Test with pymssql
try:
    conn = pymssql.connect(
        server='sqlserver',
        port=1433,
        user='sa',
        password='ScadaLinker@2025!',
        database='SCADA_Linker'
    )
    cursor = conn.cursor()
    cursor.execute("SELECT @@VERSION")
    version = cursor.fetchone()[0]
    print(f"✓ pymssql connection successful!")
    print(f"SQL Server Version: {version[:50]}...")
    conn.close()
except Exception as e:
    print(f"✗ pymssql connection failed: {e}")
EOF
fi

