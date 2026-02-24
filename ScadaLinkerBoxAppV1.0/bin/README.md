# SCADA Linker – PM2 (bin)

**pm2-tool.bat** – เมนูรวมทุกคำสั่ง PM2 (Start / Stop / Status / Logs / Restart). ดับเบิลคลิกหรือรันจากที่นี่  
**start-pm2.bat** และ **stop-pm2.bat** – เปิด pm2-tool.bat เหมือนกัน ใช้ตัวใดตัวหนึ่งก็ได้

**Ports:**  
- **5000** (webapp-api) = main API. http://localhost:5000  
- **5001** (webbackoffice) = backoffice API. http://localhost:5001  
- **8081** (frontend) = React/Vite UI. http://localhost:8081 (if 8081 is in use, Vite uses the next free port – see frontend-out.log for the URL).  
Start all with [1] in start-pm2.bat. If frontend shows "stopped" and log says "Port 8081 is already in use", close any other app using 8081 (e.g. another `npm run dev`) or run `pm2 delete frontend` then start again. Call **GET /mode** on 5000/5001 to get `{"mode":"api"}` or `{"mode":"backoffice"}`.

**start-pm2.bat** will auto-install dependencies if `api\.venv` is missing: it creates the venv, installs `api\requirements.txt` (Flask etc.) and adds **requests** and **pytz** for service-readtag.

## If apps still show "errored"

1. **Flask / requests missing** – If the first install failed (e.g. permission), delete the folder `api\.venv` and run **start-pm2.bat** again so it reinstalls.
2. **service-readtag needs `dss`** – The script imports `dss` (DSS/SCADA library). If you get `ModuleNotFoundError: No module named 'dss'`, install that package into the same venv, e.g.  
   `api\.venv\Scripts\pip install --no-cache-dir <dss-package-name>`  
   (use the real package name or path you use for the DSS library.)
