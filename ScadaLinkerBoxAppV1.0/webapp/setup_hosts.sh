#!/bin/bash

# Script to add scada-linker.app to /etc/hosts

HOSTS_FILE="/etc/hosts"
DOMAIN="scada-linker.app"
IP="127.0.0.1"

# Check if domain already exists in hosts file
if grep -q "$DOMAIN" "$HOSTS_FILE" 2>/dev/null; then
    echo "✓ $DOMAIN already exists in $HOSTS_FILE"
    exit 0
fi

# Add domain to hosts file (requires sudo)
echo "Adding $DOMAIN to $HOSTS_FILE..."
echo "$IP    $DOMAIN" | sudo tee -a "$HOSTS_FILE" > /dev/null

if [ $? -eq 0 ]; then
    echo "✓ Successfully added $DOMAIN to $HOSTS_FILE"
    echo "  You can now access the app at: https://$DOMAIN:3000"
else
    echo "✗ Failed to add $DOMAIN to $HOSTS_FILE"
    echo "  Please run manually:"
    echo "  sudo sh -c 'echo \"$IP    $DOMAIN\" >> $HOSTS_FILE'"
    exit 1
fi


