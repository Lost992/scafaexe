"""
Status Manager for SCADA LINKER
Manages the status of the tag reading service
"""
import sqlite3
import os
import psutil
import logging
from datetime import datetime

# Database path
DB_PATH = os.path.join(os.path.dirname(__file__), '..', 'config', 'scada_linker_v1.db')

# Process names to check
PROCESS_NAMES = [
    'dss_ci_read.py',
    'OPC_NEXT_READ_TAG_MIN_V1.exe',
    'OPC_NEXT_READ_TAG_V1.exe',
    'python2.7',
    'python'
]

def init_status_table():
    """Initialize the status table in SQLite database"""
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        # Create status table if it doesn't exist
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS scada_status (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                is_running INTEGER DEFAULT 0,
                last_start_time TEXT,
                last_stop_time TEXT,
                last_read_time TEXT,
                total_tags_read INTEGER DEFAULT 0,
                last_error TEXT,
                updated_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        # Insert default status if not exists
        cursor.execute('SELECT COUNT(*) FROM scada_status')
        if cursor.fetchone()[0] == 0:
            cursor.execute('''
                INSERT INTO scada_status (is_running, last_start_time, last_stop_time, last_read_time, total_tags_read, last_error)
                VALUES (0, NULL, NULL, NULL, 0, NULL)
            ''')
        
        conn.commit()
        conn.close()
        logging.info("Status table initialized successfully")
    except Exception as e:
        logging.error(f"Error initializing status table: {str(e)}")

def check_process_running():
    """Check if the SCADA LINKER tag reading process is running"""
    try:
        for proc in psutil.process_iter(['pid', 'name', 'cmdline']):
            try:
                proc_info = proc.info
                cmdline = proc_info.get('cmdline', [])
                name = proc_info.get('name', '').lower()
                
                # Check process name
                for process_name in PROCESS_NAMES:
                    if process_name.lower() in name:
                        # Check if it's the correct script
                        if cmdline:
                            cmdline_str = ' '.join(cmdline).lower()
                            if 'dss_ci_read' in cmdline_str or 'opc_next_read_tag' in cmdline_str:
                                return True, proc_info['pid']
            except (psutil.NoSuchProcess, psutil.AccessDenied, psutil.ZombieProcess):
                continue
        
        return False, None
    except Exception as e:
        logging.error(f"Error checking process: {str(e)}")
        return False, None

def get_status():
    """Get the current status of SCADA LINKER"""
    try:
        # Check if process is running
        is_running, pid = check_process_running()
        
        # Get status from database
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        cursor.execute('''
            SELECT is_running, last_start_time, last_stop_time, last_read_time, 
                   total_tags_read, last_error, updated_at
            FROM scada_status
            ORDER BY id DESC
            LIMIT 1
        ''')
        
        result = cursor.fetchone()
        conn.close()
        
        if result:
            db_is_running, last_start_time, last_stop_time, last_read_time, \
            total_tags_read, last_error, updated_at = result
            
            # Update database if process status changed
            if db_is_running != (1 if is_running else 0):
                update_status(is_running, pid)
            
            return {
                'is_running': is_running,
                'pid': pid,
                'last_start_time': last_start_time,
                'last_stop_time': last_stop_time,
                'last_read_time': last_read_time,
                'total_tags_read': total_tags_read or 0,
                'last_error': last_error,
                'updated_at': updated_at
            }
        else:
            # Initialize if no status exists
            init_status_table()
            return {
                'is_running': is_running,
                'pid': pid,
                'last_start_time': None,
                'last_stop_time': None,
                'last_read_time': None,
                'total_tags_read': 0,
                'last_error': None,
                'updated_at': None
            }
    except Exception as e:
        logging.error(f"Error getting status: {str(e)}")
        return {
            'is_running': False,
            'pid': None,
            'last_start_time': None,
            'last_stop_time': None,
            'last_read_time': None,
            'total_tags_read': 0,
            'last_error': str(e),
            'updated_at': None
        }

def update_status(is_running, pid=None, last_read_time=None, total_tags_read=None, last_error=None):
    """Update the status in the database"""
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        current_time = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
        
        if is_running:
            # Starting
            cursor.execute('''
                UPDATE scada_status
                SET is_running = 1,
                    last_start_time = ?,
                    updated_at = ?
                WHERE id = (SELECT MAX(id) FROM scada_status)
            ''', (current_time, current_time))
        else:
            # Stopping
            cursor.execute('''
                UPDATE scada_status
                SET is_running = 0,
                    last_stop_time = ?,
                    updated_at = ?
                WHERE id = (SELECT MAX(id) FROM scada_status)
            ''', (current_time, current_time))
        
        # Update read time and count if provided
        if last_read_time:
            cursor.execute('''
                UPDATE scada_status
                SET last_read_time = ?,
                    updated_at = ?
                WHERE id = (SELECT MAX(id) FROM scada_status)
            ''', (last_read_time, current_time))
        
        if total_tags_read is not None:
            cursor.execute('''
                UPDATE scada_status
                SET total_tags_read = ?,
                    updated_at = ?
                WHERE id = (SELECT MAX(id) FROM scada_status)
            ''', (total_tags_read, current_time))
        
        if last_error:
            cursor.execute('''
                UPDATE scada_status
                SET last_error = ?,
                    updated_at = ?
                WHERE id = (SELECT MAX(id) FROM scada_status)
            ''', (last_error, current_time))
        
        conn.commit()
        conn.close()
        logging.info(f"Status updated: is_running={is_running}, pid={pid}")
    except Exception as e:
        logging.error(f"Error updating status: {str(e)}")

# Initialize status table on import
init_status_table()

