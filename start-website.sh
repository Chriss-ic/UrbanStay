#!/bin/bash
echo " Starting Campus Housing Website..."

# Change to your project directory
cd /home/chris/kejani-connect

# Start MariaDB if not running
sudo systemctl start mariadb

# Start PHP development server
echo " Starting PHP server on http://localhost:8000"
php -S localhost:8000 -t .

echo " Website is running!"
echo " Open: http://localhost:8000"
echo " Press Ctrl+C to stop the server"