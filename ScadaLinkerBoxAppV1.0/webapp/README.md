# SCADA LINKER Web Management Application

Modern web-based management interface built with **React.js** (frontend) that connects to the REST API service.

## Architecture

- **Backend API**: Uses API service from `/api` directory (Flask-based REST API)
- **Frontend**: React.js 18 with Vite
- **UI Framework**: Bootstrap 5 with Bootstrap Icons + Tailwind CSS
- **API Communication**: Axios
- **SSL Support**: mkcert for local development
- **Port**: 8081 (configurable in `frontend/vite.config.js`)

## Project Structure

```
webapp/
├── frontend/             # React.js frontend
│   ├── src/
│   │   ├── api/         # API client
│   │   ├── pages/       # Page components
│   │   ├── App.jsx      # Main app component
│   │   └── main.jsx     # Entry point
│   ├── package.json     # Node.js dependencies
│   └── vite.config.js   # Vite configuration
├── certs/                # SSL certificates (generated)
├── setup_ssl.py          # SSL certificate setup script
└── README.md             # This file
```

**Note**: Backend API service is located in `/api` directory (parent directory).

## Prerequisites

### Backend
- Python 3.7+ (for API service in `/api`)
- Flask and dependencies (see `/api/requirements.txt`)

### Frontend
- Node.js 18+ and npm
- Or use yarn/pnpm

### SSL (Optional)
- mkcert (for local SSL certificates)

## Installation

### 1. Backend Setup (API Service)

```bash
# Navigate to api directory
cd ../../api

# Create virtual environment (if not exists)
python3 -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
```

### 2. Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install
# or
yarn install
```

### 3. SSL Setup (Optional but Recommended)

```bash
# Install mkcert (if not installed)
# macOS:
brew install mkcert

# Run setup script from webapp root
cd ..
python setup_ssl.py
```

Add to `/etc/hosts` (or `C:\Windows\System32\drivers\etc\hosts`):
```
127.0.0.1    scada-linker.app
```

## Running the Application

### Development Mode

#### Terminal 1 - Backend (API Service)
```bash
# Navigate to api directory
cd ../../api
source .venv/bin/activate  # If not already activated
python app.py
```

Backend will run at: `http://localhost:5000`
- Swagger UI: `http://localhost:5000/swagger`

#### Terminal 2 - Frontend
```bash
cd frontend
npm run dev
# or
yarn dev
```

Frontend will run at: `http://localhost:3000`

### Production Mode

#### Build Frontend
```bash
cd frontend
npm run build
# or
yarn build
```

#### Run Backend with SSL
```bash
cd ../../api
source .venv/bin/activate
python app.py
```

Access at: `http://localhost:5000` (API service)

## API Endpoints

### Tags
- `GET /api/tags` - Get all tags
- `GET /api/tags/{id}` - Get tag by ID
- `POST /api/tags` - Create new tag
- `PUT /api/tags/{id}` - Update tag
- `DELETE /api/tags/{id}` - Delete tag

### Settings
- `GET /api/settings` - Get connection settings
- `POST /api/settings` - Save connection settings
- `POST /api/settings/test` - Test database connection

### API Documentation
- Swagger UI: `http://localhost:5000/swagger`

## Configuration

### Backend Configuration

Edit `/api/app.py`:
- Modify CORS origins if needed
- Adjust port (default: 5000)

### Frontend Configuration

Create `.env` file in `frontend/` directory:
```env
VITE_API_URL=http://localhost:5000
```

For production:
```env
VITE_API_URL=https://scada-linker.app:5000
```

## Features

- ✅ **Tag Management**: Full CRUD operations
- ✅ **Database Settings**: Configure SQL Server connections
- ✅ **Connection Testing**: Test database connections
- ✅ **Modern UI**: Bootstrap 5 with dark theme
- ✅ **Responsive Design**: Works on desktop and mobile
- ✅ **API Documentation**: Swagger UI integration
- ✅ **CORS Support**: Configured for development and production

## Development

### Backend Development

```bash
cd ../../api
source .venv/bin/activate
python app.py
```

The backend runs on port 5000 by default.

### Frontend Development

```bash
cd frontend
npm run dev
```

Vite provides hot module replacement (HMR) for instant updates.

### Adding New Features

1. **Backend**: Add new endpoints in `/api/app.py`
2. **Frontend**: Create new components in `frontend/src/pages/`
3. **API Client**: Add API methods in `frontend/src/api/api.js`

## Troubleshooting

### Backend Issues

**Port already in use:**
```python
# Change port in api/app.py
# Default: port 5000 for API server
```

**Database connection errors:**
- Verify `../config/scada_linker_v1.db` exists
- Check file permissions
- Ensure parent directory structure is correct

### Frontend Issues

**API connection errors:**
- Check `VITE_API_URL` in `.env`
- Verify backend is running
- Check CORS configuration in backend

**Build errors:**
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

### SSL Issues

- Ensure mkcert CA is installed: `mkcert -install`
- Regenerate certificates: `python setup_ssl.py`
- Clear browser cache

## Security Notes

⚠️ **Important for Production:**

1. Change default secret keys
2. Use proper SSL certificates (not mkcert)
3. Implement authentication/authorization
4. Use environment variables for sensitive data
5. Enable HTTPS only
6. Add rate limiting
7. Implement CSRF protection
8. Sanitize user inputs
9. Use secure password storage
10. Enable security headers

## Related Documentation

- [Desktop Application README](../../README.md)
- [Main Project README](../../../README.md)
- [Development Log](../../../DEVLOG.md)
- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [React Documentation](https://react.dev/)
- [Vite Documentation](https://vitejs.dev/)

---

**Project:** OPC Client System - Thai Ayuttaya  
**Component:** Web Management Interface (Flask API + React)  
**Version:** 1.0.0
