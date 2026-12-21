# Healthcare Appointment & Patient Management System — Frontend

React + Vite single-page app for MediCare Hospital (fictional). All data comes from the backend API (`/api/...`); nothing is hard-coded.

Pages: Home, Doctors (search + details + free slots), Departments, Book Appointment, My Appointments (search/filter), Admin dashboard (stats, status updates, doctor availability), About, Contact. Responsive for desktop, tablet and mobile.

**Full system documentation** (architecture, server setup, systemd, runners, test plan, troubleshooting, database schema) is in the **healthcare-backend** README.

## Development

```bash
npm ci
npm run dev      # http://localhost:5173 — proxies /api to http://127.0.0.1:3000
npm run lint
npm run build    # output in dist/
```

Start the backend first (`npm run dev` in the backend repo).

## Deployment

- Nginx config: `deploy/healthcare.nginx.conf` (install with `sudo bash deploy/setup-nginx.sh`)
- Pipeline: `.github/workflows/deploy.yml` — on push to `main` (self-hosted runner): install → lint → build → validate → rsync to `/var/www/healthcare-frontend` → `nginx -t` → reload → availability check.

Nginx serves the build, falls back to `index.html` for client-side routes, and reverse-proxies `/api/` to `127.0.0.1:3000`. Logs: `/var/log/nginx/healthcare_access.log` and `healthcare_error.log`.
