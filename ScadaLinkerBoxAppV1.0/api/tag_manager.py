"""
Tag Management Module for API
"""
import sqlite3
import os
from auth import get_db_path

def create_tags_table():
    """Create the tags table if it doesn't exist."""
    db_path = get_db_path()
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS tags (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            tag_no TEXT NOT NULL,
            tag_install TEXT NOT NULL,
            tag_unit TEXT NOT NULL,
            tag TEXT NOT NULL,
            tag_name TEXT NOT NULL,
            tag_description TEXT,
            tag_scada_item_rep TEXT NOT NULL,        
            tag_item_type TEXT NOT NULL,        
            tag_value_format TEXT NOT NULL,        
            is_active INTEGER NOT NULL DEFAULT 1
        )
    ''')
    conn.commit()
    conn.close()

def get_all_tags():
    """Retrieve all tags from the database."""
    db_path = get_db_path()
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute('''
        SELECT id, tag_no, tag_install, tag_unit, tag, tag_name, tag_description, 
               tag_scada_item_rep, tag_item_type, tag_value_format, is_active
        FROM tags
        ORDER BY CAST(tag_no AS INTEGER) ASC
    ''')
    rows = cursor.fetchall()
    conn.close()
    
    tags = []
    for row in rows:
        tags.append({
            'id': row['id'],
            'tag_no': row['tag_no'],
            'tag_install': row['tag_install'],
            'tag_unit': row['tag_unit'],
            'tag': row['tag'],
            'tag_name': row['tag_name'],
            'tag_description': row['tag_description'],
            'tag_scada_item_rep': row['tag_scada_item_rep'],
            'tag_item_type': row['tag_item_type'],
            'tag_value_format': row['tag_value_format'],
            'is_active': bool(row['is_active'])
        })
    return tags

def get_tag_by_id(tag_id):
    """Get a tag by ID."""
    db_path = get_db_path()
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute('''
        SELECT id, tag_no, tag_install, tag_unit, tag, tag_name, tag_description, 
               tag_scada_item_rep, tag_item_type, tag_value_format, is_active
        FROM tags
        WHERE id = ?
    ''', (tag_id,))
    row = cursor.fetchone()
    conn.close()
    
    if row:
        return {
            'id': row['id'],
            'tag_no': row['tag_no'],
            'tag_install': row['tag_install'],
            'tag_unit': row['tag_unit'],
            'tag': row['tag'],
            'tag_name': row['tag_name'],
            'tag_description': row['tag_description'],
            'tag_scada_item_rep': row['tag_scada_item_rep'],
            'tag_item_type': row['tag_item_type'],
            'tag_value_format': row['tag_value_format'],
            'is_active': bool(row['is_active'])
        }
    return None

def create_tag(tag_no, tag_install, tag_unit, tag, tag_name, tag_description, tag_scada_item_rep, tag_item_type, tag_value_format, is_active=True):
    """Insert a new tag into the database."""
    db_path = get_db_path()
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    cursor.execute('''
        INSERT INTO tags (tag_no, tag_install, tag_unit, tag, tag_name, tag_description, 
                         tag_scada_item_rep, tag_item_type, tag_value_format, is_active)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ''', (tag_no, tag_install, tag_unit, tag, tag_name, tag_description, 
          tag_scada_item_rep, tag_item_type, tag_value_format, 1 if is_active else 0))
    tag_id = cursor.lastrowid
    conn.commit()
    conn.close()
    return get_tag_by_id(tag_id)

def update_tag(tag_id, tag_no, tag_install, tag_unit, tag, tag_name, tag_description, tag_scada_item_rep, tag_item_type, tag_value_format, is_active=True):
    """Update an existing tag in the database."""
    db_path = get_db_path()
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    cursor.execute('''
        UPDATE tags
        SET tag_no = ?, tag_install = ?, tag_unit = ?, tag = ?, tag_name = ?, tag_description = ?, 
            tag_scada_item_rep = ?, tag_item_type = ?, tag_value_format = ?, is_active = ?
        WHERE id = ?
    ''', (tag_no, tag_install, tag_unit, tag, tag_name, tag_description, 
          tag_scada_item_rep, tag_item_type, tag_value_format, 1 if is_active else 0, tag_id))
    conn.commit()
    conn.close()
    return get_tag_by_id(tag_id)

def delete_tag(tag_id):
    """Delete a tag from the database."""
    db_path = get_db_path()
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    cursor.execute('DELETE FROM tags WHERE id = ?', (tag_id,))
    conn.commit()
    conn.close()
    return True

# Initialize the database and create the table if needed
create_tags_table()

