#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Setup SSL certificates using mkcert for scada-linker.app domain
"""

import os
import subprocess
import sys

DOMAIN = 'scada-linker.app'
CERT_DIR = './certs'
CERT_FILE = f'{CERT_DIR}/{DOMAIN}.pem'
KEY_FILE = f'{CERT_DIR}/{DOMAIN}-key.pem'

def check_mkcert():
    """Check if mkcert is installed"""
    try:
        result = subprocess.run(['mkcert', '--version'], 
                              capture_output=True, text=True)
        if result.returncode == 0:
            print(f"✓ mkcert found: {result.stdout.strip()}")
            return True
        else:
            return False
    except FileNotFoundError:
        return False

def install_mkcert():
    """Install mkcert"""
    print("mkcert not found. Installing...")
    
    # Check OS and provide installation instructions
    if sys.platform == 'darwin':  # macOS
        print("\nTo install mkcert on macOS:")
        print("  brew install mkcert")
        print("  brew install nss  # if you use Firefox")
        print("\nThen run this script again.")
    elif sys.platform.startswith('linux'):
        print("\nTo install mkcert on Linux:")
        print("  # Download from https://github.com/FiloSottile/mkcert/releases")
        print("  # Or use package manager")
        print("\nThen run this script again.")
    elif sys.platform == 'win32':  # Windows
        print("\nTo install mkcert on Windows:")
        print("  choco install mkcert")
        print("  # Or download from https://github.com/FiloSottile/mkcert/releases")
        print("\nThen run this script again.")
    
    return False

def setup_ca():
    """Install mkcert CA"""
    print("\nInstalling mkcert CA...")
    result = subprocess.run(['mkcert', '-install'], 
                          capture_output=True, text=True)
    if result.returncode == 0:
        print("✓ CA installed successfully")
        return True
    else:
        print(f"✗ Failed to install CA: {result.stderr}")
        return False

def generate_certificates():
    """Generate SSL certificates for the domain"""
    # Create certs directory if it doesn't exist
    os.makedirs(CERT_DIR, exist_ok=True)
    
    print(f"\nGenerating SSL certificates for {DOMAIN}...")
    
    # Generate certificate
    result = subprocess.run([
        'mkcert', 
        '-cert-file', CERT_FILE,
        '-key-file', KEY_FILE,
        DOMAIN,
        'localhost',
        '127.0.0.1',
        '::1'
    ], capture_output=True, text=True)
    
    if result.returncode == 0:
        print(f"✓ Certificates generated successfully!")
        print(f"  Certificate: {CERT_FILE}")
        print(f"  Key: {KEY_FILE}")
        return True
    else:
        print(f"✗ Failed to generate certificates: {result.stderr}")
        return False

def update_hosts_file():
    """Update /etc/hosts file to point domain to localhost"""
    hosts_entry = f"127.0.0.1    {DOMAIN}\n"
    hosts_file = '/etc/hosts' if sys.platform != 'win32' else r'C:\Windows\System32\drivers\etc\hosts'
    
    print(f"\nTo access the application at https://{DOMAIN}, add this to {hosts_file}:")
    print(f"  {hosts_entry.strip()}")
    print("\nYou may need administrator/sudo privileges to edit the hosts file.")

def main():
    print("=" * 60)
    print("SCADA LINKER Web App - SSL Certificate Setup")
    print("=" * 60)
    
    # Check if mkcert is installed
    if not check_mkcert():
        if not install_mkcert():
            sys.exit(1)
        sys.exit(0)
    
    # Install CA
    if not setup_ca():
        print("\nWarning: CA installation failed. Certificates may not be trusted.")
        response = input("Continue anyway? (y/n): ")
        if response.lower() != 'y':
            sys.exit(1)
    
    # Generate certificates
    if generate_certificates():
        print("\n" + "=" * 60)
        print("SSL Setup Complete!")
        print("=" * 60)
        print(f"\nCertificates are ready at:")
        print(f"  {os.path.abspath(CERT_FILE)}")
        print(f"  {os.path.abspath(KEY_FILE)}")
        
        update_hosts_file()
        
        print("\nYou can now run the web application with SSL:")
        print("  python app.py")
        print(f"\nAccess the application at: https://{DOMAIN}:5001")
    else:
        print("\n✗ SSL setup failed!")
        sys.exit(1)

if __name__ == '__main__':
    main()

