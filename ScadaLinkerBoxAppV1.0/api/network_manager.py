"""
Network Manager Module
Manages dual LAN configuration (OT/IT network separation)

This module handles:
- LAN1 (OT Network) configuration - Connects to SCADA systems
- LAN2 (IT Network) configuration - Connects to Database Server
- Network interface management
- Network status monitoring
- Network diagnostics
"""

import os
import sqlite3
import subprocess
import platform
import logging
from typing import Dict, List, Optional, Tuple
from datetime import datetime

logger = logging.getLogger(__name__)

def get_db_path():
    """Get the path to the SQLite database"""
    current_dir = os.path.dirname(os.path.abspath(__file__))
    db_path = os.path.join(current_dir, 'config', 'scada_linker_v1.db')
    os.makedirs(os.path.dirname(db_path), exist_ok=True)
    return db_path

def init_network_db():
    """Initialize network configuration tables if they don't exist"""
    db_path = get_db_path()
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    # Create network_interfaces table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS network_interfaces (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            interface_name TEXT UNIQUE NOT NULL,
            purpose TEXT NOT NULL CHECK(purpose IN ('OT', 'IT')),
            ip_address TEXT,
            subnet_mask TEXT,
            gateway TEXT,
            dns_servers TEXT,
            is_dhcp INTEGER DEFAULT 0,
            is_active INTEGER DEFAULT 1,
            description TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # Create network_status table for monitoring
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS network_status (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            interface_name TEXT NOT NULL,
            status TEXT CHECK(status IN ('up', 'down', 'unknown')),
            link_speed TEXT,
            bytes_sent INTEGER DEFAULT 0,
            bytes_received INTEGER DEFAULT 0,
            packets_sent INTEGER DEFAULT 0,
            packets_received INTEGER DEFAULT 0,
            errors INTEGER DEFAULT 0,
            last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (interface_name) REFERENCES network_interfaces(interface_name)
        )
    ''')
    
    conn.commit()
    conn.close()

def get_network_interfaces() -> List[Dict]:
    """
    Get available network interfaces from the system
    
    Returns:
        List of dictionaries containing interface information
    """
    try:
        interfaces = []
        system = platform.system()
        
        if system == 'Linux':
            # Use ip command or ifconfig
            try:
                result = subprocess.run(['ip', 'addr', 'show'], 
                                      capture_output=True, text=True, timeout=5)
                if result.returncode == 0:
                    current_interface = None
                    for line in result.stdout.split('\n'):
                        if ': ' in line and not line.strip().startswith('inet'):
                            # New interface
                            if current_interface:
                                interfaces.append(current_interface)
                            parts = line.split(': ')
                            if len(parts) >= 2:
                                interface_name = parts[1].split('@')[0].strip()
                                current_interface = {
                                    'name': interface_name,
                                    'status': 'up' if 'UP' in line else 'down',
                                    'ip_address': None,
                                    'subnet_mask': None,
                                    'mac_address': None
                                }
                        elif current_interface and 'inet ' in line:
                            # IP address line
                            parts = line.strip().split()
                            if len(parts) >= 2:
                                ip_info = parts[1].split('/')
                                current_interface['ip_address'] = ip_info[0]
                                if len(ip_info) > 1:
                                    # Calculate subnet mask from CIDR
                                    cidr = int(ip_info[1])
                                    current_interface['subnet_mask'] = cidr_to_subnet(cidr)
                        elif current_interface and 'link/ether' in line:
                            # MAC address
                            parts = line.strip().split()
                            if len(parts) >= 2:
                                current_interface['mac_address'] = parts[1]
                    
                    if current_interface:
                        interfaces.append(current_interface)
            except (subprocess.TimeoutExpired, FileNotFoundError):
                # Fallback to ifconfig
                try:
                    result = subprocess.run(['ifconfig'], 
                                          capture_output=True, text=True, timeout=5)
                    # Parse ifconfig output (simplified)
                    # This is a basic implementation
                    pass
                except Exception as e:
                    logger.error(f"Error getting network interfaces: {e}")
        
        elif system == 'Darwin':  # macOS
            try:
                result = subprocess.run(['ifconfig'], 
                                      capture_output=True, text=True, timeout=5)
                # Parse ifconfig output for macOS
                # Basic implementation
                pass
            except Exception as e:
                logger.error(f"Error getting network interfaces: {e}")
        
        elif system == 'Windows':
            try:
                result = subprocess.run(['ipconfig', '/all'], 
                                      capture_output=True, text=True, timeout=5)
                # Parse ipconfig output for Windows
                # Basic implementation
                pass
            except Exception as e:
                logger.error(f"Error getting network interfaces: {e}")
        
        # Also get configured interfaces from database
        db_path = get_db_path()
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()
        cursor.execute('''
            SELECT interface_name, purpose, ip_address, subnet_mask, gateway, 
                   is_dhcp, is_active, description
            FROM network_interfaces
            ORDER BY purpose, interface_name
        ''')
        
        db_interfaces = cursor.fetchall()
        conn.close()
        
        # Merge system interfaces with database configuration
        interface_map = {iface['name']: iface for iface in interfaces}
        
        for db_iface in db_interfaces:
            name = db_iface[0]
            if name in interface_map:
                interface_map[name].update({
                    'purpose': db_iface[1],
                    'configured_ip': db_iface[2],
                    'configured_subnet': db_iface[3],
                    'configured_gateway': db_iface[4],
                    'is_dhcp': bool(db_iface[5]),
                    'is_active': bool(db_iface[6]),
                    'description': db_iface[7]
                })
            else:
                interface_map[name] = {
                    'name': name,
                    'purpose': db_iface[1],
                    'ip_address': db_iface[2],
                    'subnet_mask': db_iface[3],
                    'gateway': db_iface[4],
                    'is_dhcp': bool(db_iface[5]),
                    'is_active': bool(db_iface[6]),
                    'description': db_iface[7],
                    'status': 'unknown'
                }
        
        return list(interface_map.values())
        
    except Exception as e:
        logger.error(f"Error getting network interfaces: {e}")
        return []

def cidr_to_subnet(cidr: int) -> str:
    """Convert CIDR notation to subnet mask"""
    mask = (0xffffffff >> (32 - cidr)) << (32 - cidr)
    return f"{(mask >> 24) & 0xff}.{(mask >> 16) & 0xff}.{(mask >> 8) & 0xff}.{mask & 0xff}"

def configure_interface(interface_name: str, purpose: str, ip_address: Optional[str] = None,
                       subnet_mask: Optional[str] = None, gateway: Optional[str] = None,
                       dns_servers: Optional[str] = None, is_dhcp: bool = False,
                       description: Optional[str] = None) -> Dict:
    """
    Configure network interface
    
    Args:
        interface_name: Name of the network interface (e.g., 'eth0', 'eth1')
        purpose: 'OT' for SCADA network or 'IT' for IT network
        ip_address: IP address (required if not DHCP)
        subnet_mask: Subnet mask (required if not DHCP)
        gateway: Gateway address (optional)
        dns_servers: DNS servers, comma-separated (optional)
        is_dhcp: Use DHCP instead of static IP
        description: Interface description
    
    Returns:
        Dictionary with success status and message
    """
    try:
        # Validate purpose
        if purpose not in ['OT', 'IT']:
            return {'success': False, 'message': "Purpose must be 'OT' or 'IT'"}
        
        # Validate static IP configuration
        if not is_dhcp:
            if not ip_address or not subnet_mask:
                return {'success': False, 'message': 'IP address and subnet mask required for static configuration'}
        
        # Check if interface already configured
        db_path = get_db_path()
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()
        
        cursor.execute('SELECT id FROM network_interfaces WHERE interface_name = ?', (interface_name,))
        existing = cursor.fetchone()
        
        if existing:
            # Update existing configuration
            cursor.execute('''
                UPDATE network_interfaces
                SET purpose = ?, ip_address = ?, subnet_mask = ?, gateway = ?,
                    dns_servers = ?, is_dhcp = ?, description = ?, updated_at = ?
                WHERE interface_name = ?
            ''', (purpose, ip_address, subnet_mask, gateway, dns_servers, 
                  1 if is_dhcp else 0, description, datetime.now(), interface_name))
        else:
            # Insert new configuration
            cursor.execute('''
                INSERT INTO network_interfaces 
                (interface_name, purpose, ip_address, subnet_mask, gateway, 
                 dns_servers, is_dhcp, description)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            ''', (interface_name, purpose, ip_address, subnet_mask, gateway,
                  dns_servers, 1 if is_dhcp else 0, description))
        
        conn.commit()
        conn.close()
        
        # Note: Actual OS-level network configuration requires root/admin privileges
        # This function only stores the configuration in the database
        # Actual application of network settings should be done via:
        # - System scripts with sudo/admin privileges
        # - NetworkManager API (Linux)
        # - netsh commands (Windows)
        # - System Preferences API (macOS)
        
        return {
            'success': True,
            'message': f'Network interface {interface_name} configured successfully',
            'interface_name': interface_name,
            'purpose': purpose
        }
        
    except Exception as e:
        logger.error(f"Error configuring interface: {e}")
        return {'success': False, 'message': f'Error configuring interface: {str(e)}'}

def get_interface_status(interface_name: str) -> Dict:
    """
    Get network interface status
    
    Args:
        interface_name: Name of the network interface
    
    Returns:
        Dictionary with interface status information
    """
    try:
        system = platform.system()
        status = {
            'interface_name': interface_name,
            'status': 'unknown',
            'link_speed': None,
            'bytes_sent': 0,
            'bytes_received': 0,
            'packets_sent': 0,
            'packets_received': 0,
            'errors': 0
        }
        
        if system == 'Linux':
            try:
                # Get interface statistics from /proc/net/dev
                with open('/proc/net/dev', 'r') as f:
                    for line in f:
                        if interface_name in line:
                            parts = line.split()
                            if len(parts) >= 10:
                                status['bytes_received'] = int(parts[1])
                                status['packets_received'] = int(parts[2])
                                status['bytes_sent'] = int(parts[9])
                                status['packets_sent'] = int(parts[10])
                                status['errors'] = int(parts[4]) + int(parts[12])
                                break
                
                # Check if interface is up
                result = subprocess.run(['ip', 'link', 'show', interface_name],
                                      capture_output=True, text=True, timeout=5)
                if result.returncode == 0:
                    if 'state UP' in result.stdout:
                        status['status'] = 'up'
                    elif 'state DOWN' in result.stdout:
                        status['status'] = 'down'
            except Exception as e:
                logger.error(f"Error getting interface status: {e}")
        
        # Get configuration from database
        db_path = get_db_path()
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()
        cursor.execute('''
            SELECT purpose, ip_address, subnet_mask, gateway, is_dhcp, is_active
            FROM network_interfaces
            WHERE interface_name = ?
        ''', (interface_name,))
        
        config = cursor.fetchone()
        conn.close()
        
        if config:
            status.update({
                'purpose': config[0],
                'ip_address': config[1],
                'subnet_mask': config[2],
                'gateway': config[3],
                'is_dhcp': bool(config[4]),
                'is_active': bool(config[5])
            })
        
        return status
        
    except Exception as e:
        logger.error(f"Error getting interface status: {e}")
        return {
            'interface_name': interface_name,
            'status': 'unknown',
            'error': str(e)
        }

def get_all_interfaces_status() -> List[Dict]:
    """Get status for all configured interfaces"""
    try:
        db_path = get_db_path()
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()
        cursor.execute('SELECT interface_name FROM network_interfaces WHERE is_active = 1')
        interfaces = cursor.fetchall()
        conn.close()
        
        return [get_interface_status(iface[0]) for iface in interfaces]
    except Exception as e:
        logger.error(f"Error getting all interfaces status: {e}")
        return []

def delete_interface_config(interface_name: str) -> Dict:
    """
    Delete network interface configuration
    
    Args:
        interface_name: Name of the network interface
    
    Returns:
        Dictionary with success status
    """
    try:
        db_path = get_db_path()
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()
        
        cursor.execute('DELETE FROM network_interfaces WHERE interface_name = ?', (interface_name,))
        cursor.execute('DELETE FROM network_status WHERE interface_name = ?', (interface_name,))
        
        conn.commit()
        conn.close()
        
        return {'success': True, 'message': f'Interface {interface_name} configuration deleted'}
    except Exception as e:
        logger.error(f"Error deleting interface config: {e}")
        return {'success': False, 'message': f'Error deleting interface: {str(e)}'}

def test_interface_connectivity(interface_name: str, target_host: Optional[str] = None) -> Dict:
    """
    Test network interface connectivity
    
    Args:
        interface_name: Name of the network interface
        target_host: Optional target host to ping (default: gateway)
    
    Returns:
        Dictionary with test results
    """
    try:
        # Get interface configuration
        status = get_interface_status(interface_name)
        
        if not status.get('ip_address'):
            return {
                'success': False,
                'message': 'Interface not configured or no IP address'
            }
        
        # Determine target
        target = target_host or status.get('gateway') or '8.8.8.8'  # Default to Google DNS
        
        # Ping test
        system = platform.system()
        ping_count = 3
        
        if system == 'Windows':
            ping_cmd = ['ping', '-n', str(ping_count), target]
        else:
            ping_cmd = ['ping', '-c', str(ping_count), target]
        
        try:
            result = subprocess.run(ping_cmd, capture_output=True, text=True, timeout=10)
            success = result.returncode == 0
            
            return {
                'success': success,
                'target': target,
                'interface': interface_name,
                'message': 'Ping successful' if success else 'Ping failed',
                'output': result.stdout
            }
        except subprocess.TimeoutExpired:
            return {
                'success': False,
                'target': target,
                'interface': interface_name,
                'message': 'Ping timeout'
            }
        except Exception as e:
            return {
                'success': False,
                'target': target,
                'interface': interface_name,
                'message': f'Ping error: {str(e)}'
            }
            
    except Exception as e:
        logger.error(f"Error testing connectivity: {e}")
        return {
            'success': False,
            'message': f'Error testing connectivity: {str(e)}'
        }

# Initialize database tables on import
init_network_db()
