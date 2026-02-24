/**
 * PM2 ecosystem – service-readtag, webapp-api, webbackoffice (Python), frontend (Vite)
 * Run from bin folder; start-pm2.bat to choose which to start.
 * Logs with timestamp in bin/logs/
 *
 * If webapp-api/webbackoffice show "errored" (e.g. ModuleNotFoundError: flask):
 *   1. Install deps:  cd api  &&  pip install -r requirements.txt
 *   2. Or use a venv:  python -m venv api\.venv  then  api\.venv\Scripts\activate  then  pip install -r api\requirements.txt
 *   3. Restart PM2 (stop then start again).
 */
const path = require('path');
const fs = require('fs');
const root = path.join(__dirname, '..');
const logDir = path.join(__dirname, 'logs');

// Use api/.venv Python if it exists (has Flask etc.), else system 'python'
const apiVenvPython = path.join(root, 'api', '.venv', 'Scripts', 'python.exe');
const interpreter = fs.existsSync(apiVenvPython) ? apiVenvPython : 'python';

// Timestamp format for every log line: 2026-02-24 10:52:48.123
const logDateFormat = 'YYYY-MM-DD HH:mm:ss.SSS';

module.exports = {
  apps: [
    {
      name: 'service-readtag',
      script: 'dss_ci_read.py',
      cwd: path.join(root, 'data_collector'),
      interpreter,
      autorestart: true,
      watch: false,
      out_file: path.join(logDir, 'service-readtag-out.log'),
      error_file: path.join(logDir, 'service-readtag-err.log'),
      log_date_format: logDateFormat,
      merge_logs: true,
    },
    {
      name: 'webapp-api',
      script: 'app.py',
      cwd: path.join(root, 'api'),
      interpreter,
      autorestart: true,
      watch: false,
      env: { PORT: '5000', USE_HTTP: '1', APP_MODE: 'api' },
      out_file: path.join(logDir, 'webapp-api-out.log'),
      error_file: path.join(logDir, 'webapp-api-err.log'),
      log_date_format: logDateFormat,
      merge_logs: true,
    },
    {
      name: 'webbackoffice',
      script: 'app.py',
      cwd: path.join(root, 'api'),
      interpreter,
      autorestart: true,
      watch: false,
      env: { PORT: '5001', USE_HTTP: '1', APP_MODE: 'backoffice' },
      out_file: path.join(logDir, 'webbackoffice-out.log'),
      error_file: path.join(logDir, 'webbackoffice-err.log'),
      log_date_format: logDateFormat,
      merge_logs: true,
    },
    {
      name: 'frontend',
      script: path.join(root, 'webapp', 'frontend', 'node_modules', 'vite', 'bin', 'vite.js'),
      cwd: path.join(root, 'webapp', 'frontend'),
      interpreter: 'node',
      autorestart: true,
      watch: false,
      env: { NODE_ENV: 'development' },
      out_file: path.join(logDir, 'frontend-out.log'),
      error_file: path.join(logDir, 'frontend-err.log'),
      log_date_format: logDateFormat,
      merge_logs: true,
    },
  ],
};
