import sqlite3
import os
from datetime import datetime

# Database file - use config directory relative to this file
_current_dir = os.path.dirname(os.path.abspath(__file__))
DB_FILE = os.path.join(_current_dir, 'config', 'scada_linker_v1.db')

# Initialize the SQLite database
def init_db():
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()
    cursor.execute('''CREATE TABLE IF NOT EXISTS connections
                      (id INTEGER PRIMARY KEY,
                       server_address TEXT,
                       port TEXT,
                       database_name TEXT,
                       username TEXT,
                       password TEXT,
                       sql_version TEXT,
                       timestamp TEXT)''')  # Added timestamp column
    # Check if the table is empty
    cursor.execute('SELECT COUNT(*) FROM connections')
    if cursor.fetchone()[0] == 0:
        # Insert default data if the table is empty
        default_data = {
            'server_address': 'localhost',
            'port': '1433',
            'database_name': 'master',
            'username': 'sa',
            'password': 'Dwr@2024',  # Replace with a sensible default or leave as a prompt
            'sql_version': 'SQL Server 2019',
            'timestamp': datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        }
        
        cursor.execute('''
            INSERT INTO connections (id, server_address, port, database_name, username, password, sql_version, timestamp)
            VALUES (1, ?, ?, ?, ?, ?, ?, ?)
        ''', (default_data['server_address'], default_data['port'], default_data['database_name'],
              default_data['username'], default_data['password'], default_data['sql_version'], default_data['timestamp']))
        print("Inserted default connection data into the database.")

    conn.commit()
    conn.close()

# Save the string connection to the SQLite database
def save_string_connection_to_db(server_address, port, database_name, username, password, sql_version):
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")  # Get the current timestamp

    # Update the record with id = 1, or insert if it doesn't exist
    cursor.execute('''
        UPDATE connections 
        SET server_address = ?, port = ?, database_name = ?, username = ?, password = ?, sql_version =?, timestamp = ?
        WHERE id = 1
    ''', (server_address, port, database_name, username, password, sql_version, timestamp))

    if cursor.rowcount == 0:  # If no rows were updated, insert a new row with id = 1
        cursor.execute('''
            INSERT INTO connections (id, server_address, port, database_name, username, password, sql_version, timestamp)
            VALUES (1, ?, ?, ?, ?, ?, ?)
        ''', (server_address, port, database_name, username, password, sql_version, timestamp))

    conn.commit()
    conn.close()

# Get the most recent string connection from the database
def get_latest_connection_from_db():
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()

    # Select the connection with id = 1
    cursor.execute('''SELECT server_address, port, database_name, username, password, sql_version, timestamp 
                      FROM connections 
                      WHERE id = 1''')
                      
    connection = cursor.fetchone()
    conn.close()
    return connection

# Initialize the database when the script runs
init_db()