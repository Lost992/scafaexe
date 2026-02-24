"""
SQL Server Connection Management Module
Supports SQL Server 2008 to present with multiple ODBC drivers
"""
import sqlite3
import pyodbc
import pymssql
from datetime import datetime
import os
import logging

logger = logging.getLogger(__name__)

# Database file path
def get_db_path():
    """Get the path to the SQLite database"""
    current_dir = os.path.dirname(os.path.abspath(__file__))
    # In Docker, config is mounted at /app/config, so use 'config' not '../config'
    db_path = os.path.join(current_dir, 'config', 'scada_linker_v1.db')
    # Ensure the directory exists
    os.makedirs(os.path.dirname(db_path), exist_ok=True)
    return db_path

# SQL Server ODBC Drivers mapping (from SQL Server 2008 to present)
SQL_SERVER_DRIVERS = {
    'SQL Server 2008': {
        'odbc_driver': 'SQL Server Native Client 10.0',
        'alternatives': ['SQL Server Native Client 11.0', 'ODBC Driver 11 for SQL Server', 'ODBC Driver 13 for SQL Server', 'ODBC Driver 17 for SQL Server', 'ODBC Driver 18 for SQL Server']
    },
    'SQL Server 2008 R2': {
        'odbc_driver': 'SQL Server Native Client 10.0',
        'alternatives': ['SQL Server Native Client 11.0', 'ODBC Driver 11 for SQL Server', 'ODBC Driver 13 for SQL Server', 'ODBC Driver 17 for SQL Server', 'ODBC Driver 18 for SQL Server']
    },
    'SQL Server 2012': {
        'odbc_driver': 'SQL Server Native Client 11.0',
        'alternatives': ['ODBC Driver 11 for SQL Server', 'ODBC Driver 13 for SQL Server', 'ODBC Driver 17 for SQL Server', 'ODBC Driver 18 for SQL Server']
    },
    'SQL Server 2014': {
        'odbc_driver': 'SQL Server Native Client 11.0',
        'alternatives': ['ODBC Driver 11 for SQL Server', 'ODBC Driver 13 for SQL Server', 'ODBC Driver 17 for SQL Server', 'ODBC Driver 18 for SQL Server']
    },
    'SQL Server 2016': {
        'odbc_driver': 'ODBC Driver 13 for SQL Server',
        'alternatives': ['ODBC Driver 17 for SQL Server', 'ODBC Driver 18 for SQL Server', 'SQL Server Native Client 11.0']
    },
    'SQL Server 2017': {
        'odbc_driver': 'ODBC Driver 17 for SQL Server',
        'alternatives': ['ODBC Driver 13 for SQL Server', 'ODBC Driver 18 for SQL Server']
    },
    'SQL Server 2019': {
        'odbc_driver': 'ODBC Driver 17 for SQL Server',
        'alternatives': ['ODBC Driver 18 for SQL Server', 'ODBC Driver 13 for SQL Server']
    },
    'SQL Server 2022': {
        'odbc_driver': 'ODBC Driver 18 for SQL Server',
        'alternatives': ['ODBC Driver 17 for SQL Server']
    },
    'SQL Server 2025': {
        'odbc_driver': 'ODBC Driver 18 for SQL Server',
        'alternatives': ['ODBC Driver 17 for SQL Server']
    }
}

def get_available_drivers():
    """Get list of available ODBC drivers on the system"""
    try:
        drivers = pyodbc.drivers()
        return drivers
    except Exception as e:
        logger.error(f"Error getting ODBC drivers: {str(e)}")
        return []

def find_best_driver(sql_version, custom_driver=None):
    """Find the best available driver for the SQL Server version"""
    if custom_driver:
        available_drivers = get_available_drivers()
        if custom_driver in available_drivers:
            return custom_driver
    
    if sql_version not in SQL_SERVER_DRIVERS:
        sql_version = 'SQL Server 2019'  # Default
    
    driver_info = SQL_SERVER_DRIVERS[sql_version]
    preferred_driver = driver_info['odbc_driver']
    alternative_drivers = driver_info['alternatives']
    
    available_drivers = get_available_drivers()
    
    # Try preferred driver first
    if preferred_driver in available_drivers:
        return preferred_driver
    
    # Try alternatives
    for alt_driver in alternative_drivers:
        if alt_driver in available_drivers:
            return alt_driver
    
    # If no specific driver found, try any SQL Server driver
    for driver in available_drivers:
        if 'SQL Server' in driver or 'ODBC Driver' in driver:
            return driver
    
    return None

def build_connection_string(server_address, port, database_name, username, password, sql_version, custom_driver=None, use_pymssql=False):
    """Build connection string for SQL Server"""
    driver = find_best_driver(sql_version, custom_driver)
    
    if not driver and not use_pymssql:
        raise ValueError("No suitable ODBC driver found. Please install an ODBC driver for SQL Server.")
    
    if use_pymssql:
        # Use pymssql (doesn't require ODBC driver)
        return {
            'type': 'pymssql',
            'server': f"{server_address}:{port}",
            'database': database_name,
            'user': username,
            'password': password
        }
    else:
        # Use pyodbc with ODBC driver
        connection_string = (
            f"DRIVER={{{driver}}};"
            f"SERVER={server_address},{port};"
            f"DATABASE={database_name};"
            f"UID={username};"
            f"PWD={password};"
            f"TrustServerCertificate=yes;"
        )
        return {
            'type': 'pyodbc',
            'connection_string': connection_string,
            'driver': driver
        }

def test_connection(server_address, port, database_name, username, password, sql_version, custom_driver=None, use_pymssql=False):
    """Test SQL Server connection"""
    try:
        conn_info = build_connection_string(server_address, port, database_name, username, password, sql_version, custom_driver, use_pymssql)
        
        if conn_info['type'] == 'pymssql':
            # Test with pymssql
            conn = pymssql.connect(
                server=conn_info['server'],
                database=conn_info['database'],
                user=conn_info['user'],
                password=conn_info['password'],
                timeout=5
            )
            cursor = conn.cursor()
            cursor.execute("SELECT @@VERSION")
            version = cursor.fetchone()[0]
            cursor.close()
            conn.close()
            
            return {
                'success': True,
                'message': f'Connection successful using pymssql. Server version: {version[:50]}...',
                'driver_used': 'pymssql',
                'server_version': version
            }
        else:
            # Test with pyodbc
            conn = pyodbc.connect(conn_info['connection_string'], timeout=5)
            cursor = conn.cursor()
            cursor.execute("SELECT @@VERSION")
            version = cursor.fetchone()[0]
            cursor.close()
            conn.close()
            
            return {
                'success': True,
                'message': f'Connection successful using {conn_info["driver"]}. Server version: {version[:50]}...',
                'driver_used': conn_info['driver'],
                'server_version': version
            }
            
    except pyodbc.Error as e:
        error_msg = str(e)
        # Try pymssql as fallback if pyodbc fails
        if not use_pymssql:
            try:
                return test_connection(server_address, port, database_name, username, password, sql_version, custom_driver, use_pymssql=True)
            except Exception as e2:
                return {
                    'success': False,
                    'message': f'Connection failed with pyodbc: {error_msg}. Also failed with pymssql: {str(e2)}',
                    'driver_used': None
                }
        return {
            'success': False,
            'message': f'Connection failed: {error_msg}',
            'driver_used': None
        }
    except pymssql.Error as e:
        return {
            'success': False,
            'message': f'Connection failed with pymssql: {str(e)}',
            'driver_used': 'pymssql'
        }
    except Exception as e:
        return {
            'success': False,
            'message': f'Connection failed: {str(e)}',
            'driver_used': None
        }

def save_connection_settings(server_address, port, database_name, username, password, sql_version, custom_driver=None):
    """Save connection settings to SQLite database"""
    db_path = get_db_path()
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    # Create table if not exists
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS connections
        (id INTEGER PRIMARY KEY,
         server_address TEXT,
         port TEXT,
         database_name TEXT,
         username TEXT,
         password TEXT,
         sql_version TEXT,
         custom_driver TEXT,
         timestamp TEXT)
    ''')
    
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    
    # Update or insert connection settings
    cursor.execute('''
        UPDATE connections 
        SET server_address = ?, port = ?, database_name = ?, username = ?, password = ?, 
            sql_version = ?, custom_driver = ?, timestamp = ?
        WHERE id = 1
    ''', (server_address, port, database_name, username, password, sql_version, custom_driver, timestamp))
    
    if cursor.rowcount == 0:
        cursor.execute('''
            INSERT INTO connections (id, server_address, port, database_name, username, password, 
                                   sql_version, custom_driver, timestamp)
            VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (server_address, port, database_name, username, password, sql_version, custom_driver, timestamp))
    
    conn.commit()
    conn.close()

def get_connection_settings():
    """Get saved connection settings from SQLite database"""
    db_path = get_db_path()
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    
    cursor.execute('''
        SELECT server_address, port, database_name, username, password, sql_version, custom_driver, timestamp
        FROM connections 
        WHERE id = 1
    ''')
    
    row = cursor.fetchone()
    conn.close()
    
    if row:
        return {
            'server_address': row['server_address'] or '',
            'port': row['port'] or '1433',
            'database_name': row['database_name'] or '',
            'username': row['username'] or '',
            'password': row['password'] or '',
            'sql_version': row['sql_version'] or 'SQL Server 2019',
            'custom_driver': row['custom_driver'] or None,
            'timestamp': row['timestamp'] or None
        }
    else:
        # Return defaults
        return {
            'server_address': 'localhost',
            'port': '1433',
            'database_name': 'master',
            'username': 'sa',
            'password': '',
            'sql_version': 'SQL Server 2019',
            'custom_driver': None,
            'timestamp': None
        }

