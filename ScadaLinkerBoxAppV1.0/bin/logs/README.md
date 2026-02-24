# PM2 logs

Log files are written here by PM2. Each line is prefixed with a timestamp.

**Timestamp format:** `YYYY-MM-DD HH:mm:ss.SSS` (e.g. 2026-02-24 10:52:48.123)

**To change the format or log paths:** edit `../ecosystem.config.cjs` (same folder as start-pm2.bat). Look for `log_date_format` and `out_file` / `error_file`.

**Files:**
- `*-out.log` – stdout
- `*-err.log` – stderr
