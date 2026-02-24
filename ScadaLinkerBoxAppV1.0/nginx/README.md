# Nginx Reverse Proxy Setup

Nginx reverse proxy configuration เพื่อให้เข้าถึง SCADA LINKER โดยไม่ต้องระบุ port

## วัตถุประสงค์

- `https://scada-linker.app` → Frontend (port 8081)
- `https://api.scada-linker.app` → Backend API (port 5000)

## การติดตั้ง

### 1. ติดตั้ง Nginx

**macOS:**
```bash
brew install nginx
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt-get update
sudo apt-get install nginx
```

**Linux (CentOS/RHEL):**
```bash
sudo yum install nginx
```

### 2. รัน Setup Script

```bash
cd nginx
./setup_nginx.sh
```

Script จะ:
- ตรวจสอบว่า nginx ติดตั้งแล้วหรือไม่
- อัปเดต certificate paths ใน config file
- คัดลอก config file ไปยังตำแหน่งที่เหมาะสม
- ทดสอบ configuration

### 3. Start/Reload Nginx

**macOS:**
```bash
sudo nginx
# หรือ reload: sudo nginx -s reload
```

**Linux:**
```bash
sudo systemctl start nginx
# หรือ reload: sudo systemctl reload nginx
```

## การใช้งาน

### ตรวจสอบสถานะ Nginx

**macOS:**
```bash
sudo nginx -t  # Test configuration
ps aux | grep nginx  # Check if running
```

**Linux:**
```bash
sudo nginx -t  # Test configuration
sudo systemctl status nginx  # Check status
```

### Stop Nginx

**macOS:**
```bash
sudo nginx -s stop
```

**Linux:**
```bash
sudo systemctl stop nginx
```

### Restart Nginx

**macOS:**
```bash
sudo nginx -s reload
```

**Linux:**
```bash
sudo systemctl restart nginx
```

## URLs

หลังจาก setup แล้ว:

- **Frontend:** `https://scada-linker.app` (ไม่ต้องใส่ port)
- **Backend API:** `https://api.scada-linker.app` (ไม่ต้องใส่ port)
- **API Login:** `https://api.scada-linker.app/auth/login`

## Troubleshooting

### Nginx ไม่ start

1. ตรวจสอบว่า port 443 ว่าง:
   ```bash
   lsof -i :443
   ```

2. ตรวจสอบ error logs:
   ```bash
   # macOS
   tail -f /usr/local/var/log/nginx/error.log
   
   # Linux
   tail -f /var/log/nginx/error.log
   ```

### Certificate Errors

ตรวจสอบว่า certificate paths ใน config file ถูกต้อง:
```bash
cat /usr/local/etc/nginx/servers/scada-linker.conf  # macOS
cat /etc/nginx/sites-available/scada-linker.conf    # Linux
```

### Services ไม่สามารถเข้าถึงได้

ตรวจสอบว่า Frontend และ Backend ยังรันอยู่:
```bash
lsof -i :8081  # Frontend
lsof -i :5000  # Backend API
```

## Manual Configuration

หากต้องการแก้ไข config file ด้วยตนเอง:

**macOS:**
```bash
sudo nano /usr/local/etc/nginx/servers/scada-linker.conf
```

**Linux:**
```bash
sudo nano /etc/nginx/sites-available/scada-linker.conf
```

หลังจากแก้ไข:
```bash
sudo nginx -t  # Test
sudo nginx -s reload  # Reload (macOS)
# หรือ
sudo systemctl reload nginx  # Reload (Linux)
```

