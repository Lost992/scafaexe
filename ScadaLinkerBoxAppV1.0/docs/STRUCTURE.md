# โครงสร้างโปรเจ็กต์ SCADA LINKER Platform v1.0

**วันที่สร้าง:** January 07, 2026  
**สถานะ:** โครงสร้างใหม่พร้อมใช้งาน - Modules ใหม่เป็น placeholder

---

## 📁 โครงสร้างโฟลเดอร์

```
ScadaLinkerBoxAppV1.0/
│
├── api/                          # Core API Service
│   ├── __init__.py
│   ├── app.py                    # ✅ Main Flask app
│   ├── auth.py                   # ✅ Authentication
│   ├── ci_data.py                # ✅ CI data handling
│   ├── connection_manager.py     # ✅ Database connection
│   ├── connection.py             # ✅ Legacy connection
│   ├── otp_service.py             # ✅ OTP service
│   ├── role_manager.py            # ✅ Role management
│   ├── status_manager.py          # ✅ Status monitoring
│   ├── tag_manager.py            # ✅ Tag management
│   ├── user_manager.py            # ✅ User management
│   │
│   ├── network_manager.py         # ⚠️ NEW: Network configuration (placeholder)
│   ├── data_buffer.py             # ⚠️ NEW: Store-and-forward (placeholder)
│   ├── queue_manager.py           # ⚠️ NEW: Queue management (placeholder)
│   ├── notification_service.py    # ⚠️ NEW: Notification system (placeholder)
│   ├── email_service.py            # ⚠️ NEW: Email notifications (placeholder)
│   ├── line_service.py            # ⚠️ NEW: LINE notifications (placeholder)
│   ├── notification_rules.py      # ⚠️ NEW: Notification rules (placeholder)
│   ├── config_manager.py          # ⚠️ NEW: Config export/import (placeholder)
│   ├── diagnostics.py            # ⚠️ NEW: System diagnostics (placeholder)
│   │
│   ├── static/                    # ✅ Static files
│   │   ├── exp.json
│   │   └── swagger.json
│   ├── templates/                 # ✅ Templates
│   ├── certs/                     # ✅ SSL certificates
│   ├── requirements.txt           # ✅ Dependencies
│   └── README.md                  # ✅ API documentation
│
├── data_collector/               # Data Collection Service
│   ├── __init__.py
│   ├── dss_ci_read.py             # ✅ Legacy DSS reader
│   ├── dss_ci_read_1min.py        # ✅ Legacy 1-min reader
│   ├── test_ms_sql_py2.py         # ✅ Test script
│   ├── get-pip.py                 # ✅ pip installer
│   ├── README.md                  # ✅ Documentation
│   │
│   ├── scada_reader.py            # ⚠️ NEW: Main SCADA reader (placeholder)
│   ├── dss_reader.py              # ⚠️ NEW: DSS-specific reader (placeholder)
│   ├── opc_reader.py              # ⚠️ NEW: Generic OPC reader (placeholder)
│   └── buffer_writer.py            # ⚠️ NEW: Buffer writer (placeholder)
│
├── webapp/                       # Web Management Interface
│   ├── app.py                     # ✅ Flask backend
│   ├── requirements.txt           # ✅ Dependencies
│   ├── setup_ssl.py               # ✅ SSL setup
│   ├── setup_hosts.sh             # ✅ Hosts setup
│   ├── start_dev.sh               # ✅ Dev startup script
│   ├── README.md                  # ✅ Documentation
│   │
│   ├── frontend/                  # React Frontend
│   │   ├── src/
│   │   │   ├── pages/
│   │   │   │   ├── Dashboard.jsx      # ✅ Ready
│   │   │   │   ├── Status.jsx         # ✅ Ready
│   │   │   │   ├── Tags.jsx           # ✅ Ready
│   │   │   │   ├── Settings.jsx       # ✅ Ready
│   │   │   │   ├── Login.jsx          # ✅ Ready
│   │   │   │   ├── Register.jsx       # ✅ Ready
│   │   │   │   ├── Users/             # ✅ Ready
│   │   │   │   └── Roles/             # ✅ Ready
│   │   │   │   │
│   │   │   │   ├── Network.jsx        # ⚠️ NEW: Network config (to be created)
│   │   │   │   ├── Notifications.jsx  # ⚠️ NEW: Notification rules (to be created)
│   │   │   │   ├── Diagnostics.jsx    # ⚠️ NEW: System diagnostics (to be created)
│   │   │   │   └── Config.jsx         # ⚠️ NEW: Config management (to be created)
│   │   │   ├── components/            # ✅ Components
│   │   │   ├── contexts/              # ✅ Contexts
│   │   │   ├── hooks/                 # ✅ Hooks
│   │   │   ├── api/                   # ✅ API client
│   │   │   └── styles/                # ✅ Styles
│   │   ├── package.json
│   │   ├── vite.config.js
│   │   └── tailwind.config.js
│   │
│   └── templates/                 # ✅ Flask templates
│       ├── base.html
│       ├── settings.html
│       └── tags.html
│
├── config/                       # Configuration Files
│   ├── scada_linker_v1.db        # ✅ SQLite database
│   ├── ms_create_script.sql      # ✅ Database schema
│   ├── insertTag.sql             # ✅ Tag insertion script
│   └── SelectTag.sql             # ✅ Tag selection script
│
├── logs/                         # Application Logs
│   └── (log files)
│
├── docs/                         # Documentation
│   ├── ARCHITECTURE_ANALYSIS.md  # ✅ Architecture analysis
│   ├── REQUIREMENTS.md           # ✅ Requirements
│   └── STRUCTURE.md              # ✅ This file
│
├── scripts/                       # Utility Scripts
│   ├── export_config.py          # ⚠️ NEW: Config export (placeholder)
│   ├── import_config.py          # ⚠️ NEW: Config import (placeholder)
│   └── diagnostics.py            # ⚠️ NEW: System diagnostics (placeholder)
│
├── README.md                      # ✅ Main documentation
├── VERSION                        # ✅ Version information
└── .gitignore                     # ✅ Git ignore rules
```

---

## 📊 สถานะไฟล์

### ✅ พร้อมใช้งาน (Ready)
- API Service (Flask)
- Authentication & RBAC
- Tag Management
- User & Role Management
- Database Integration
- Web Frontend (React)
- Data Collection (DSS)

### ⚠️ Placeholder (ต้องพัฒนา)
- Network Manager
- Data Buffer & Queue Manager
- Notification Services (Email, LINE)
- Notification Rules Engine
- Config Manager
- Diagnostics Module
- New Frontend Pages

---

## 🔄 การเปลี่ยนแปลงจากโครงสร้างเดิม

### โครงสร้างเดิม → โครงสร้างใหม่

1. **`dss_ci_tag/`** → **`data_collector/`**
   - เปลี่ยนชื่อโฟลเดอร์ให้สอดคล้องกับฟังก์ชัน
   - เพิ่ม modules ใหม่สำหรับ SCADA readers

2. **`manage/webapp/`** → **`webapp/`**
   - ย้าย webapp ขึ้นระดับ root
   - ลบ desktop GUI (manage/app.py) ออก

3. **`api/`** → **`api/`** (เพิ่ม modules)
   - เพิ่ม modules ใหม่ 8 ตัว (placeholder)

4. **เพิ่ม `scripts/`**
   - Utility scripts สำหรับ config และ diagnostics

---

## 📝 ขั้นตอนต่อไป

1. ✅ สร้างโครงสร้างใหม่เสร็จแล้ว
2. ⏳ พัฒนา Network Manager Module
3. ⏳ พัฒนา Store-and-Forward Mechanism
4. ⏳ พัฒนา Notification System
5. ⏳ สร้าง Frontend Pages ใหม่
6. ⏳ Testing & Integration

---

**Last Updated:** January 07, 2026

