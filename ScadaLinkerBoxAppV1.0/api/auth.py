"""
Authentication and User Management Module
"""
import sqlite3
import hashlib
import secrets
import jwt
from datetime import datetime, timedelta
from functools import wraps
from flask import request, jsonify, g
import os

# JWT Secret Key (should be in environment variable in production)
JWT_SECRET = os.environ.get('JWT_SECRET', 'scada-linker-secret-key-change-in-production')
JWT_ALGORITHM = 'HS256'
JWT_EXPIRATION_HOURS = 24

def get_db_path():
    """Get the path to the SQLite database"""
    current_dir = os.path.dirname(os.path.abspath(__file__))
    # In Docker, config is mounted at /app/config, so use 'config' not '../config'
    db_path = os.path.join(current_dir, 'config', 'scada_linker_v1.db')
    # Ensure the directory exists
    os.makedirs(os.path.dirname(db_path), exist_ok=True)
    return db_path

def init_auth_db():
    """Initialize authentication tables if they don't exist"""
    db_path = get_db_path()
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    # Create users table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            about TEXT,
            role_name TEXT DEFAULT 'user',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # Create roles table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS roles (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT UNIQUE NOT NULL,
            title TEXT NOT NULL,
            description TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # Create permissions table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS permissions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT UNIQUE NOT NULL,
            title TEXT NOT NULL,
            description TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # Create role_permissions junction table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS role_permissions (
            role_id INTEGER NOT NULL,
            permission_id INTEGER NOT NULL,
            PRIMARY KEY (role_id, permission_id),
            FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
            FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE
        )
    ''')
    
    # Create default admin user if not exists
    cursor.execute('SELECT COUNT(*) FROM users WHERE email = ?', ('admin@scada-linker.com',))
    if cursor.fetchone()[0] == 0:
        password_hash = hash_password('admin123')
        cursor.execute('''
            INSERT INTO users (name, email, password_hash, about, role_name)
            VALUES (?, ?, ?, ?, ?)
        ''', ('Admin User', 'admin@scada-linker.com', password_hash, 'System Administrator', 'admin'))
    
    # Create default roles if not exist
    default_roles = [
        ('admin', 'Administrator', 'Full system access'),
        ('user', 'User', 'Standard user access')
    ]
    for role_name, title, description in default_roles:
        cursor.execute('SELECT COUNT(*) FROM roles WHERE name = ?', (role_name,))
        if cursor.fetchone()[0] == 0:
            cursor.execute('''
                INSERT INTO roles (name, title, description)
                VALUES (?, ?, ?)
            ''', (role_name, title, description))
    
    conn.commit()
    conn.close()

def hash_password(password):
    """Hash a password using SHA256"""
    return hashlib.sha256(password.encode()).hexdigest()

def verify_password(password, password_hash):
    """Verify a password against its hash"""
    return hash_password(password) == password_hash

def generate_token(user_id, email, role_name):
    """Generate JWT token"""
    payload = {
        'user_id': user_id,
        'email': email,
        'role': role_name,
        'exp': datetime.utcnow() + timedelta(hours=JWT_EXPIRATION_HOURS),
        'iat': datetime.utcnow()
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def verify_token(token):
    """Verify JWT token"""
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload
    except jwt.ExpiredSignatureError:
        return None
    except jwt.InvalidTokenError:
        return None

def get_user_by_email(email):
    """Get user by email"""
    db_path = get_db_path()
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    
    cursor.execute('SELECT * FROM users WHERE email = ?', (email,))
    user = cursor.fetchone()
    conn.close()
    
    return dict(user) if user else None

def get_user_by_id(user_id):
    """Get user by ID"""
    db_path = get_db_path()
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    
    cursor.execute('SELECT * FROM users WHERE id = ?', (user_id,))
    user = cursor.fetchone()
    conn.close()
    
    return dict(user) if user else None

def get_user_permissions(user_id):
    """Get permissions for a user based on their role"""
    db_path = get_db_path()
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    
    # Get user's role
    cursor.execute('SELECT role_name FROM users WHERE id = ?', (user_id,))
    user = cursor.fetchone()
    if not user:
        conn.close()
        return []
    
    role_name = user['role_name']
    
    # Get role ID
    cursor.execute('SELECT id FROM roles WHERE name = ?', (role_name,))
    role = cursor.fetchone()
    if not role:
        conn.close()
        return []
    
    role_id = role['id']
    
    # Get permissions for the role
    cursor.execute('''
        SELECT p.name 
        FROM permissions p
        INNER JOIN role_permissions rp ON p.id = rp.permission_id
        WHERE rp.role_id = ?
    ''', (role_id,))
    
    permissions = [row['name'] for row in cursor.fetchall()]
    conn.close()
    
    return permissions

def login_user(email, password):
    """Login user and return token"""
    user = get_user_by_email(email)
    if not user:
        return None
    
    if not verify_password(password, user['password_hash']):
        return None
    
    token = generate_token(user['id'], user['email'], user['role_name'])
    permissions = get_user_permissions(user['id'])
    
    return {
        'token': token,
        'user': {
            'id': user['id'],
            'name': user['name'],
            'email': user['email'],
            'about': user['about'],
            'role_name': user['role_name'],
            'permissions': permissions
        }
    }

def register_user(name, email, password, about='', role_name='user'):
    """Register a new user"""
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
    
    token = generate_token(user_id, email, role_name)
    permissions = get_user_permissions(user_id)
    
    return {
        'token': token,
        'user': {
            'id': user_id,
            'name': name,
            'email': email,
            'about': about,
            'role_name': role_name,
            'permissions': permissions
        }
    }

def require_auth(f):
    """Decorator to require authentication"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        # Skip authentication for OPTIONS requests (CORS preflight)
        if request.method == 'OPTIONS':
            return jsonify({}), 200
        
        token = None
        
        # Get token from Authorization header
        auth_header = request.headers.get('Authorization')
        if auth_header:
            try:
                token = auth_header.split(' ')[1]  # Bearer <token>
            except IndexError:
                return jsonify({'message': 'Invalid token format'}), 401
        
        if not token:
            return jsonify({'message': 'Token is missing'}), 401
        
        payload = verify_token(token)
        if not payload:
            return jsonify({'message': 'Invalid or expired token'}), 401
        
        # Store user info in g for use in route handlers
        g.current_user_id = payload['user_id']
        g.current_user_email = payload['email']
        g.current_user_role = payload['role']
        
        return f(*args, **kwargs)
    
    return decorated_function

def require_permission(permission):
    """Decorator to require specific permission"""
    def decorator(f):
        @wraps(f)
        @require_auth
        def decorated_function(*args, **kwargs):
            user_permissions = get_user_permissions(g.current_user_id)
            
            # Admin has all permissions
            if g.current_user_role == 'admin':
                return f(*args, **kwargs)
            
            if permission not in user_permissions:
                return jsonify({'message': 'Insufficient permissions'}), 403
            
            return f(*args, **kwargs)
        
        return decorated_function
    return decorator

# Initialize database on import
init_auth_db()

