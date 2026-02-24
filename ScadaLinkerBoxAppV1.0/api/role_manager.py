"""
Role and Permission Management Module
"""
import sqlite3
from auth import get_db_path

def init_permissions():
    """Initialize default permissions"""
    db_path = get_db_path()
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    # Default CRUD permissions structure
    crud_permissions = {
        'dashboard': {
            'title': 'Dashboard',
            'actions': {
                'index': {'id': 1, 'name': 'dashboard.index'},
                'view': {'id': 2, 'name': 'dashboard.view'}
            }
        },
        'status': {
            'title': 'Status',
            'actions': {
                'index': {'id': 3, 'name': 'status.index'},
                'view': {'id': 4, 'name': 'status.view'}
            }
        },
        'users': {
            'title': 'Users',
            'actions': {
                'index': {'id': 5, 'name': 'users.index'},
                'create': {'id': 6, 'name': 'users.create'},
                'edit': {'id': 7, 'name': 'users.edit'},
                'delete': {'id': 8, 'name': 'users.delete'}
            }
        },
        'tags': {
            'title': 'Tags',
            'actions': {
                'index': {'id': 9, 'name': 'tags.index'},
                'create': {'id': 10, 'name': 'tags.create'},
                'edit': {'id': 11, 'name': 'tags.edit'},
                'delete': {'id': 12, 'name': 'tags.delete'}
            }
        },
        'settings': {
            'title': 'Settings',
            'actions': {
                'index': {'id': 13, 'name': 'settings.index'},
                'manage': {'id': 14, 'name': 'settings.manage'}
            }
        },
        'roles': {
            'title': 'Roles',
            'actions': {
                'index': {'id': 15, 'name': 'roles.index'},
                'create': {'id': 16, 'name': 'roles.create'},
                'edit': {'id': 17, 'name': 'roles.edit'},
                'delete': {'id': 18, 'name': 'roles.delete'}
            }
        }
    }
    
    # Insert or update permissions
    for module, module_data in crud_permissions.items():
        for action_key, action_data in module_data['actions'].items():
            cursor.execute('SELECT COUNT(*) FROM permissions WHERE id = ?', (action_data['id'],))
            exists_by_id = cursor.fetchone()[0] > 0
            
            cursor.execute('SELECT COUNT(*) FROM permissions WHERE name = ?', (action_data['name'],))
            exists_by_name = cursor.fetchone()[0] > 0
            
            title = f"{module_data['title']} {action_key}"
            description = f"Permission to {action_key} {module_data['title'].lower()}"
            
            if exists_by_id:
                # Update existing permission
                cursor.execute('''
                    UPDATE permissions 
                    SET name = ?, title = ?, description = ?
                    WHERE id = ?
                ''', (action_data['name'], title, description, action_data['id']))
            elif exists_by_name:
                # Update existing permission by name (migrate old IDs)
                cursor.execute('''
                    UPDATE permissions 
                    SET id = ?, title = ?, description = ?
                    WHERE name = ?
                ''', (action_data['id'], title, description, action_data['name']))
            else:
                # Insert new permission
                cursor.execute('''
                    INSERT INTO permissions (id, name, title, description)
                    VALUES (?, ?, ?, ?)
                ''', (action_data['id'], action_data['name'], title, description))
    
    # Assign all permissions to admin role
    cursor.execute('SELECT id FROM roles WHERE name = ?', ('admin',))
    admin_role = cursor.fetchone()
    if admin_role:
        admin_role_id = admin_role[0]
        for module_data in crud_permissions.values():
            for action_data in module_data['actions'].values():
                cursor.execute('''
                    INSERT OR IGNORE INTO role_permissions (role_id, permission_id)
                    VALUES (?, ?)
                ''', (admin_role_id, action_data['id']))
    
    conn.commit()
    conn.close()

def get_all_roles(search=None, sort=None):
    """Get all roles"""
    db_path = get_db_path()
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    
    query = 'SELECT id, name, title, description, created_at FROM roles WHERE 1=1'
    params = []
    
    if search:
        query += ' AND (title LIKE ? OR description LIKE ?)'
        search_term = f'%{search}%'
        params.extend([search_term, search_term])
    
    if sort:
        sort_field, sort_order = sort.split(':') if ':' in sort else (sort, 'ASC')
        allowed_fields = ['title', 'description', 'created_at']
        if sort_field in allowed_fields:
            query += f' ORDER BY {sort_field} {sort_order}'
    else:
        query += ' ORDER BY created_at DESC'
    
    cursor.execute(query, params)
    roles = [dict(row) for row in cursor.fetchall()]
    conn.close()
    
    return roles

def get_role_by_id(role_id):
    """Get role by ID"""
    db_path = get_db_path()
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    
    cursor.execute('SELECT id, name, title, description, created_at FROM roles WHERE id = ?', (role_id,))
    role = cursor.fetchone()
    conn.close()
    
    return dict(role) if role else None

def create_role(title, description, permissions=None):
    """Create a new role"""
    db_path = get_db_path()
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    # Generate role name from title
    role_name = title.lower().replace(' ', '_')
    
    # Check if role already exists
    cursor.execute('SELECT COUNT(*) FROM roles WHERE name = ?', (role_name,))
    if cursor.fetchone()[0] > 0:
        conn.close()
        return None
    
    cursor.execute('''
        INSERT INTO roles (name, title, description)
        VALUES (?, ?, ?)
    ''', (role_name, title, description))
    
    role_id = cursor.lastrowid
    
    # Assign permissions
    if permissions:
        for permission_id in permissions:
            cursor.execute('''
                INSERT INTO role_permissions (role_id, permission_id)
                VALUES (?, ?)
            ''', (role_id, int(permission_id)))
    
    conn.commit()
    conn.close()
    
    return get_role_by_id(role_id)

def update_role(role_id, title=None, description=None, permissions=None):
    """Update role"""
    db_path = get_db_path()
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    # Get role to check if it's protected
    cursor.execute('SELECT name FROM roles WHERE id = ?', (role_id,))
    role = cursor.fetchone()
    if role and role[0] in ['admin', 'user']:
        conn.close()
        return None  # Cannot update protected roles
    
    updates = []
    params = []
    
    if title is not None:
        updates.append('title = ?')
        params.append(title)
    if description is not None:
        updates.append('description = ?')
        params.append(description)
    
    if updates:
        updates.append('updated_at = CURRENT_TIMESTAMP')
        params.append(role_id)
        query = f'UPDATE roles SET {", ".join(updates)} WHERE id = ?'
        cursor.execute(query, params)
    
    # Update permissions
    if permissions is not None:
        # Remove all existing permissions
        cursor.execute('DELETE FROM role_permissions WHERE role_id = ?', (role_id,))
        
        # Add new permissions
        for permission_id in permissions:
            cursor.execute('''
                INSERT INTO role_permissions (role_id, permission_id)
                VALUES (?, ?)
            ''', (role_id, int(permission_id)))
    
    conn.commit()
    conn.close()
    
    return get_role_by_id(role_id)

def delete_role(role_id):
    """Delete role"""
    db_path = get_db_path()
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    # Check if role is protected
    cursor.execute('SELECT name FROM roles WHERE id = ?', (role_id,))
    role = cursor.fetchone()
    if role and role[0] in ['admin', 'user']:
        conn.close()
        return False  # Cannot delete protected roles
    
    cursor.execute('DELETE FROM roles WHERE id = ?', (role_id,))
    conn.commit()
    deleted = cursor.rowcount > 0
    conn.close()
    
    return deleted

def bulk_delete_roles(role_ids):
    """Bulk delete roles"""
    db_path = get_db_path()
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    # Filter out protected roles
    cursor.execute('SELECT id FROM roles WHERE name IN ("admin", "user")')
    protected_ids = [row[0] for row in cursor.fetchall()]
    role_ids = [rid for rid in role_ids if rid not in protected_ids]
    
    if not role_ids:
        conn.close()
        return 0
    
    placeholders = ','.join(['?'] * len(role_ids))
    cursor.execute(f'DELETE FROM roles WHERE id IN ({placeholders})', role_ids)
    conn.commit()
    deleted_count = cursor.rowcount
    conn.close()
    
    return deleted_count

def get_all_permissions():
    """Get all permissions grouped by module"""
    db_path = get_db_path()
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    
    cursor.execute('SELECT id, name, title FROM permissions ORDER BY id')
    permissions = cursor.fetchall()
    conn.close()
    
    # Group permissions by module
    crud_permissions = {
        'users': {
            'title': 'Users',
            'actions': {}
        },
        'tags': {
            'title': 'Tags',
            'actions': {}
        },
        'settings': {
            'title': 'Settings',
            'actions': {}
        },
        'roles': {
            'title': 'Roles',
            'actions': {}
        }
    }
    
    for perm in permissions:
        perm_name = perm['name']
        if '.' in perm_name:
            module, action = perm_name.split('.', 1)
            if module in crud_permissions:
                crud_permissions[module]['actions'][action] = {
                    'id': perm['id'],
                    'name': perm['name']
                }
    
    return {'crud_permissions': crud_permissions}

def get_role_permissions(role_id):
    """Get permissions for a role"""
    db_path = get_db_path()
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    
    cursor.execute('''
        SELECT p.id, p.name, p.title
        FROM permissions p
        INNER JOIN role_permissions rp ON p.id = rp.permission_id
        WHERE rp.role_id = ?
        ORDER BY p.id
    ''', (role_id,))
    
    permissions = [dict(row) for row in cursor.fetchall()]
    conn.close()
    
    return permissions

# Initialize permissions on import
init_permissions()

