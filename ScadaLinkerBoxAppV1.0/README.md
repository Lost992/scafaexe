# SCADA LINKER Platform v1.0

**Industrial SCADA Data Gateway & Management Appliance**

---

## 📋 ภาพรวม

**SCADA Linker** คืออุปกรณ์อุตสาหกรรมสำหรับเชื่อมโยงข้อมูลจากระบบ SCADA เดิมไปยังระบบฐานข้อมูลและระบบรายงานของฝ่าย IT โดย **ไม่กระทบการควบคุมการผลิต และไม่ต้องแก้ PLC หรือ SCADA Project เดิม**

ออกแบบในรูปแบบ **Industrial Appliance** พร้อมระบบบริหารจัดการผ่าน Web เหมือน Router องค์กร

---

## 🏗️ โครงสร้างโปรเจ็กต์

```
ScadaLinkerBoxAppV1.0/
├── api/                          # Core API Service
│   ├── app.py                    # Main Flask app
│   ├── auth.py                   # Authentication
│   ├── network_manager.py        # Network configuration (NEW)
│   ├── data_buffer.py            # Store-and-forward (NEW)
│   ├── queue_manager.py          # Queue management (NEW)
│   ├── notification_service.py   # Notification system (NEW)
│   ├── email_service.py          # Email notifications (NEW)
│   ├── line_service.py           # LINE notifications (NEW)
│   ├── notification_rules.py     # Notification rules (NEW)
│   ├── config_manager.py         # Config export/import (NEW)
│   ├── diagnostics.py            # System diagnostics (NEW)
│   ├── tag_manager.py            # Tag management
│   ├── user_manager.py           # User management
│   ├── role_manager.py           # Role & permission management
│   ├── connection_manager.py     # Database connection
│   ├── status_manager.py         # Status monitoring
│   └── ci_data.py                # CI data handling
│
├── data_collector/               # Data Collection Service
│   ├── scada_reader.py           # Main SCADA reader (NEW)
│   ├── dss_reader.py             # DSS-specific reader (NEW)
│   ├── opc_reader.py             # Generic OPC reader (NEW)
│   ├── buffer_writer.py          # Buffer writer (NEW)
│   ├── dss_ci_read.py            # Legacy DSS reader
│   └── dss_ci_read_1min.py       # Legacy 1-min reader
│
├── webapp/                       # Web Management Interface (Frontend Only)
│   ├── frontend/                 # React frontend
│   │   ├── src/
│   │   │   ├── pages/
│   │   │   │   ├── Dashboard.jsx
│   │   │   │   ├── Network.jsx        # NEW: Network config
│   │   │   │   ├── Notifications.jsx  # NEW: Notification rules
│   │   │   │   ├── Diagnostics.jsx   # NEW: System diagnostics
│   │   │   │   ├── Config.jsx         # NEW: Config management
│   │   │   │   ├── Status.jsx
│   │   │   │   ├── Tags.jsx
│   │   │   │   └── Settings.jsx
│   │   │   ├── components/       # React components
│   │   │   ├── api/              # API client
│   │   │   └── ...
│   │   ├── package.json
│   │   └── vite.config.js
│   ├── setup_hosts.sh            # Hosts file setup script
│   ├── setup_ssl.py              # SSL certificate setup
│   ├── start_dev.sh              # Development startup script
│   └── README.md                 # Webapp documentation
│
├── config/                       # Configuration Files
│   ├── scada_linker_v1.db       # SQLite database
│   ├── ms_create_script.sql     # Database schema
│   └── ...
│
├── logs/                         # Application Logs
│   └── ...
│
├── docs/                         # Documentation
│   ├── ARCHITECTURE_ANALYSIS.md
│   ├── REQUIREMENTS.md
│   └── ...
│
└── scripts/                      # Utility Scripts
    ├── export_config.py         # Config export
    ├── import_config.py         # Config import
    └── diagnostics.py           # System diagnostics
```

---

## 🚀 คุณสมบัติหลัก

### ✅ พร้อมใช้งาน
- ✅ Web Management Interface (React Frontend)
- ✅ REST API with Swagger Documentation (Flask)
- ✅ JWT Authentication & RBAC
- ✅ Tag Management
- ✅ User & Role Management
- ✅ Database Integration (SQLite + MS SQL Server)
- ✅ Data Collection from DSS/CI Systems
- ✅ Status Monitoring

### ⚠️ กำลังพัฒนา (NEW)
- ⚠️ Dual LAN / Network Configuration
- ⚠️ Store-and-Forward Mechanism
- ⚠️ Notification System (Email + LINE)
- ⚠️ Notification Rules Engine
- ⚠️ System Diagnostics
- ⚠️ Configuration Export/Import

---

## 📦 การติดตั้ง

### Prerequisites

**Option 1: Native Installation**
- Python 3.12+
- Node.js 18+ (for frontend)
- SQLite 3
- MS SQL Server (for production)
- mkcert (for SSL certificates in development)
- Nginx (optional, for reverse proxy)

**Option 2: Docker (Recommended)**
- Docker Desktop หรือ Docker Engine + Docker Compose
- Docker version 20.10+
- Docker Compose version 2.0+

### Quick Start

#### Option A: Docker Compose (Recommended) 🐳

**Without SQL Server (Default):**
```bash
# 1. Setup hosts file
sudo sh -c 'echo "127.0.0.1 scada-linker.app api.scada-linker.app" >> /etc/hosts'

# 2. Generate SSL certificates
cd webapp/frontend/certs
mkcert -cert-file scada-linker.app.pem -key-file scada-linker.app-key.pem scada-linker.app api.scada-linker.app localhost 127.0.0.1
cp *.pem ../../api/certs/

# 3. Start all services with Docker Compose
cd ../../..
docker-compose up -d

# 4. View logs
docker-compose logs -f
```

**With SQL Server Express 2025 (For Testing):**
```bash
# Start with SQL Server for testing
docker-compose -f docker-compose.yml -f docker-compose.test.yml up -d

# Test SQL Server connection
./docker/test-connection.sh
```

Services จะรันที่:
- Frontend: `https://scada-linker.app` (via Nginx)
- Backend API: `https://api.scada-linker.app` (via Nginx)
- SQL Server: `localhost:1433` (only when using test compose)

ดูรายละเอียดเพิ่มเติมที่:
- [docker/README.md](docker/README.md)
- [docker/SQL_SERVER_SETUP.md](docker/SQL_SERVER_SETUP.md) 🗄️

#### Option B: Native Installation

#### 1. Setup Hosts File (Required)

```bash
# macOS/Linux
sudo sh -c 'echo "127.0.0.1    scada-linker.app api.scada-linker.app" >> /etc/hosts'

# Or use the provided script
cd webapp
./setup_hosts.sh
```

#### 2. Setup SSL Certificates (Required for HTTPS)

```bash
# Install mkcert if not installed
# macOS: brew install mkcert
# Linux: See https://github.com/FiloSottile/mkcert

# Generate certificates
cd webapp/frontend/certs
mkcert -cert-file scada-linker.app.pem -key-file scada-linker.app-key.pem scada-linker.app api.scada-linker.app localhost 127.0.0.1

# Copy to API directory
cp scada-linker.app.pem scada-linker.app-key.pem ../../api/certs/
```

#### 2.5. Setup Nginx Reverse Proxy (Optional - เพื่อไม่ต้องใส่ port)

หากต้องการเข้าถึงโดยไม่ต้องระบุ port (`https://scada-linker.app` แทน `https://scada-linker.app:8081`):

```bash
# ติดตั้ง nginx
# macOS: brew install nginx
# Linux: sudo apt-get install nginx

# รัน setup script
cd nginx
./setup_nginx.sh

# Start nginx
# macOS: sudo nginx
# Linux: sudo systemctl start nginx
```

ดูรายละเอียดเพิ่มเติมที่: [nginx/README.md](nginx/README.md)

#### 3. API Service Setup

```bash
cd api
python -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

API จะรันที่: `https://api.scada-linker.app:5000`

#### 4. Frontend Setup

```bash
cd webapp/frontend
npm install
npm run dev
```

Frontend จะรันที่: `https://scada-linker.app:8081`

**หมายเหตุ:** Frontend เป็น React application ที่เชื่อมต่อกับ REST API ที่รันแยก (port 5000) ไม่ต้องการ Python backend แยก

### Default Login Credentials

หลังจากติดตั้งเสร็จ คุณสามารถเข้าสู่ระบบด้วย:

- **Email:** `admin@scada-linker.com`
- **Password:** `admin123`

⚠️ **สำคัญ:** ควรเปลี่ยน password ทันทีหลังติดตั้งใน production environment

---

## 🔧 Configuration

### Network Configuration
- **LAN1 (OT Network):** Configure via Web UI - เชื่อมต่อกับ SCADA System
- **LAN2 (IT Network):** Configure via Web UI - เชื่อมต่อกับ Database Server

### Database Configuration
- **SQLite:** Local configuration database (`config/scada_linker_v1.db`)
  - เก็บข้อมูล: Users, Roles, Tags, Connection Settings
  - สร้างอัตโนมัติเมื่อรัน API server ครั้งแรก
- **MS SQL Server:** Configure via Web UI (Settings page)
  - ใช้สำหรับเก็บข้อมูล SCADA ที่อ่านได้

### Notification Configuration
- **Email (SMTP):** Configure via Web UI (เมื่อ feature พร้อม)
- **LINE Notify:** Configure via Web UI (เมื่อ feature พร้อม)

### User Management
- **Default Admin User:**
  - Email: `admin@scada-linker.com`
  - Password: `admin123`
  - Role: Administrator (Full access)
- **Roles:**
  - `admin`: Full system access
  - `user`: Standard user access
  - `viewer`: Read-only access (when implemented)

---

## 📚 Documentation

- [Architecture Analysis](docs/ARCHITECTURE_ANALYSIS.md)
- [Project Structure](docs/STRUCTURE.md)
- [Requirements](docs/REQUIREMENTS.md)
- [Docker Setup Guide](docker/README.md) 🐳
- [Nginx Reverse Proxy Setup](nginx/README.md)
- [API Documentation](https://api.scada-linker.app:5000/swagger) (when API server is running)

## 🌐 Access URLs

เมื่อรันระบบแล้ว คุณสามารถเข้าถึงได้ที่:

### ด้วย Port (Default)
- **Frontend (Web UI):** `https://scada-linker.app:8081`
- **Backend API:** `https://api.scada-linker.app:5000`
- **API Swagger Docs:** `https://api.scada-linker.app:5000/swagger`

### โดยไม่ต้องใส่ Port (ต้อง setup Nginx)
- **Frontend (Web UI):** `https://scada-linker.app`
- **Backend API:** `https://api.scada-linker.app`
- **API Swagger Docs:** `https://api.scada-linker.app/swagger`
- **API Login:** `https://api.scada-linker.app/auth/login`

**หมายเหตุ:** หาก setup Nginx reverse proxy แล้ว จะสามารถเข้าถึงได้โดยไม่ต้องใส่ port

---

## 🎯 Design Principles

- ✅ Read-only Data Access (ไม่เขียนกลับ PLC)
- ✅ แยกเครือข่าย OT / IT ชัดเจน
- ✅ On-Premise 100%
- ✅ ไม่พึ่ง Cloud
- ✅ IT / Audit Friendly
- ✅ ใช้งานต่อเนื่อง 24/7

---

## 🔍 Troubleshooting

### Frontend ไม่สามารถเชื่อมต่อกับ Backend

1. ตรวจสอบว่า API server รันอยู่:
   ```bash
   lsof -ti:5000
   ```

2. ตรวจสอบ CORS configuration ใน `api/app.py`

3. ตรวจสอบว่า frontend port ถูกต้อง (8081)

### SSL Certificate Errors

- ตรวจสอบว่า certificates อยู่ในตำแหน่งที่ถูกต้อง:
  - `webapp/frontend/certs/scada-linker.app.pem`
  - `api/certs/scada-linker.app.pem`
- หากยังมีปัญหา ให้ยอมรับ self-signed certificate ในเบราว์เซอร์

### Database Issues

- ตรวจสอบว่า `config/scada_linker_v1.db` มีอยู่
- ตรวจสอบ file permissions
- Database จะถูกสร้างอัตโนมัติเมื่อรัน API server ครั้งแรก

### Nginx Reverse Proxy Issues

- ตรวจสอบว่า nginx รันอยู่:
  ```bash
  # macOS
  ps aux | grep nginx
  
  # Linux
  sudo systemctl status nginx
  ```

- ตรวจสอบว่า services ยังรันอยู่:
  ```bash
  lsof -i :8081  # Frontend
  lsof -i :5000  # Backend API
  ```

- ดู error logs:
  ```bash
  # macOS
  tail -f /usr/local/var/log/nginx/error.log
  
  # Linux
  tail -f /var/log/nginx/error.log
  ```

## 📝 Version

**Current Version:** 1.0.0  
**Build Date:** January 07, 2026  
**Last Updated:** January 07, 2026

---

## 🛠️ Development

### Architecture Overview

ระบบใช้ **Microservices Architecture** แบบแยก Frontend และ Backend:

```
┌─────────────────┐         ┌─────────────────┐
│  React Frontend │  ────►  │  Flask REST API │
│  (Port 8081)    │  HTTPS  │  (Port 5000)    │
└─────────────────┘         └─────────────────┘
                                      │
                                      ▼
                            ┌─────────────────┐
                            │  SQLite DB      │
                            │  (Config)       │
                            └─────────────────┘
```

### Running Both Services

ใช้ script ที่มีอยู่:
```bash
cd webapp
./start_dev.sh
```

หรือรันแยกกัน:
```bash
# Terminal 1: API Server (Backend)
cd api
source .venv/bin/activate
python app.py

# Terminal 2: Frontend (React)
cd webapp/frontend
npm run dev
```

### Ports Configuration

- **Frontend:** Port 8081 (configurable in `webapp/frontend/vite.config.js`)
- **Backend API:** Port 5000 (configurable in `api/app.py`)

### Development Notes

- Frontend และ Backend รันแยกกัน (separate processes)
- Frontend ใช้ Vite dev server (HMR enabled)
- Backend ใช้ Flask development server
- ทั้งสองใช้ HTTPS ด้วย mkcert certificates
- Frontend proxy API requests ไปยัง Backend ผ่าน Vite proxy configuration

## 📄 License

Proprietary - Yokogawa Project

---

## 👥 Support

For issues and questions, please contact the development team.

---

## 📌 Quick Reference

### Default Credentials
- **Email:** `admin@scada-linker.com`
- **Password:** `admin123`

### Key Files
- **API Server:** `api/app.py`
- **Frontend Config:** `webapp/frontend/vite.config.js`
- **Database:** `config/scada_linker_v1.db`
- **API Documentation:** `https://api.scada-linker.app:5000/swagger`

### Important Ports
- **Frontend:** 8081
- **Backend API:** 5000

---

**Last Updated:** January 07, 2026

