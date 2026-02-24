# SCADA LINKER Platform - Software Specification

**Version:** 1.0.0  
**Last Updated:** January 15, 2026  
**Purpose:** This document provides comprehensive specifications for Cursor AI to understand and work with the SCADA LINKER codebase.

---

## 📋 Table of Contents

1. [Project Overview](#1-project-overview)
2. [Architecture & Design Principles](#2-architecture--design-principles)
3. [Technology Stack](#3-technology-stack)
4. [Directory Structure](#4-directory-structure)
5. [Component Specifications](#5-component-specifications)
6. [API Specifications](#6-api-specifications)
7. [Database Schema](#7-database-schema)
8. [Coding Standards & Conventions](#8-coding-standards--conventions)
9. [Deployment & Configuration](#9-deployment--configuration)
10. [Development Workflow](#10-development-workflow)
11. [Common Patterns & Best Practices](#11-common-patterns--best-practices)
12. [Testing Guidelines](#12-testing-guidelines)

---

## 1. Project Overview

### 1.1 What is SCADA LINKER?

**SCADA LINKER** is an Industrial Appliance that acts as a **Gateway** to bridge data from existing SCADA systems to IT databases and reporting systems, **without affecting production control** and **without modifying PLC or SCADA projects**.

### 1.2 Key Characteristics

- ✅ **Read-Only Data Access** - Never writes back to PLC/SCADA
- ✅ **Non-Invasive** - No changes to existing SCADA/PLC projects required
- ✅ **OT/IT Network Separation** - Dual LAN support (LAN1: OT, LAN2: IT)
- ✅ **On-Premise 100%** - No cloud dependencies
- ✅ **Router-like Management** - Web-based management interface
- ✅ **24/7 Operation** - Designed for continuous operation
- ✅ **Store-and-Forward** - Data buffering for network resilience

### 1.3 Problem Statement

Industrial facilities face challenges:
- SCADA systems (OT Network) are isolated from IT systems (IT Network) for security
- IT departments need production data for reporting but cannot access SCADA directly
- Direct connections pose security risks to control systems

**SCADA LINKER** solves this by:
1. Reading data from SCADA via LAN1 (OT Network)
2. Sending data to Database Server via LAN2 (IT Network)
3. Implementing Store-and-Forward mechanism to ensure no data loss during network outages

### 1.4 Key Concepts

- **Industrial Appliance**: Hardware/software device designed specifically for industrial use
- **OT/IT Separation**: Operational Technology (control systems) vs Information Technology (business systems)
- **Read-Only Gateway**: Only reads from SCADA, never writes back
- **Store-and-Forward**: Buffer mechanism to handle network interruptions

---

## 2. Architecture & Design Principles

### 2.1 System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    SCADA LINKER Appliance                   │
│                                                              │
│  ┌──────────────────┐         ┌──────────────────┐         │
│  │  Web Management  │  HTTPS  │   REST API       │         │
│  │  Interface       │◄────────┤   (Flask)        │         │
│  │  (React)         │         │   Port: 5000     │         │
│  └──────────────────┘         └────────┬─────────┘         │
│                                         │                   │
│  ┌──────────────────┐                  │                   │
│  │  Data Collector  │                  │                   │
│  │  Service         │                  │                   │
│  │  (Python)        │                  │                   │
│  └────────┬─────────┘                  │                   │
│           │                            │                   │
│           │                            ▼                   │
│           │                  ┌──────────────────┐         │
│           │                  │  Store-and-      │         │
│           │                  │  Forward Buffer  │         │
│           │                  └────────┬─────────┘         │
│           │                            │                   │
│           │                            │                   │
└───────────┼────────────────────────────┼───────────────────┘
            │                            │
            │                            │
    ┌───────▼──────┐            ┌────────▼────────┐
    │ SCADA        │            │ IT Database    │
    │ System       │            │ Server         │
    │ (OT Network) │            │ (IT Network)   │
    └──────────────┘            └────────────────┘
```

### 2.2 Design Principles

1. **Separation of Concerns**
   - Frontend (React) - UI/UX only
   - Backend API (Flask) - Business logic
   - Data Collector - SCADA data reading
   - Store-and-Forward - Data buffering

2. **Microservices Architecture**
   - Each service runs independently
   - Services communicate via REST API or message queues
   - Can be deployed separately

3. **Security First**
   - JWT authentication
   - Role-Based Access Control (RBAC)
   - HTTPS only
   - No direct database access from frontend

4. **Resilience**
   - Store-and-Forward for network outages
   - Health checks and monitoring
   - Graceful error handling
   - Automatic retry mechanisms

5. **Maintainability**
   - Clear code structure
   - Comprehensive documentation
   - Modular design
   - Standard coding conventions

---

## 3. Technology Stack

### 3.1 Backend (API Service)

- **Framework**: Flask 3.1.2
- **API Documentation**: Flask-RESTX with Swagger UI
- **Authentication**: JWT (PyJWT 2.8.0)
- **Database**: 
  - SQLite (configuration database)
  - MS SQL Server (production data storage)
- **Database Drivers**: 
  - pyodbc (ODBC Driver 18 for SQL Server)
  - pymssql (alternative SQL Server driver)
- **CORS**: flask-cors
- **Logging**: Python logging module
- **Python Version**: 3.12+

### 3.2 Frontend (Web Management Interface)

- **Framework**: React 18+
- **Build Tool**: Vite 5+
- **UI Libraries**: 
  - Tailwind CSS
  - Bootstrap 5
- **HTTP Client**: Axios (via custom API client)
- **Routing**: React Router
- **State Management**: React Context API
- **Node Version**: 18+

### 3.3 Data Collector

- **Language**: Python 3.12+
- **SCADA Protocols**: 
  - OPC (Open Platform Communications)
  - DSS/CI (Distributed Control System)
- **Dependencies**: SCADA-specific libraries

### 3.4 Infrastructure

- **Containerization**: Docker + Docker Compose
- **Reverse Proxy**: Nginx
- **SSL/TLS**: mkcert (development), Let's Encrypt (production)
- **Database**: SQL Server Express 2025 (optional, for testing)

---

## 4. Directory Structure

```
ScadaLinkerBoxAppV1.0/
│
├── api/                          # Core API Service
│   ├── app.py                    # Main Flask application
│   ├── auth.py                   # Authentication & JWT
│   ├── user_manager.py           # User CRUD operations
│   ├── role_manager.py           # Role & permission management
│   ├── tag_manager.py            # SCADA tag management
│   ├── connection_manager.py     # Database connection management
│   ├── status_manager.py         # System status monitoring
│   ├── ci_data.py                # CI data handling
│   ├── otp_service.py            # OTP generation service
│   │
│   ├── network_manager.py         # ⚠️ Network configuration (placeholder)
│   ├── data_buffer.py            # ⚠️ Store-and-forward buffer (placeholder)
│   ├── queue_manager.py          # ⚠️ Queue management (placeholder)
│   ├── notification_service.py   # ⚠️ Notification system (placeholder)
│   ├── email_service.py          # ⚠️ Email notifications (placeholder)
│   ├── line_service.py           # ⚠️ LINE notifications (placeholder)
│   ├── notification_rules.py     # ⚠️ Notification rules (placeholder)
│   ├── config_manager.py         # ⚠️ Config export/import (placeholder)
│   ├── diagnostics.py            # ⚠️ System diagnostics (placeholder)
│   │
│   ├── certs/                    # SSL certificates
│   ├── config/                   # Runtime configuration
│   ├── static/                   # Static files (Swagger JSON)
│   ├── templates/                # HTML templates
│   ├── logs/                     # Application logs
│   ├── Dockerfile                # Docker image definition
│   ├── requirements.txt          # Python dependencies
│   └── README.md                 # API documentation
│
├── data_collector/               # Data Collection Service
│   ├── scada_reader.py           # Main SCADA reader (placeholder)
│   ├── dss_reader.py             # DSS-specific reader (placeholder)
│   ├── opc_reader.py             # Generic OPC reader (placeholder)
│   ├── modbus_reader.py          # Modbus TCP reader (placeholder)
│   ├── buffer_writer.py          # Buffer writer (placeholder)
│   ├── dss_ci_read.py            # Legacy DSS reader
│   └── dss_ci_read_1min.py       # Legacy 1-min reader
│
├── data_collector_windows/       # Windows Service for SCADA Server
│   ├── service/                  # Windows Service implementation
│   │   ├── scada_linker_service.py  # Main Windows Service
│   │   ├── service_installer.py     # Service installer/uninstaller
│   │   └── service_config.py         # Service configuration
│   ├── protocols/                # SCADA protocol implementations
│   │   ├── opc_client.py         # OPC DA/UA client
│   │   ├── dss_client.py         # DSS/CI client
│   │   ├── modbus_client.py      # Modbus TCP client
│   │   └── protocol_factory.py   # Protocol factory pattern
│   ├── network/                  # Network communication
│   │   ├── api_client.py         # REST API client for SCADA LINKER
│   │   ├── connection_manager.py # Connection management
│   │   └── retry_handler.py      # Retry logic for network failures
│   ├── config/                   # Configuration management
│   │   ├── config_manager.py     # Configuration file management
│   │   └── config.json           # Service configuration template
│   ├── logging/                  # Logging utilities
│   │   └── logger.py              # Windows Event Log integration
│   ├── build/                    # Build scripts
│   │   ├── build_service.bat     # Build Windows Service
│   │   ├── create_installer.iss  # Inno Setup installer script
│   │   └── requirements.txt      # Python dependencies
│   └── README.md                 # Windows Service documentation
│
├── webapp/                       # Web Management Interface
│   ├── frontend/                 # React frontend
│   │   ├── src/
│   │   │   ├── pages/            # Page components
│   │   │   │   ├── Dashboard.jsx
│   │   │   │   ├── Login.jsx
│   │   │   │   ├── Network.jsx
│   │   │   │   ├── Notifications.jsx
│   │   │   │   ├── Diagnostics.jsx
│   │   │   │   ├── Config.jsx
│   │   │   │   ├── Status.jsx
│   │   │   │   ├── Tags.jsx
│   │   │   │   ├── Settings.jsx
│   │   │   │   └── Users.jsx
│   │   │   ├── components/       # Reusable components
│   │   │   ├── contexts/        # React contexts (AuthContext)
│   │   │   ├── api/             # API client
│   │   │   └── App.jsx          # Main app component
│   │   ├── certs/               # SSL certificates
│   │   ├── package.json         # Node dependencies
│   │   └── vite.config.js       # Vite configuration
│   ├── setup_hosts.sh           # Hosts file setup
│   ├── setup_ssl.py             # SSL certificate setup
│   └── start_dev.sh             # Development startup script
│
├── config/                       # Configuration Files
│   ├── scada_linker_v1.db       # SQLite configuration database
│   └── sql_scripts/              # SQL initialization scripts
│       ├── sqlite/
│       └── sqlserver/
│
├── sqlserver/                    # SQL Server Configuration
│   ├── docker-compose.yml       # SQL Server service
│   ├── README.md                # SQL Server documentation
│   ├── test-connection.sh       # Connection test script
│   ├── shrink-logs.sh           # Log management script
│   └── scripts/                  # SQL scripts
│       ├── init/                # Initialization scripts
│       ├── log-management.sql
│       └── maintenance-job.sql
│
├── nginx/                        # Nginx Configuration
│   ├── scada-linker.conf        # Native nginx config
│   ├── scada-linker-docker.conf # Docker nginx config
│   └── setup_nginx.sh            # Setup script
│
├── docker/                       # Docker Utilities
│   └── (legacy files - moved to sqlserver/)
│
├── scripts/                      # Utility Scripts
│   ├── export_config.py         # Configuration export
│   ├── import_config.py         # Configuration import
│   └── diagnostics.py           # System diagnostics
│
├── docs/                         # Documentation
│   ├── ARCHITECTURE_ANALYSIS.md
│   └── STRUCTURE.md
│
├── logs/                         # Application Logs
│
├── docker-compose.yml           # Main Docker Compose
├── docker-compose.test.yml      # Test configuration (SQL Server)
├── README.md                     # Main documentation
├── VERSION                       # Version information
└── SCADA_LINKER_SPEC.MD         # This file
```

---

## 5. Component Specifications

### 5.1 API Service (`api/`)

#### 5.1.1 Main Application (`app.py`)

**Purpose**: Flask application entry point, route definitions, API setup

**Key Features**:
- Flask app initialization
- CORS configuration
- Swagger UI setup
- Route registration
- Error handling
- SSL/HTTPS support

**Important Notes**:
- Uses Flask-RESTX for API documentation
- CORS configured for specific origins (not wildcard)
- SSL certificates located in `api/certs/`
- Runs on port 5000 (HTTPS)

#### 5.1.2 Authentication (`auth.py`)

**Purpose**: User authentication, JWT token management, password hashing

**Key Functions**:
- `login_user(email, password)` - Authenticate user, return JWT token
- `register_user(name, email, password, ...)` - Create new user
- `require_auth(f)` - Decorator for protected routes
- `verify_token(token)` - Verify JWT token
- `hash_password(password)` - Hash password using bcrypt
- `get_user_permissions(user_id)` - Get user permissions

**Database**: SQLite (`config/scada_linker_v1.db`)

**Default Admin User**:
- Email: `admin@scada-linker.com`
- Password: `admin123`
- Role: `admin`

#### 5.1.3 User Management (`user_manager.py`)

**Purpose**: User CRUD operations

**Key Functions**:
- `get_all_users()` - List all users
- `get_user_by_id(user_id)` - Get user by ID
- `create_user(name, email, password, ...)` - Create user
- `update_user(user_id, ...)` - Update user
- `delete_user(user_id)` - Delete user
- `bulk_delete_users(user_ids)` - Bulk delete

**Database**: SQLite

#### 5.1.4 Role Management (`role_manager.py`)

**Purpose**: Role and permission management (RBAC)

**Key Functions**:
- `get_all_roles()` - List all roles
- `get_role_by_id(role_id)` - Get role by ID
- `create_role(title, description, permissions)` - Create role
- `update_role(role_id, ...)` - Update role
- `delete_role(role_id)` - Delete role
- `get_all_permissions()` - List all permissions
- `get_role_permissions(role_id)` - Get role permissions

**Default Roles**:
- `admin` - Full system access
- `user` - Standard user access

**Permissions**: Stored as strings (e.g., `dashboard.index`, `users.create`)

#### 5.1.5 Tag Management (`tag_manager.py`)

**Purpose**: SCADA tag configuration and management

**Key Functions**:
- `get_all_tags()` - List all tags
- `get_tag_by_id(tag_id)` - Get tag by ID
- `create_tag(name, address, data_type, ...)` - Create tag
- `update_tag(tag_id, ...)` - Update tag
- `delete_tag(tag_id)` - Delete tag

**Database**: SQLite

**Tag Properties**:
- `name` - Tag name
- `address` - SCADA address/path
- `data_type` - Data type (int, float, string, bool)
- `unit` - Unit of measurement
- `description` - Tag description

#### 5.1.6 Connection Manager (`connection_manager.py`)

**Purpose**: Database connection management (MS SQL Server)

**Key Functions**:
- `save_connection_settings(...)` - Save connection settings
- `get_connection_settings()` - Get current settings
- `test_connection(...)` - Test database connection
- `get_available_drivers()` - List available ODBC drivers

**Database**: SQLite (stores connection settings)

**Supported Drivers**:
- ODBC Driver 18 for SQL Server
- ODBC Driver 17 for SQL Server
- pymssql (fallback)

#### 5.1.7 Status Manager (`status_manager.py`)

**Purpose**: System status monitoring

**Key Functions**:
- `get_status()` - Get system status
- `update_status(key, value)` - Update status

**Status Keys**:
- `api_status` - API service status
- `data_collector_status` - Data collector status
- `database_status` - Database connection status
- `network_status` - Network connectivity status

#### 5.1.8 Placeholder Modules (⚠️ To Be Implemented)

These modules exist but are placeholders:

- `network_manager.py` - Dual LAN configuration (LAN1: OT, LAN2: IT)
- `data_buffer.py` - Store-and-forward buffer implementation
- `queue_manager.py` - Message queue management
- `notification_service.py` - Notification system (Email, LINE)
- `email_service.py` - Email notification service
- `line_service.py` - LINE Notify integration
- `notification_rules.py` - Notification rule engine
- `config_manager.py` - Configuration export/import
- `diagnostics.py` - System diagnostics and health checks

### 5.2 Frontend (`webapp/frontend/`)

#### 5.2.1 Architecture

- **Framework**: React 18+ with functional components and hooks
- **Build Tool**: Vite 5+
- **Routing**: React Router v6
- **State Management**: React Context API
- **API Client**: Custom axios-based client (`src/api/api.js`)
- **UI Libraries**: 
  - Bootstrap 5.3.2
  - Tailwind CSS 3.4.0
  - React Bootstrap 2.9.1
- **Icons**: @iconify/react, Bootstrap Icons
- **Notifications**: react-hot-toast
- **Date Handling**: moment.js

#### 5.2.2 Project Structure

```
webapp/frontend/
├── src/
│   ├── api/                    # API client
│   │   └── api.js              # Axios instance with interceptors
│   ├── components/             # Reusable components
│   │   ├── Dashboard/          # Dashboard components
│   │   │   └── StatCard.jsx
│   │   ├── Footer/             # Footer component
│   │   │   └── Index.jsx
│   │   ├── Header/             # Header components
│   │   │   ├── Index.jsx
│   │   │   ├── ProfileDropdown.jsx
│   │   │   └── ThemeToggle.jsx
│   │   ├── Inputs/             # Form input components
│   │   │   └── TextInput.jsx
│   │   ├── Layout/             # Layout components
│   │   │   ├── AdminLayout.jsx
│   │   │   └── AuthLayout.jsx
│   │   ├── Sidebar/            # Sidebar navigation
│   │   │   └── Index.jsx
│   │   ├── ProtectedRoute.jsx # Route protection
│   │   └── LocalIcon.jsx       # Icon wrapper
│   ├── contexts/               # React contexts
│   │   ├── AuthContext.jsx     # Authentication context
│   │   └── ThemeContext.jsx    # Theme context (dark/light)
│   ├── hooks/                  # Custom hooks
│   │   └── usePermission.js   # Permission checking hook
│   ├── pages/                  # Page components
│   │   ├── Dashboard.jsx       # Main dashboard
│   │   ├── Login.jsx           # Login page
│   │   ├── Register.jsx        # Registration page
│   │   ├── Status.jsx          # System status
│   │   ├── Tags.jsx            # Tag management
│   │   ├── Settings.jsx        # System settings
│   │   ├── Users/              # User management
│   │   │   ├── Index.jsx       # User list
│   │   │   ├── Create.jsx      # Create user
│   │   │   └── Edit.jsx        # Edit user
│   │   └── Roles/              # Role management
│   │       ├── Index.jsx       # Role list
│   │       ├── Create.jsx      # Create role
│   │       └── Edit.jsx        # Edit role
│   ├── styles/                 # CSS files
│   │   ├── auth.css            # Auth page styles
│   │   ├── bootstrap.min.css   # Bootstrap CSS
│   │   ├── iDashboard.css      # Dashboard styles
│   │   ├── theme.css           # Theme styles
│   │   └── theme-override.css  # Theme overrides
│   ├── App.jsx                 # Main app component
│   ├── App.css                 # App styles
│   ├── main.jsx                # Entry point
│   └── index.css               # Global styles
├── certs/                      # SSL certificates
├── package.json                # Dependencies
├── vite.config.js              # Vite configuration
└── index.html                  # HTML template
```

#### 5.2.3 Key Pages & Components

**5.2.3.1 Authentication Pages**

- **Login** (`pages/Login.jsx`)
  - Email/password authentication
  - Remember me option
  - Form validation
  - Error handling
  - Redirect to dashboard on success

- **Register** (`pages/Register.jsx`)
  - User registration form
  - Password confirmation
  - Form validation
  - Auto-login after registration

**5.2.3.2 Main Pages**

- **Dashboard** (`pages/Dashboard.jsx`)
  - System overview
  - Statistics cards
  - Quick actions
  - Recent activity

- **Status** (`pages/Status.jsx`)
  - System status monitoring
  - Service health checks
  - Real-time status updates
  - Connection status indicators

- **Tags** (`pages/Tags.jsx`)
  - SCADA tag list
  - Tag CRUD operations
  - Tag filtering and search
  - Tag configuration

- **Users** (`pages/Users/`)
  - **Index.jsx**: User list with pagination
  - **Create.jsx**: Create new user form
  - **Edit.jsx**: Edit user form
  - Bulk operations (delete)
  - User role assignment

- **Roles** (`pages/Roles/`)
  - **Index.jsx**: Role list
  - **Create.jsx**: Create role with permissions
  - **Edit.jsx**: Edit role and permissions
  - Permission management

- **Settings** (`pages/Settings.jsx`)
  - Database connection settings
  - Connection testing
  - ODBC driver selection
  - System configuration

**5.2.3.3 Layout Components**

- **AdminLayout** (`components/Layout/AdminLayout.jsx`)
  - Main application layout
  - Includes Header, Sidebar, Footer
  - Content area for pages
  - Responsive design

- **AuthLayout** (`components/Layout/AuthLayout.jsx`)
  - Authentication page layout
  - Centered card design
  - Logo and branding

**5.2.3.4 Navigation**

- **Sidebar** (`components/Sidebar/Index.jsx`)
  - Main navigation menu
  - Collapsible menu items
  - Active route highlighting
  - Icon-based navigation
  - Menu items:
    - Dashboard
    - Status
    - Tags
    - Users (with submenu)
    - Settings (with submenu)

- **Header** (`components/Header/Index.jsx`)
  - Top navigation bar
  - User profile dropdown
  - Theme toggle
  - Notifications (if implemented)
  - Logout functionality

#### 5.2.4 Context Providers

**5.2.4.1 AuthContext** (`contexts/AuthContext.jsx`)

**Purpose**: Manage authentication state and user session

**Key Features**:
- User authentication state
- Login/logout functions
- Token management
- User permissions
- Auto token refresh (if implemented)

**API**:
```jsx
const {
  user,              // Current user object
  isAuthenticated,   // Boolean: is user logged in
  loading,           // Boolean: auth check in progress
  login,             // Function: login(email, password, remember)
  logout,            // Function: logout()
  register           // Function: register(userData)
} = useAuth()
```

**5.2.4.2 ThemeContext** (`contexts/ThemeContext.jsx`)

**Purpose**: Manage application theme (dark/light mode)

**Key Features**:
- Theme state management
- Theme persistence (localStorage)
- Theme toggle functionality

**API**:
```jsx
const {
  theme,        // 'light' or 'dark'
  toggleTheme   // Function: toggle theme
} = useTheme()
```

#### 5.2.5 API Client (`src/api/api.js`)

**Base URL**: `https://api.scada-linker.app:5000` (configurable via `VITE_API_URL`)

**Key Features**:
- Axios instance with base configuration
- Automatic JWT token injection via request interceptor
- Automatic logout on 401 errors via response interceptor
- Organized API endpoints by resource
- Error handling

**API Endpoints Organized**:

```javascript
// Tags API
tagsAPI.getAll()
tagsAPI.getById(id)
tagsAPI.create(data)
tagsAPI.update(id, data)
tagsAPI.delete(id)

// Settings API
settingsAPI.get()
settingsAPI.save(data)
settingsAPI.test(data)
settingsAPI.getDrivers()

// Auth API
authAPI.login(data)
authAPI.register(data)
authAPI.logout()
authAPI.me()

// Users API
usersAPI.getAll(params)
usersAPI.getById(id)
usersAPI.create(data)
usersAPI.update(id, data)
usersAPI.delete(id)
usersAPI.bulkDelete(ids)

// Roles API
rolesAPI.getAll(params)
rolesAPI.getById(id)
rolesAPI.create(data)
rolesAPI.update(id, data)
rolesAPI.delete(id)
rolesAPI.bulkDelete(ids)

// Permissions API
permissionsAPI.getAll()
permissionsAPI.getByRole(roleId)

// Status API
statusAPI.get()
```

**Request Interceptor**:
- Automatically adds `Authorization: Bearer <token>` header
- Token retrieved from `localStorage`

**Response Interceptor**:
- Handles 401 (Unauthorized) errors
- Removes token from localStorage
- Redirects to login page

#### 5.2.6 Routing Structure

**Route Configuration** (`App.jsx`):

```jsx
// Public Routes
/login          → Login page
/register       → Register page

// Protected Routes (require authentication)
/               → Dashboard
/status         → Status page
/tags           → Tags page
/users          → Users list
/users/create   → Create user
/users/:id/edit → Edit user
/roles          → Roles list
/roles/create   → Create role
/roles/:id/edit → Edit role
/settings       → Settings page
```

**Route Protection**:
- `ProtectedRoute` component wraps protected routes
- Checks authentication via `AuthContext`
- Redirects to `/login` if not authenticated
- Shows loading spinner during auth check

#### 5.2.7 Styling Approach

**CSS Frameworks**:
- **Bootstrap 5**: Main UI framework
- **Tailwind CSS**: Utility-first CSS
- **Custom CSS**: Component-specific styles

**Style Files**:
- `styles/bootstrap.min.css` - Bootstrap framework
- `styles/iDashboard.css` - Dashboard-specific styles
- `styles/auth.css` - Authentication page styles
- `styles/theme.css` - Theme styles
- `styles/theme-override.css` - Theme overrides

**Theme Support**:
- Dark/Light mode toggle
- Theme persisted in localStorage
- CSS variables for theme colors
- Smooth theme transitions

#### 5.2.8 Form Handling

**Pattern Used**:
- Controlled components with `useState`
- Form validation on submit
- Error display inline
- Loading states during submission
- Success/error notifications via `react-hot-toast`

**Example Pattern**:
```jsx
const [formData, setFormData] = useState({
  email: '',
  password: ''
})
const [errors, setErrors] = useState({})
const [loading, setLoading] = useState(false)

const handleSubmit = async (e) => {
  e.preventDefault()
  setErrors({})
  setLoading(true)
  
  try {
    const result = await api.post('/endpoint', formData)
    toast.success('Success!')
  } catch (error) {
    setErrors(error.response?.data?.errors || {})
    toast.error('Error occurred')
  } finally {
    setLoading(false)
  }
}
```

#### 5.2.9 Error Handling

**Error Display Methods**:
1. **Toast Notifications** (`react-hot-toast`):
   - Success: `toast.success(message)`
   - Error: `toast.error(message)`
   - Info: `toast.info(message)`

2. **Inline Form Errors**:
   - Displayed below form fields
   - Server-side validation errors
   - Client-side validation errors

3. **API Error Handling**:
   - 401: Auto logout and redirect
   - 400: Display validation errors
   - 500: Display generic error message
   - Network errors: Display connection error

#### 5.2.10 State Management

**Local State** (`useState`):
- Form data
- UI state (modals, dropdowns)
- Loading states
- Error states

**Context State** (`useContext`):
- Authentication state (`AuthContext`)
- Theme state (`ThemeContext`)
- User permissions

**No Global State Library**:
- React Context API is sufficient
- No Redux or Zustand needed
- Simple state management approach

#### 5.2.11 Custom Hooks

**usePermission** (`hooks/usePermission.js`):
- Check user permissions
- Role-based access control
- Hide/show UI elements based on permissions

**Usage**:
```jsx
const hasPermission = usePermission('users.create')
{hasPermission && <button>Create User</button>}
```

#### 5.2.12 Component Patterns

**5.2.12.1 Stateless Components**:
- Most components are functional and stateless
- Props passed down from parent
- Callbacks for user actions

**5.2.12.2 Reusable Components**:
- `TextInput` - Form input with label and error display
- `StatCard` - Dashboard statistics card
- `ProtectedRoute` - Route protection wrapper
- `LocalIcon` - Icon wrapper component

**5.2.12.3 Layout Pattern**:
- Pages wrapped in `AdminLayout` or `AuthLayout`
- Consistent header, sidebar, footer
- Content area for page-specific content

#### 5.2.13 Authentication Flow

1. **Login Process**:
   - User enters credentials on Login page
   - Frontend calls `authAPI.login()`
   - API returns JWT token and user data
   - Token stored in `localStorage`
   - User data stored in `AuthContext`
   - Redirect to dashboard

2. **Protected Routes**:
   - `ProtectedRoute` checks `isAuthenticated`
   - If not authenticated, redirect to `/login`
   - If authenticated, render protected content

3. **API Requests**:
   - Request interceptor adds token to headers
   - Response interceptor handles 401 errors
   - Auto logout on token expiration

4. **Logout Process**:
   - Call `logout()` from `AuthContext`
   - Remove token from `localStorage`
   - Clear user state
   - Redirect to login page

#### 5.2.14 Development & Build

**Development**:
```bash
cd webapp/frontend
npm install
npm run dev
# Runs on https://scada-linker.app:8081
```

**Build**:
```bash
npm run build
# Outputs to dist/ directory
```

**Preview**:
```bash
npm run preview
# Preview production build
```

**Environment Variables**:
- `VITE_API_URL` - API base URL (default: `https://api.scada-linker.app:5000`)

#### 5.2.15 Vite Configuration

**Key Features** (`vite.config.js`):
- HTTPS enabled with mkcert certificates
- Proxy configuration for API requests
- Host configuration for network access
- HMR (Hot Module Replacement) enabled
- WebSocket support for HMR

**Proxy Configuration**:
- Proxies `/auth`, `/users`, `/roles`, `/tags`, `/settings`, `/status` to API
- Handles CORS automatically
- WebSocket support for real-time updates

#### 5.2.16 Future Pages (Placeholders)

These pages are planned but not yet implemented:

- **Network** (`pages/Network.jsx`) - Dual LAN configuration (LAN1: OT, LAN2: IT)
- **Notifications** (`pages/Notifications.jsx`) - Notification rules management
- **Diagnostics** (`pages/Diagnostics.jsx`) - System diagnostics and health checks
- **Config** (`pages/Config.jsx`) - Configuration export/import

### 5.3 Data Collector (`data_collector/`)

**Purpose**: Read data from SCADA systems and send to database

**Current Implementation**:
- `dss_ci_read.py` - Legacy DSS/CI reader
- `dss_ci_read_1min.py` - 1-minute interval reader

**To Be Implemented**:
- `scada_reader.py` - Main SCADA reader interface
- `dss_reader.py` - DSS-specific implementation
- `opc_reader.py` - OPC implementation
- `modbus_reader.py` - Modbus TCP implementation
- `buffer_writer.py` - Write to store-and-forward buffer

### 5.4 Windows Service for SCADA Server (`data_collector_windows/`)

**Purpose**: Windows Service (.exe) that runs on SCADA Server to collect data and send to SCADA LINKER Appliance via network

#### 5.4.1 Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│              SCADA Server (Windows)                         │
│                                                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │     SCADA LINKER Windows Service (.exe)            │    │
│  │                                                      │    │
│  │  ┌──────────────┐  ┌──────────────┐               │    │
│  │  │   Protocol   │  │   Protocol   │               │    │
│  │  │   Handler    │  │   Handler    │               │    │
│  │  │  (OPC/DSS/   │  │  (Modbus)    │               │    │
│  │  │   Modbus)    │  │              │               │    │
│  │  └──────┬───────┘  └──────┬───────┘               │    │
│  │         │                  │                        │    │
│  │         └────────┬─────────┘                        │    │
│  │                  │                                   │    │
│  │         ┌────────▼─────────┐                        │    │
│  │         │  Data Collector  │                        │    │
│  │         │     Engine       │                        │    │
│  │         └────────┬─────────┘                        │    │
│  │                  │                                   │    │
│  │         ┌────────▼─────────┐                        │    │
│  │         │  Local Buffer    │                        │    │
│  │         │  (Store-and-     │                        │    │
│  │         │   Forward)       │                        │    │
│  │         └────────┬─────────┘                        │    │
│  │                  │                                   │    │
│  │         ┌────────▼─────────┐                        │    │
│  │         │  Network Client  │                        │    │
│  │         │  (HTTPS/REST)    │                        │    │
│  │         └────────┬─────────┘                        │    │
│  └──────────────────┼──────────────────────────────────┘    │
│                      │                                        │
└──────────────────────┼────────────────────────────────────────┘
                       │ HTTPS/REST API
                       │ (OT Network)
                       │
┌──────────────────────▼────────────────────────────────────────┐
│         SCADA LINKER Appliance (Linux/Docker)                │
│                                                               │
│  ┌────────────────────────────────────────────────────┐      │
│  │         REST API (Flask)                           │      │
│  │         Port: 5000 (HTTPS)                         │      │
│  └────────────────────────────────────────────────────┘      │
└───────────────────────────────────────────────────────────────┘
```

#### 5.4.2 Key Features

1. **Windows Service Architecture**
   - Runs as Windows Service (background process)
   - Auto-start on system boot
   - Service management (start/stop/restart)
   - Windows Event Log integration
   - Service recovery options

2. **Multi-Protocol Support**
   - **OPC DA/UA**: Connect to OPC servers
   - **DSS/CI**: Connect to Distributed Control Systems
   - **Modbus TCP**: Connect to Modbus devices
   - **Extensible**: Easy to add new protocols

3. **Network Communication**
   - HTTPS/REST API communication with SCADA LINKER Appliance
   - Configurable SCADA LINKER server address
   - Automatic retry on network failures
   - Connection health monitoring
   - Certificate validation (optional)

4. **Local Buffering**
   - Store-and-Forward mechanism
   - Local SQLite database for buffering
   - Automatic retry when network is restored
   - Configurable buffer size and retention

5. **Configuration Management**
   - JSON-based configuration file
   - Runtime configuration updates
   - Tag configuration synchronization
   - Protocol-specific settings

#### 5.4.3 Component Specifications

**5.4.3.1 Windows Service (`service/scada_linker_service.py`)**

**Purpose**: Main Windows Service implementation

**Key Features**:
- Service lifecycle management (start/stop/pause/resume)
- Main data collection loop
- Error handling and recovery
- Windows Event Log integration
- Service status reporting

**Implementation Pattern**:
```python
import win32serviceutil
import win32service
import servicemanager

class SCADALinkerService(win32serviceutil.ServiceFramework):
    _svc_name_ = "SCADALinkerService"
    _svc_display_name_ = "SCADA LINKER Data Collector"
    _svc_description_ = "Collects data from SCADA systems and sends to SCADA LINKER Appliance"
    
    def __init__(self, args):
        win32serviceutil.ServiceFramework.__init__(self, args)
        self.is_running = False
        self.collector = None
        
    def SvcStop(self):
        self.ReportServiceStatus(win32service.SERVICE_STOP_PENDING)
        self.is_running = False
        
    def SvcDoRun(self):
        servicemanager.LogMsg(
            servicemanager.EVENTLOG_INFORMATION_TYPE,
            servicemanager.PYS_SERVICE_STARTED,
            (self._svc_name_, '')
        )
        self.is_running = True
        self.main()
        
    def main(self):
        # Initialize data collector
        # Start collection loop
        pass
```

**5.4.3.2 Protocol Implementations (`protocols/`)**

**OPC Client (`opc_client.py`)**:
- Support OPC DA (Classic) and OPC UA
- Tag subscription and reading
- Connection management
- Error handling

**DSS Client (`dss_client.py`)**:
- DSS/CI protocol implementation
- Tag reading from DSS systems
- Connection retry logic

**Modbus TCP Client (`modbus_client.py`)**:
- Modbus TCP/IP protocol
- Read holding registers, input registers
- Read coils, discrete inputs
- Multiple device support

**Protocol Factory (`protocol_factory.py`)**:
- Factory pattern for protocol selection
- Unified interface for all protocols
- Easy protocol switching

**5.4.3.3 Network Communication (`network/api_client.py`)**

**Purpose**: Communicate with SCADA LINKER Appliance via REST API

**Key Features**:
- HTTPS communication
- JWT authentication (optional)
- Automatic retry on failures
- Connection health checks
- Data compression (optional)

**API Endpoints Used**:
- `POST /api/insert-data` - Send collected data
- `GET /api/tags` - Get tag configuration
- `GET /api/status` - Check appliance status
- `POST /api/heartbeat` - Service heartbeat

**5.4.3.4 Configuration (`config/config_manager.py`)**

**Configuration File Structure** (`config.json`):
```json
{
  "scada_linker": {
    "server_url": "https://scada-linker-appliance.local:5000",
    "api_endpoint": "/api/insert-data",
    "auth_token": "optional_jwt_token",
    "verify_ssl": true,
    "timeout": 30,
    "retry_attempts": 3,
    "retry_delay": 5
  },
  "protocol": {
    "type": "OPC",  // OPC, DSS, Modbus
    "opc": {
      "server_url": "opc.tcp://localhost:4840",
      "security_mode": "SignAndEncrypt",
      "username": "",
      "password": ""
    },
    "dss": {
      "host": "localhost",
      "port": 8080,
      "connection_string": ""
    },
    "modbus": {
      "host": "192.168.1.100",
      "port": 502,
      "unit_id": 1,
      "timeout": 5
    }
  },
  "collection": {
    "interval_seconds": 60,
    "batch_size": 100,
    "tags": [
      {
        "id": 1,
        "name": "Temperature",
        "address": "ns=2;s=Temperature",
        "data_type": "float"
      }
    ]
  },
  "buffer": {
    "enabled": true,
    "database_path": "C:\\ProgramData\\SCADALinker\\buffer.db",
    "max_size_mb": 100,
    "retention_days": 7
  },
  "logging": {
    "level": "INFO",
    "file_path": "C:\\ProgramData\\SCADALinker\\logs\\",
    "max_file_size_mb": 10,
    "backup_count": 5,
    "event_log": true
  }
}
```

**5.4.3.5 Local Buffer (`buffer/`)**

**Purpose**: Store data locally when network is unavailable

**Features**:
- SQLite database for local storage
- Automatic retry when network restored
- Configurable buffer size
- Data retention policies
- Buffer status monitoring

**Database Schema**:
```sql
CREATE TABLE buffered_data (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    timestamp DATETIME NOT NULL,
    tag_data TEXT NOT NULL,  -- JSON format
    sent INTEGER DEFAULT 0,
    retry_count INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_sent ON buffered_data(sent);
CREATE INDEX idx_timestamp ON buffered_data(timestamp);
```

#### 5.4.4 Installation & Deployment

**5.4.4.1 Prerequisites**

- Windows Server 2016+ or Windows 10+
- Python 3.12+ (embedded or full installation)
- Administrator privileges for installation
- Network access to SCADA LINKER Appliance
- SCADA system access (OPC/DSS/Modbus)

**5.4.4.2 Installation Process**

1. **Run Installer**:
   - Execute `SCADALinkerServiceSetup.exe`
   - Follow installation wizard
   - Configure service settings
   - Install Windows Service

2. **Configuration**:
   - Edit `config.json` with SCADA LINKER server address
   - Configure protocol settings (OPC/DSS/Modbus)
   - Configure tag list
   - Set collection interval

3. **Service Management**:
   ```cmd
   # Install service
   python service_installer.py install
   
   # Start service
   net start SCADALinkerService
   
   # Stop service
   net stop SCADALinkerService
   
   # Uninstall service
   python service_installer.py remove
   ```

**5.4.4.3 Build Process**

**Requirements**:
- PyInstaller for creating .exe
- Inno Setup for installer creation
- pywin32 for Windows Service support

**Build Script** (`build/build_service.bat`):
```batch
@echo off
echo Building SCADA LINKER Windows Service...

REM Create virtual environment
python -m venv venv
call venv\Scripts\activate.bat

REM Install dependencies
pip install -r requirements.txt
pip install pyinstaller pywin32

REM Build executable
pyinstaller --onefile --windowed --name SCADALinkerService ^
    --add-data "config;config" ^
    --add-data "protocols;protocols" ^
    --add-data "network;network" ^
    service/scada_linker_service.py

REM Create installer
"C:\Program Files (x86)\Inno Setup 6\ISCC.exe" create_installer.iss

echo Build complete!
```

#### 5.4.5 Network Architecture

**5.4.5.1 Network Topology**

```
┌─────────────────────┐         ┌──────────────────────┐
│   SCADA Server      │         │  SCADA LINKER        │
│   (OT Network)      │         │  Appliance           │
│                     │         │  (OT Network)        │
│  ┌──────────────┐   │         │                      │
│  │   SCADA      │   │         │  ┌────────────────┐ │
│  │   System     │   │         │  │   REST API     │ │
│  │   (OPC/      │   │         │  │   Port: 5000   │ │
│  │   DSS/       │   │         │  └────────────────┘ │
│  │   Modbus)   │   │         │                      │
│  └──────┬───────┘   │         │                      │
│         │            │         │                      │
│  ┌──────▼────────┐   │         │                      │
│  │  Windows      │   │ HTTPS   │                      │
│  │  Service      │◄──┼─────────┼──►                   │
│  │  (.exe)       │   │ REST    │                      │
│  └───────────────┘   │         │                      │
└─────────────────────┘         └──────────────────────┘
```

**5.4.5.2 Network Requirements**

- **OT Network Access**: Windows Service must be on same network as SCADA systems
- **HTTPS Communication**: Secure communication with SCADA LINKER Appliance
- **Firewall Rules**: Allow outbound HTTPS (port 443 or custom port)
- **DNS Resolution**: SCADA LINKER Appliance hostname must be resolvable

**5.4.5.3 Security Considerations**

- **Certificate Validation**: Validate SSL certificates (configurable)
- **Authentication**: Optional JWT token authentication
- **Encryption**: All communication over HTTPS
- **Network Isolation**: Service runs on OT network, communicates with appliance on OT network

#### 5.4.6 Data Flow

1. **Collection**:
   - Service reads tags from SCADA system (OPC/DSS/Modbus)
   - Data collected at configured interval
   - Data formatted according to API specification

2. **Buffering** (if network unavailable):
   - Data stored in local SQLite database
   - Timestamp and metadata stored
   - Retry counter incremented

3. **Transmission**:
   - Data sent to SCADA LINKER Appliance via HTTPS POST
   - Response validated
   - Success: Mark as sent in buffer
   - Failure: Keep in buffer, retry later

4. **Retry Logic**:
   - Exponential backoff for retries
   - Maximum retry attempts configured
   - Alert on persistent failures

#### 5.4.7 Monitoring & Diagnostics

**5.4.7.1 Windows Event Log**

- Service start/stop events
- Connection status changes
- Error events
- Data collection statistics

**5.4.7.2 Log Files**

- Application logs in `C:\ProgramData\SCADALinker\logs\`
- Rotating log files
- Configurable log levels

**5.4.7.3 Health Checks**

- Periodic heartbeat to SCADA LINKER Appliance
- Connection status monitoring
- Buffer status reporting
- Tag reading success rate

**5.4.7.4 Performance Metrics**

- Data collection rate
- Network transmission success rate
- Buffer usage
- Average response time

#### 5.4.8 Error Handling

**5.4.8.1 SCADA Connection Errors**

- Automatic retry with exponential backoff
- Log errors to Event Log
- Continue operation if possible
- Alert on persistent failures

**5.4.8.2 Network Errors**

- Store data in local buffer
- Retry transmission when network restored
- Monitor network connectivity
- Alert on extended outages

**5.4.8.3 Service Errors**

- Automatic service recovery
- Windows Service recovery options configured
- Error logging and reporting
- Graceful degradation

#### 5.4.9 Development Guidelines

**5.4.9.1 Adding New Protocol**

1. Create protocol client in `protocols/`
2. Implement protocol interface
3. Register in protocol factory
4. Add configuration options
5. Test with real SCADA system

**5.4.9.2 Testing**

- Unit tests for protocol clients
- Integration tests with mock SCADA systems
- Network failure simulation
- Buffer recovery testing
- Service lifecycle testing

**5.4.9.3 Code Structure**

```python
# Protocol interface
class ProtocolClient:
    def connect(self, config):
        """Connect to SCADA system"""
        pass
    
    def read_tags(self, tag_list):
        """Read tags from SCADA system"""
        pass
    
    def disconnect(self):
        """Disconnect from SCADA system"""
        pass

# Implementation example
class OPCClient(ProtocolClient):
    def connect(self, config):
        # OPC connection logic
        pass
```

---

## 6. API Specifications

### 6.1 Base URL

- **Development**: `https://api.scada-linker.app:5000`
- **Production**: `https://api.scada-linker.app` (via Nginx)

### 6.2 Authentication

All protected endpoints require JWT token in Authorization header:

```
Authorization: Bearer <jwt_token>
```

### 6.3 API Endpoints

#### 6.3.1 Authentication Endpoints

**POST** `/auth/login`
- **Description**: User login
- **Request Body**:
  ```json
  {
    "email": "admin@scada-linker.com",
    "password": "admin123",
    "remember": false
  }
  ```
- **Response**:
  ```json
  {
    "token": "eyJhbGci...",
    "user": {
      "id": 1,
      "name": "Admin User",
      "email": "admin@scada-linker.com",
      "role_name": "admin",
      "permissions": ["dashboard.index", "users.create", ...]
    }
  }
  ```

**POST** `/auth/register`
- **Description**: User registration
- **Request Body**:
  ```json
  {
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "password_confirmation": "password123",
    "about": "User description"
  }
  ```

**GET** `/auth/me`
- **Description**: Get current user info
- **Auth**: Required
- **Response**: User object with permissions

#### 6.3.2 User Management Endpoints

**GET** `/users`
- **Description**: List all users
- **Auth**: Required (admin only)

**GET** `/users/{id}`
- **Description**: Get user by ID
- **Auth**: Required

**POST** `/users`
- **Description**: Create user
- **Auth**: Required (admin only)

**PUT** `/users/{id}`
- **Description**: Update user
- **Auth**: Required

**DELETE** `/users/{id}`
- **Description**: Delete user
- **Auth**: Required (admin only)

#### 6.3.3 Role Management Endpoints

**GET** `/roles`
- **Description**: List all roles
- **Auth**: Required

**GET** `/roles/{id}`
- **Description**: Get role by ID
- **Auth**: Required

**GET** `/permissions`
- **Description**: List all permissions
- **Auth**: Required

#### 6.3.4 Tag Management Endpoints

**GET** `/tags`
- **Description**: List all SCADA tags
- **Auth**: Required

**GET** `/tags/{id}`
- **Description**: Get tag by ID
- **Auth**: Required

**POST** `/tags`
- **Description**: Create tag
- **Auth**: Required

**PUT** `/tags/{id}`
- **Description**: Update tag
- **Auth**: Required

**DELETE** `/tags/{id}`
- **Description**: Delete tag
- **Auth**: Required

#### 6.3.5 Settings Endpoints

**GET** `/settings`
- **Description**: Get database connection settings
- **Auth**: Required

**POST** `/settings`
- **Description**: Save database connection settings
- **Auth**: Required (admin only)
- **Request Body**:
  ```json
  {
    "server_address": "localhost",
    "port": "1433",
    "database_name": "SCADA_Linker",
    "username": "sa",
    "password": "password",
    "sql_version": "SQL Server 2025",
    "custom_driver": "ODBC Driver 18 for SQL Server"
  }
  ```

**POST** `/settings/test`
- **Description**: Test database connection
- **Auth**: Required (admin only)

#### 6.3.6 Status Endpoints

**GET** `/status`
- **Description**: Get system status
- **Auth**: Required
- **Response**:
  ```json
  {
    "api_status": "running",
    "data_collector_status": "running",
    "database_status": "connected",
    "network_status": "ok"
  }
  ```

#### 6.3.7 Data Collection Endpoints (for Windows Service)

**POST** `/api/insert-data`
- **Description**: Receive SCADA data from Windows Service
- **Auth**: Optional (can use API key or JWT token)
- **Request Body**:
  ```json
  {
    "source": "windows_service",
    "source_id": "scada-server-01",
    "timestamp": "2026-01-15T10:30:00Z",
    "tags": [
      {
        "tag_id": 1,
        "tag_name": "Temperature",
        "value": 25.5,
        "quality": "good",
        "timestamp": "2026-01-15T10:30:00Z"
      },
      {
        "tag_id": 2,
        "tag_name": "Pressure",
        "value": 1013.25,
        "quality": "good",
        "timestamp": "2026-01-15T10:30:00Z"
      }
    ],
    "metadata": {
      "protocol": "OPC",
      "collection_interval": 60,
      "buffer_size": 0
    }
  }
  ```
- **Response**:
  ```json
  {
    "success": true,
    "message": "Data inserted successfully",
    "records_inserted": 2,
    "timestamp": "2026-01-15T10:30:00Z"
  }
  ```
- **Error Response**:
  ```json
  {
    "success": false,
    "message": "Validation error",
    "errors": {
      "tags": ["Tags array cannot be empty"]
    }
  }
  ```

**POST** `/api/heartbeat`
- **Description**: Windows Service heartbeat
- **Auth**: Optional
- **Request Body**:
  ```json
  {
    "source_id": "scada-server-01",
    "status": "running",
    "version": "1.0.0",
    "uptime_seconds": 3600,
    "last_collection": "2026-01-15T10:30:00Z",
    "buffer_size": 0,
    "tags_count": 50
  }
  ```
- **Response**:
  ```json
  {
    "success": true,
    "message": "Heartbeat received",
    "server_time": "2026-01-15T10:30:05Z",
    "config_update_available": false
  }
  ```

**GET** `/api/tags`
- **Description**: Get tag configuration for Windows Service
- **Auth**: Optional (can use API key)
- **Query Parameters**:
  - `source_id` (optional): Filter by source ID
  - `active_only` (optional): Return only active tags (default: true)
- **Response**:
  ```json
  {
    "tags": [
      {
        "id": 1,
        "name": "Temperature",
        "address": "ns=2;s=Temperature",
        "data_type": "float",
        "unit": "°C",
        "is_active": true,
        "collection_interval": 60
      }
    ],
    "total": 50
  }
  ```

**GET** `/api/windows-services`
- **Description**: List registered Windows Services
- **Auth**: Required (admin only)
- **Response**:
  ```json
  {
    "services": [
      {
        "source_id": "scada-server-01",
        "hostname": "SCADA-SERVER-01",
        "ip_address": "192.168.1.100",
        "version": "1.0.0",
        "protocol": "OPC",
        "last_heartbeat": "2026-01-15T10:30:00Z",
        "status": "online",
        "tags_count": 50,
        "buffer_size": 0
      }
    ],
    "total": 1
  }
  ```

### 6.4 Error Responses

All errors follow this format:

```json
{
  "message": "Error description",
  "errors": {
    "field_name": ["Error message"]
  }
}
```

**HTTP Status Codes**:
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error

---

## 7. Database Schema

### 7.1 SQLite Configuration Database (`config/scada_linker_v1.db`)

#### 7.1.1 Users Table

```sql
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    about TEXT,
    role_name TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### 7.1.2 Roles Table

```sql
CREATE TABLE roles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### 7.1.3 Permissions Table

```sql
CREATE TABLE permissions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### 7.1.4 Role Permissions Table

```sql
CREATE TABLE role_permissions (
    role_id INTEGER NOT NULL,
    permission_id INTEGER NOT NULL,
    PRIMARY KEY (role_id, permission_id),
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
    FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE
);
```

#### 7.1.5 Tags Table

```sql
CREATE TABLE tags (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE NOT NULL,
    address TEXT NOT NULL,
    data_type TEXT NOT NULL,
    unit TEXT,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### 7.1.6 Connections Table

```sql
CREATE TABLE connections (
    id INTEGER PRIMARY KEY,
    server_address TEXT,
    port TEXT,
    database_name TEXT,
    username TEXT,
    password TEXT,
    sql_version TEXT,
    timestamp TEXT
);
```

### 7.2 MS SQL Server Production Database (`SCADA_Linker`)

#### 7.2.1 ScadaData Table

```sql
CREATE TABLE [dbo].[ScadaData](
    [Id] [bigint] IDENTITY(1,1) NOT NULL,
    [CiDatetime] [datetime] NULL,
    [TagItem1] [decimal](18, 2) NULL,
    [TagItem2] [decimal](18, 2) NULL,
    -- ... TagItem3 through TagItem50
    PRIMARY KEY ([Id])
);
```

**Note**: See `config/sql_scripts/sqlserver/ms_create_script.sql` for full schema.

---

## 8. Coding Standards & Conventions

### 8.1 Python (Backend)

#### 8.1.1 Code Style

- Follow PEP 8
- Use type hints where possible
- Maximum line length: 100 characters
- Use 4 spaces for indentation

#### 8.1.2 Naming Conventions

- **Functions**: `snake_case`
- **Classes**: `PascalCase`
- **Constants**: `UPPER_SNAKE_CASE`
- **Private functions**: `_leading_underscore`

#### 8.1.3 File Structure

```python
# Imports (standard library, third-party, local)
import os
import sqlite3
from datetime import datetime

from flask import Flask, request, jsonify
from flask_restx import Api, Resource

from auth import require_auth
from user_manager import get_user_by_id

# Constants
DB_PATH = 'config/scada_linker_v1.db'

# Functions
def get_db_path():
    """Get database path."""
    return DB_PATH

# Main code
if __name__ == '__main__':
    app.run()
```

#### 8.1.4 Error Handling

```python
try:
    result = some_operation()
except SpecificException as e:
    logging.error(f"Error in operation: {e}")
    return jsonify({"message": "Operation failed"}), 500
except Exception as e:
    logging.error(f"Unexpected error: {e}")
    return jsonify({"message": "Internal server error"}), 500
```

#### 8.1.5 Database Access Pattern

```python
def get_user_by_id(user_id):
    """Get user by ID."""
    db_path = get_db_path()
    conn = sqlite3.connect(db_path)
    try:
        cursor = conn.cursor()
        cursor.execute('SELECT * FROM users WHERE id = ?', (user_id,))
        user = cursor.fetchone()
        return dict(user) if user else None
    finally:
        conn.close()
```

### 8.2 JavaScript/React (Frontend)

#### 8.2.1 Code Style

- Use ES6+ features
- Use functional components and hooks
- Use arrow functions for callbacks
- Use const/let (never var)

#### 8.2.2 Component Structure

```jsx
import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import api from '../api/api'

export default function ComponentName() {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    try {
      const response = await api.get('/endpoint')
      setData(response.data)
    } catch (error) {
      console.error('Error:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      {/* Component JSX */}
    </div>
  )
}
```

#### 8.2.3 Naming Conventions

- **Components**: `PascalCase` (e.g., `UserList.jsx`)
- **Functions**: `camelCase` (e.g., `fetchData`)
- **Constants**: `UPPER_SNAKE_CASE` (e.g., `API_BASE_URL`)
- **Files**: Match component name

### 8.3 File Organization

- One component per file
- Group related files in folders
- Use index files for exports when appropriate
- Keep components small and focused

---

## 9. Deployment & Configuration

### 9.1 Development Setup

#### 9.1.1 Prerequisites

- Python 3.12+
- Node.js 18+
- Docker Desktop (optional)
- mkcert (for SSL certificates)

#### 9.1.2 Local Development

**Backend**:
```bash
cd api
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

**Frontend**:
```bash
cd webapp/frontend
npm install
npm run dev
```

**Using Docker**:
```bash
# Start all services
docker-compose up -d

# With SQL Server
docker-compose -f docker-compose.yml -f sqlserver/docker-compose.yml up -d
```

### 9.2 SSL Certificates

**Development** (using mkcert):
```bash
cd webapp/frontend/certs
mkcert -cert-file scada-linker.app.pem -key-file scada-linker.app-key.pem \
  scada-linker.app api.scada-linker.app localhost 127.0.0.1
cp *.pem ../../api/certs/
```

**Production**: Use Let's Encrypt or commercial certificates

### 9.3 Environment Variables

**API Service**:
- `FLASK_ENV` - Environment (development/production)
- `SQL_SERVER_HOST` - SQL Server hostname
- `SQL_SERVER_PORT` - SQL Server port
- `SQL_SERVER_USER` - SQL Server username
- `SQL_SERVER_PASSWORD` - SQL Server password
- `SQL_SERVER_DATABASE` - Database name

**Frontend**:
- `VITE_API_URL` - API base URL
- `NODE_ENV` - Environment

### 9.4 Docker Configuration

**Main Services** (`docker-compose.yml`):
- `api` - Flask API service (port 5000)
- `frontend` - React frontend (port 8081)
- `nginx` - Reverse proxy (ports 80, 443)

**SQL Server** (`sqlserver/docker-compose.yml`):
- `sqlserver` - SQL Server Express 2025 (port 1433)

### 9.5 Network Configuration

**Hosts File** (required for development):
```
127.0.0.1    scada-linker.app api.scada-linker.app
```

**Docker Network**: `scada-linker-network` (bridge)

---

## 10. Development Workflow

### 10.1 Git Workflow

- Use feature branches
- Commit messages should be descriptive
- Create pull requests for review
- Keep commits atomic

### 10.2 Adding New Features

1. **Create feature branch**: `git checkout -b feature/new-feature`
2. **Implement feature**:
   - Backend: Add API endpoints in `api/`
   - Frontend: Add pages/components in `webapp/frontend/src/`
3. **Test locally**
4. **Update documentation**
5. **Commit and push**
6. **Create pull request**

### 10.3 Adding New API Endpoints

1. **Define route** in `api/app.py`
2. **Create resource class** (if using Flask-RESTX)
3. **Add authentication** (if required): `@require_auth`
4. **Add to Swagger documentation**
5. **Test with Swagger UI** or Postman
6. **Update frontend API client** if needed

### 10.4 Adding New Frontend Pages

1. **Create component** in `webapp/frontend/src/pages/`
2. **Add route** in `webapp/frontend/src/App.jsx`
3. **Add navigation link** (if needed)
4. **Implement API calls** using `api` client
5. **Add authentication check** (if required)

---

## 11. Common Patterns & Best Practices

### 11.1 Authentication Pattern

**Backend**:
```python
from auth import require_auth

@api.route('/protected')
class ProtectedResource(Resource):
    @require_auth
    def get(self):
        user_id = g.user_id
        # Use user_id
        return {"message": "Success"}
```

**Frontend**:
```jsx
import { useAuth } from '../contexts/AuthContext'

function ProtectedComponent() {
  const { isAuthenticated, user } = useAuth()
  
  if (!isAuthenticated) {
    return <Navigate to="/login" />
  }
  
  return <div>Protected content</div>
}
```

### 11.2 Database Access Pattern

```python
def get_data():
    db_path = get_db_path()
    conn = sqlite3.connect(db_path)
    try:
        cursor = conn.cursor()
        cursor.execute('SELECT * FROM table')
        return cursor.fetchall()
    finally:
        conn.close()
```

### 11.3 Error Handling Pattern

**Backend**:
```python
try:
    result = operation()
    return jsonify(result), 200
except ValueError as e:
    return jsonify({"message": str(e)}), 400
except Exception as e:
    logging.error(f"Error: {e}")
    return jsonify({"message": "Internal server error"}), 500
```

**Frontend**:
```jsx
try {
  const response = await api.get('/endpoint')
  setData(response.data)
} catch (error) {
  if (error.response?.status === 401) {
    // Handle unauthorized
    logout()
  } else {
    toast.error(error.response?.data?.message || 'Error occurred')
  }
}
```

### 11.4 API Client Pattern

```jsx
// api/api.js
import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'https://api.scada-linker.app:5000',
})

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export default api
```

---

## 12. Testing Guidelines

### 12.1 Backend Testing

**Unit Tests**:
- Test individual functions
- Mock database connections
- Test error cases

**Integration Tests**:
- Test API endpoints
- Test database operations
- Test authentication flow

### 12.2 Frontend Testing

**Component Tests**:
- Test component rendering
- Test user interactions
- Test API calls (mocked)

**E2E Tests**:
- Test complete user flows
- Test authentication
- Test CRUD operations

### 12.3 Manual Testing Checklist

- [ ] User authentication (login/logout)
- [ ] User management (CRUD)
- [ ] Role management
- [ ] Tag management
- [ ] Database connection settings
- [ ] System status monitoring
- [ ] Error handling
- [ ] SSL/HTTPS functionality

---

## 📝 Additional Notes for Cursor AI

### Important File Locations

- **Main API**: `api/app.py`
- **Authentication**: `api/auth.py`
- **Database Path**: Use `get_db_path()` from `auth.py` or `connection_manager.py`
- **Frontend Entry**: `webapp/frontend/src/App.jsx`
- **API Client**: `webapp/frontend/src/api/api.js`
- **Frontend Pages**: `webapp/frontend/src/pages/`
- **Frontend Components**: `webapp/frontend/src/components/`
- **Frontend Contexts**: `webapp/frontend/src/contexts/`

### Common Tasks

1. **Adding a new API endpoint**:
   - Add route in `api/app.py`
   - Create handler function
   - Add authentication if needed
   - Update Swagger documentation

2. **Adding a new database table**:
   - Create migration script or update schema
   - Update relevant manager module
   - Test CRUD operations

3. **Adding a new frontend page**:
   - Create component in `webapp/frontend/src/pages/`
   - Add route in `App.jsx`
   - Add navigation link
   - Implement API integration

### Key Principles to Remember

1. **Never write to SCADA/PLC** - Read-only access only
2. **Security first** - Always authenticate protected endpoints
3. **Error handling** - Always handle errors gracefully
4. **Logging** - Log important events and errors
5. **Documentation** - Keep code and API documentation updated

### Windows Service Development

When working on Windows Service components:

1. **Protocol Implementation**:
   - Use factory pattern for protocol selection
   - Implement unified interface for all protocols
   - Handle connection errors gracefully
   - Support reconnection logic

2. **Network Communication**:
   - Always use HTTPS for communication
   - Implement retry logic with exponential backoff
   - Handle network failures gracefully
   - Use local buffer when network unavailable

3. **Service Lifecycle**:
   - Proper service start/stop handling
   - Graceful shutdown on service stop
   - Windows Event Log integration
   - Service recovery configuration

4. **Configuration**:
   - Use JSON configuration files
   - Support runtime configuration updates
   - Validate configuration on startup
   - Provide default configurations

5. **Testing**:
   - Test with mock SCADA systems
   - Simulate network failures
   - Test buffer recovery
   - Test service lifecycle

### Windows Service File Locations

- **Service Implementation**: `data_collector_windows/service/scada_linker_service.py`
- **Protocol Clients**: `data_collector_windows/protocols/`
- **Network Client**: `data_collector_windows/network/api_client.py`
- **Configuration**: `data_collector_windows/config/config.json`
- **Build Scripts**: `data_collector_windows/build/`

### Common Windows Service Tasks

1. **Adding a new protocol**:
   - Create protocol client in `protocols/`
   - Implement `ProtocolClient` interface
   - Register in `protocol_factory.py`
   - Add configuration options
   - Test with real SCADA system

2. **Modifying data collection**:
   - Update collection interval in config
   - Modify tag reading logic
   - Update data formatting
   - Test with Windows Service

3. **Debugging Windows Service**:
   - Check Windows Event Log
   - Review log files in `C:\ProgramData\SCADALinker\logs\`
   - Test as console application first
   - Use service debug mode

### Frontend Development Guidelines for Cursor AI

#### Component Development Pattern

**Standard Page Component Structure**:
```jsx
import { useState, useEffect } from 'react'
import AdminLayout from '../components/Layout/AdminLayout'
import { apiResource } from '../api/api'
import toast from 'react-hot-toast'

export default function PageName() {
  // State management
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedItems, setSelectedItems] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [formData, setFormData] = useState({})
  const [errors, setErrors] = useState({})

  // Load data on mount and when dependencies change
  useEffect(() => {
    loadData()
  }, [searchQuery])

  // API call function
  const loadData = async () => {
    try {
      setLoading(true)
      const response = await apiResource.getAll({ search: searchQuery })
      setData(response.data.data || response.data || [])
    } catch (error) {
      console.error('Error loading data:', error)
      toast.error('Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  // Form submission
  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrors({})
    
    try {
      if (editingItem) {
        await apiResource.update(editingItem.id, formData)
        toast.success('Updated successfully')
      } else {
        await apiResource.create(formData)
        toast.success('Created successfully')
      }
      handleCloseModal()
      loadData()
    } catch (error) {
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.detail || 
                          error.message || 
                          'Operation failed'
      toast.error(errorMessage)
      if (error.response?.data?.errors) {
        setErrors(error.response.data.errors)
      }
    }
  }

  // Delete function
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return

    try {
      await apiResource.delete(id)
      toast.success('Deleted successfully')
      loadData()
    } catch (error) {
      toast.error('Failed to delete')
    }
  }

  // Form change handler
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  return (
    <AdminLayout>
      {/* Page content */}
    </AdminLayout>
  )
}
```

#### Form Handling Best Practices

1. **Always use controlled components**:
   ```jsx
   <TextInput
     name="field_name"
     value={formData.field_name}
     onChange={handleChange}
     error={errors.field_name}
   />
   ```

2. **Handle different input types**:
   ```jsx
   const handleChange = (e) => {
     const { name, value, type, checked } = e.target
     setFormData(prev => ({
       ...prev,
       [name]: type === 'checkbox' ? checked : value
     }))
   }
   ```

3. **Display validation errors**:
   - Server-side errors: Display from `error.response.data.errors`
   - Client-side errors: Validate before submission
   - Use `TextInput` component which handles error display automatically

4. **Loading states**:
   - Show loading spinner during API calls
   - Disable submit button during submission
   - Prevent multiple submissions

#### API Integration Pattern

**Always use the API client from `src/api/api.js`**:
```jsx
import { tagsAPI, usersAPI, rolesAPI } from '../api/api'

// GET request
const response = await tagsAPI.getAll()
const data = response.data.data || response.data || []

// POST request
await tagsAPI.create(formData)

// PUT request
await tagsAPI.update(id, formData)

// DELETE request
await tagsAPI.delete(id)
```

**Error Handling Pattern**:
```jsx
try {
  const response = await apiResource.operation()
  toast.success('Success message')
  // Handle success
} catch (error) {
  // Extract error message
  const errorMessage = error.response?.data?.message || 
                      error.response?.data?.detail || 
                      error.message || 
                      'Operation failed'
  
  // Show error toast
  toast.error(errorMessage)
  
  // Handle validation errors
  if (error.response?.data?.errors) {
    setErrors(error.response.data.errors)
  }
}
```

#### List/Table Page Pattern

**Standard List Page Structure**:
1. **State**:
   - `data` - List of items
   - `loading` - Loading state
   - `searchQuery` - Search filter
   - `selectedItems` - Selected items for bulk operations
   - `selectAll` - Select all checkbox state

2. **Functions**:
   - `loadData()` - Fetch data from API
   - `handleDelete(id)` - Delete single item
   - `handleBulkDelete()` - Delete multiple items
   - `toggleSelectAll()` - Toggle select all
   - `toggleSelectItem(id)` - Toggle single item selection

3. **UI Elements**:
   - Search input
   - Create button
   - Bulk delete button (shown when items selected)
   - Table with checkboxes
   - Action buttons (Edit, Delete)

#### Modal Pattern

**Standard Modal Implementation**:
```jsx
const [showModal, setShowModal] = useState(false)
const [editingItem, setEditingItem] = useState(null)

const handleOpenModal = (item = null) => {
  if (item) {
    setEditingItem(item)
    setFormData({ /* populate from item */ })
  } else {
    setEditingItem(null)
    setFormData({ /* empty form */ })
  }
  setErrors({})
  setShowModal(true)
}

const handleCloseModal = () => {
  setShowModal(false)
  setEditingItem(null)
  setErrors({})
}

// Modal JSX
{showModal && (
  <div className="modal show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }}>
    <div className="modal-dialog modal-lg">
      <div className="modal-content">
        {/* Modal content */}
      </div>
    </div>
  </div>
)}
```

#### Component Reusability

**Use existing components**:
- `TextInput` - For form inputs with label and error display
- `AdminLayout` - For all admin pages
- `AuthLayout` - For login/register pages
- `ProtectedRoute` - For route protection
- `LocalIcon` - For icons

**Create reusable components when**:
- Component is used in 3+ places
- Component has complex logic
- Component needs to be tested independently

#### Styling Guidelines

1. **Use Bootstrap classes** for layout and components:
   - `container-fluid` - Full width container
   - `row`, `col-md-*` - Grid system
   - `btn`, `btn-primary`, `btn-success` - Buttons
   - `table`, `table-striped` - Tables
   - `modal`, `modal-dialog` - Modals

2. **Use Tailwind utilities** for quick styling:
   - Spacing: `p-4`, `m-2`, `gap-2`
   - Colors: `bg-blue-500`, `text-white`
   - Flexbox: `flex`, `items-center`, `justify-between`

3. **Use custom CSS classes** from theme:
   - `yoo-card` - Card container
   - `yoo-card-heading` - Card header
   - `yoo-card-body` - Card body
   - `yoo-uikits-title` - Page title

4. **Icon usage**:
   - Use `@iconify/react` for icons
   - Wrap with `LocalIcon` component if needed
   - Common icons: `ion:create-outline`, `ion:trash-outline`, `ion:search`

#### State Management Guidelines

1. **Local State** (`useState`):
   - Form data
   - UI state (modals, dropdowns)
   - Loading states
   - Search queries
   - Selected items

2. **Context State** (`useContext`):
   - Authentication: Use `AuthContext`
   - Theme: Use `ThemeContext`
   - User permissions: Access via `AuthContext`

3. **Avoid**:
   - Global state libraries (Redux, Zustand) - Not needed
   - Prop drilling - Use Context instead
   - Storing API data in Context - Use local state

#### Permission-Based Rendering

**Use `usePermission` hook**:
```jsx
import { usePermission } from '../hooks/usePermission'

function Component() {
  const canCreate = usePermission('users.create')
  const canDelete = usePermission('users.delete')
  
  return (
    <>
      {canCreate && <button>Create</button>}
      {canDelete && <button>Delete</button>}
    </>
  )
}
```

**Or check permissions directly**:
```jsx
import { useAuth } from '../contexts/AuthContext'

function Component() {
  const { user } = useAuth()
  const hasPermission = user?.permissions?.includes('users.create')
  
  return hasPermission && <button>Create</button>
}
```

#### Common Patterns

**1. Search/Filter Pattern**:
```jsx
const [searchQuery, setSearchQuery] = useState('')

useEffect(() => {
  loadData()
}, [searchQuery])

// Filter in component or API
const filteredData = searchQuery
  ? data.filter(item => 
      item.name?.toLowerCase().includes(searchQuery.toLowerCase())
    )
  : data
```

**2. Bulk Selection Pattern**:
```jsx
const [selectedItems, setSelectedItems] = useState([])
const [selectAll, setSelectAll] = useState(false)

const toggleSelectAll = () => {
  if (selectAll) {
    setSelectedItems([])
  } else {
    setSelectedItems(data.map(item => item.id))
  }
  setSelectAll(!selectAll)
}

const toggleSelectItem = (id) => {
  if (selectedItems.includes(id)) {
    setSelectedItems(selectedItems.filter(itemId => itemId !== id))
  } else {
    setSelectedItems([...selectedItems, id])
  }
}
```

**3. Loading State Pattern**:
```jsx
{loading ? (
  <div className="text-center py-5">
    <div className="spinner-border" role="status">
      <span className="visually-hidden">Loading...</span>
    </div>
  </div>
) : (
  // Content
)}
```

**4. Empty State Pattern**:
```jsx
{data.length === 0 ? (
  <tr>
    <td colSpan={columns.length} className="text-center py-5">
      No items found
    </td>
  </tr>
) : (
  data.map(item => /* render item */)
)}
```

#### Error Handling Best Practices

1. **Always handle errors**:
   - Use try-catch for async operations
   - Display user-friendly error messages
   - Log errors to console for debugging

2. **Error message priority**:
   ```jsx
   const errorMessage = 
     error.response?.data?.message ||      // API error message
     error.response?.data?.detail ||       // API detail
     error.message ||                      // JavaScript error
     'Operation failed'                    // Fallback
   ```

3. **Validation errors**:
   - Display inline errors below form fields
   - Use `errors.fieldName` from API response
   - Clear errors when form data changes

4. **Network errors**:
   - Show connection error message
   - Allow retry
   - Don't crash the application

#### Performance Optimization

1. **useEffect dependencies**:
   - Include all dependencies
   - Use empty array `[]` for mount-only effects
   - Avoid unnecessary re-renders

2. **Memoization** (if needed):
   - Use `useMemo` for expensive calculations
   - Use `useCallback` for function references
   - Only optimize when performance issues occur

3. **API calls**:
   - Debounce search inputs
   - Cancel requests on unmount
   - Cache data when appropriate

#### Testing Considerations

1. **Component structure**:
   - Keep components small and focused
   - Separate logic from presentation
   - Use custom hooks for reusable logic

2. **Testable patterns**:
   - Extract API calls to separate functions
   - Use dependency injection for API clients
   - Keep side effects in useEffect

#### Common Mistakes to Avoid

1. **Don't**:
   - ❌ Mutate state directly: `state.push(item)` → Use spread: `[...state, item]`
   - ❌ Call API in render: Call in `useEffect` instead
   - ❌ Forget error handling: Always wrap API calls in try-catch
   - ❌ Use `any` type: Use proper TypeScript types (if using TS)
   - ❌ Hardcode API URLs: Use API client from `api/api.js`

2. **Do**:
   - ✅ Use functional updates: `setState(prev => prev + 1)`
   - ✅ Clean up effects: Return cleanup function in `useEffect`
   - ✅ Validate form data: Check before submission
   - ✅ Show loading states: Improve UX
   - ✅ Use toast notifications: For user feedback

#### File Naming Conventions

- **Components**: `PascalCase.jsx` (e.g., `UserList.jsx`)
- **Pages**: `PascalCase.jsx` (e.g., `Dashboard.jsx`)
- **Hooks**: `camelCase.js` (e.g., `usePermission.js`)
- **Utils**: `camelCase.js` (e.g., `formatDate.js`)
- **Folders**: `PascalCase/` for components, `camelCase/` for utilities

#### Import Order

```jsx
// 1. React and React Router
import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'

// 2. Third-party libraries
import { Icon } from '@iconify/react'
import toast from 'react-hot-toast'
import moment from 'moment'

// 3. Local components
import AdminLayout from '../components/Layout/AdminLayout'
import TextInput from '../components/Inputs/TextInput'

// 4. Local contexts/hooks
import { useAuth } from '../contexts/AuthContext'
import { usePermission } from '../hooks/usePermission'

// 5. API client
import { tagsAPI } from '../api/api'

// 6. Styles
import './PageName.css'
```

#### Debugging Tips

1. **Console logging**:
   ```jsx
   console.log('State:', state)
   console.log('Props:', props)
   console.error('Error:', error)
   ```

2. **React DevTools**:
   - Use React DevTools browser extension
   - Inspect component state and props
   - Profile component performance

3. **Network tab**:
   - Check API requests/responses
   - Verify request headers (Authorization token)
   - Check for CORS errors

4. **Common issues**:
   - **401 errors**: Token expired or missing → Check localStorage
   - **CORS errors**: Check API CORS configuration
   - **State not updating**: Check dependencies in useEffect
   - **Infinite loops**: Check useEffect dependencies

#### When Creating New Pages

1. **Create page component** in `src/pages/`
2. **Add route** in `src/App.jsx`:
   ```jsx
   <Route
     path="/new-page"
     element={
       <ProtectedRoute>
         <AdminLayout>
           <NewPage />
         </AdminLayout>
       </ProtectedRoute>
     }
   />
   ```
3. **Add navigation link** in `src/components/Sidebar/Index.jsx`
4. **Create API functions** in `src/api/api.js` if needed
5. **Test authentication** - Ensure page requires login
6. **Test permissions** - Add permission checks if needed

#### Code Quality Standards

1. **Consistency**:
   - Follow existing code patterns
   - Use same naming conventions
   - Maintain same code structure

2. **Readability**:
   - Use descriptive variable names
   - Add comments for complex logic
   - Keep functions small and focused

3. **Maintainability**:
   - Extract reusable logic to hooks
   - Create reusable components
   - Keep components focused on single responsibility

---

**End of Specification**

*This document should be updated as the project evolves. Last updated: January 15, 2026*
