#!/bin/bash
# Setup script for Nginx reverse proxy for SCADA LINKER

echo "=========================================="
echo "SCADA LINKER Nginx Reverse Proxy Setup"
echo "=========================================="

# Detect OS
if [[ "$OSTYPE" == "darwin"* ]]; then
    # macOS
    NGINX_CONF_DIR="/usr/local/etc/nginx/servers"
    NGINX_CONF_FILE="/usr/local/etc/nginx/nginx.conf"
elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
    # Linux
    NGINX_CONF_DIR="/etc/nginx/sites-available"
    NGINX_SYMLINK_DIR="/etc/nginx/sites-enabled"
else
    echo "Unsupported OS: $OSTYPE"
    exit 1
fi

# Get script directory
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
PROJECT_ROOT="$( cd "$SCRIPT_DIR/.." && pwd )"
CONF_FILE="$SCRIPT_DIR/scada-linker.conf"

# Check if nginx is installed
if ! command -v nginx &> /dev/null; then
    echo ""
    echo "❌ Nginx is not installed!"
    echo ""
    echo "Install nginx:"
    if [[ "$OSTYPE" == "darwin"* ]]; then
        echo "  brew install nginx"
    else
        echo "  sudo apt-get install nginx  # Ubuntu/Debian"
        echo "  sudo yum install nginx      # CentOS/RHEL"
    fi
    exit 1
fi

echo ""
echo "✓ Nginx is installed"
echo ""

# Update certificate paths in config file
echo "Updating certificate paths in config file..."
# Create a temporary config file with updated paths
TEMP_CONF=$(mktemp)
sed "s|/Users/diswarin/Documents/Projects-OnHand/SCADA LINKER/ScadaLinkerBoxAppV1.0|$PROJECT_ROOT|g" "$CONF_FILE" > "$TEMP_CONF"
mv "$TEMP_CONF" "$CONF_FILE"

# Create nginx servers directory if it doesn't exist
if [[ "$OSTYPE" == "darwin"* ]]; then
    if [ ! -d "$NGINX_CONF_DIR" ]; then
        echo "Creating directory: $NGINX_CONF_DIR"
        sudo mkdir -p "$NGINX_CONF_DIR"
    fi
    
    # Check if nginx.conf includes servers directory
    if ! grep -q "include servers/\*;" "$NGINX_CONF_FILE" 2>/dev/null; then
        echo ""
        echo "⚠ Warning: nginx.conf may not include servers directory"
        echo "  Add this line to http block in $NGINX_CONF_FILE:"
        echo "  include servers/*;"
        echo ""
    fi
fi

# Copy config file
echo "Copying configuration file..."
if [[ "$OSTYPE" == "darwin"* ]]; then
    sudo cp "$CONF_FILE" "$NGINX_CONF_DIR/scada-linker.conf"
    echo "✓ Configuration copied to: $NGINX_CONF_DIR/scada-linker.conf"
elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
    sudo cp "$CONF_FILE" "$NGINX_CONF_DIR/scada-linker.conf"
    # Create symlink
    if [ ! -L "$NGINX_SYMLINK_DIR/scada-linker.conf" ]; then
        sudo ln -s "$NGINX_CONF_DIR/scada-linker.conf" "$NGINX_SYMLINK_DIR/scada-linker.conf"
    fi
    echo "✓ Configuration copied to: $NGINX_CONF_DIR/scada-linker.conf"
    echo "✓ Symlink created in: $NGINX_SYMLINK_DIR/scada-linker.conf"
fi

# Test nginx configuration
echo ""
echo "Testing nginx configuration..."
sudo nginx -t

if [ $? -eq 0 ]; then
    echo ""
    echo "✓ Nginx configuration is valid"
    echo ""
    echo "Next steps:"
    echo "1. Start or reload nginx:"
    if [[ "$OSTYPE" == "darwin"* ]]; then
        echo "   sudo nginx"
        echo "   # or reload: sudo nginx -s reload"
    else
        echo "   sudo systemctl start nginx"
        echo "   # or reload: sudo systemctl reload nginx"
    fi
    echo ""
    echo "2. Make sure your services are running:"
    echo "   - Frontend: https://127.0.0.1:8081"
    echo "   - Backend API: https://127.0.0.1:5000"
    echo ""
    echo "3. Access your application:"
    echo "   - Frontend: https://scada-linker.app"
    echo "   - Backend API: https://api.scada-linker.app"
    echo ""
else
    echo ""
    echo "❌ Nginx configuration test failed!"
    echo "Please check the configuration file and try again."
    exit 1
fi

