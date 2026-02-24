"""
User Management Module
"""
import sqlite3
from auth import hash_password, get_db_path, get_user_permissions

def get_all_users(search=None, sort=None):
    """Get all users with optional search and sort"""
    db_path = get_db_path()
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    
    query = 'SELECT id, name, email, about, role_name, created_at FROM users WHERE 1=1'
    params = []
    
    if search:
        query += ' AND (name LIKE ? OR email LIKE ?)'
        search_term = f'%{search}%'
        params.extend([search_term, search_term])
    
    if sort:
        sort_field, sort_order = sort.split(':') if ':' in sort else (sort, 'ASC')
        allowed_fields = ['name', 'email', 'role_name', 'created_at']
        if sort_field in allowed_fields:
            query += f' ORDER BY {sort_field} {sort_order}'
    else:
        query += ' ORDER BY created_at DESC'
    
    cursor.execute(query, params)
    users = [dict(row) for row in cursor.fetchall()]
    conn.close()
    
    return users

def get_user_by_id(user_id):
    """Get user by ID"""
    db_path = get_db_path()
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    
    cursor.execute('SELECT id, name, email, about, role_name, created_at FROM users WHERE id = ?', (user_id,))
    user = cursor.fetchone()
    conn.close()
    
    return dict(user) if user else None

def create_user(name, email, password, about='', role_name='user'):
    """Create a new user"""
    db_path = get_db_path()
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    # Check if user already exists
    cursor.execute('SELECT COUNT(*) FROM users WHERE email = ?', (email,))
    if cursor.fetchone()[0] > 0:
        conn.close()
        return None
    
    password_hash = hash_password(password)
    
    cursor.execute('''
        INSERT INTO users (name, email, password_hash, about, role_name)
        VALUES (?, ?, ?, ?, ?)
    ''', (name, email, password_hash, about, role_name))
    
    user_id = cursor.lastrowid
    conn.commit()
    conn.close()
    
    return get_user_by_id(user_id)

def update_user(user_id, name=None, email=None, password=None, about=None, role_name=None):
    """Update user"""
    db_path = get_db_path()
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    updates = []
    params = []
    
    if name is not None:
        updates.append('name = ?')
        params.append(name)
    if email is not None:
        updates.append('email = ?')
        params.append(email)
    if password is not None:
        updates.append('password_hash = ?')
        params.append(hash_password(password))
    if about is not None:
        updates.append('about = ?')
        params.append(about)
    if role_name is not None:
        updates.append('role_name = ?')
        params.append(role_name)
    
    if not updates:
        conn.close()
        return get_user_by_id(user_id)
    
    updates.append('updated_at = CURRENT_TIMESTAMP')
    params.append(user_id)
    
    query = f'UPDATE users SET {", ".join(updates)} WHERE id = ?'
    cursor.execute(query, params)
    conn.commit()
    conn.close()
    
    return get_user_by_id(user_id)

def delete_user(user_id):
    """Delete user"""
    db_path = get_db_path()
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    cursor.execute('DELETE FROM users WHERE id = ?', (user_id,))
    conn.commit()
    deleted = cursor.rowcount > 0
    conn.close()
    
    return deleted

def bulk_delete_users(user_ids):
    """Bulk delete users"""
    db_path = get_db_path()
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    placeholders = ','.join(['?'] * len(user_ids))
    cursor.execute(f'DELETE FROM users WHERE id IN ({placeholders})', user_ids)
    conn.commit()
    deleted_count = cursor.rowcount
    conn.close()
    
    return deleted_count

