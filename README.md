# Healthcare Appointment System — Frontend (v1)

React + Vite app for MediCare Hospital (fictional). All data comes from the backend API. Served by Nginx on an Ubuntu VM, deployed by GitHub Actions on a self-hosted runner.

Pages: Home, Doctors, Departments, Book Appointment, My Appointments, Admin, About, Contact. Responsive.

VM, systemd and database details are in the **healthcare-backend** README. This one covers the frontend.

## Architecture

```
Browser → Nginx :80 ─┬─ /      → /var/www/healthcare-frontend  (React build)
                     └─ /api/  → http://127.0.0.1:3000         (backend)
```

> 📷 Screenshot: architecture diagram.

---

## Part A — Infrastructure setup

Do the backend README **Part A** first (VM, `setup-server.sh`). Then, for the frontend:

### Dependencies on the VM
The frontend needs only **Nginx** on the VM (installed by `setup-nginx.sh`) plus Node.js 22 for the pipeline build (installed by the backend `setup-server.sh`). Check: `node -v && nginx -v`.

### A1. Nginx
```bash
git clone git@github.com:<you>/healthcare-frontend.git
sudo bash healthcare-frontend/deploy/setup-nginx.sh
sudo nginx -t
systemctl status nginx --no-pager
```
Nginx config (`deploy/healthcare.nginx.conf`) does three things: serves the build, falls back to `index.html` for React routes, and proxies `/api/` to the backend.

> 📷 Screenshot: `nginx -t` OK and Nginx active.

### A2. Runner for this repo
GitHub → **healthcare-frontend → Settings → Actions → Runners → New self-hosted runner**. On the VM:

```bash
mkdir ~/actions-runner-frontend && cd ~/actions-runner-frontend
curl -o runner.tar.gz -L <download URL from GitHub>
tar xzf runner.tar.gz
./config.sh --url https://github.com/<you>/healthcare-frontend --token <TOKEN>
sudo ./svc.sh install vagrant
sudo ./svc.sh start
```

> 📷 Screenshot: runner **Idle** on GitHub.

### A3. Domain (optional)
Cloudflare → DNS → `A` record `health` → VM LAN IP, **DNS only**.

> 📷 Screenshot: the DNS record.

---

## Part B — Build and deploy

### B1. Run locally
Start the backend first (`npm run dev` in the backend repo), then:

```bash
cd healthcare-frontend
npm ci
npm run dev        # http://localhost:5173, /api proxied to :3000
npm run lint
npm run build      # output in dist/
```

> 📷 Screenshot: Vite running, and the homepage at localhost:5173.

### B2. Push and deploy
```bash
git add . && git commit -m "Deploy" && git push
```
Pipeline on push to `main`: `npm ci` → lint → build → check `dist/` → rsync to `/var/www/healthcare-frontend` → `nginx -t` → reload Nginx → check HTTP 200.

> 📷 Screenshot: green Actions run.

### B3. Prove auto-deploy
Change a heading in `src/pages/Home.jsx`, commit, push, and watch the site update.

> 📷 Screenshot: homepage showing the changed text.

---

## Pages to demonstrate

> 📷 Home — hero and departments  
> 📷 Doctors — search "Cardiology"  
> 📷 Doctor details — free and booked slots  
> 📷 Book Appointment — form and confirmation  
> 📷 Validation errors — empty form  
> 📷 Duplicate slot — error message  
> 📷 My Appointments — list with status  
> 📷 Admin — stats and status dropdown  
> 📷 Mobile view — width 390 px (Chrome DevTools device mode)

---

## Test checklist

| # | Test | Expected |
|---|---|---|
| 1 | Open website | Homepage loads |
| 2 | View / search doctors | Filtered list |
| 3 | Book appointment | Confirmation |
| 4 | Incomplete form | Errors |
| 5 | Occupied slot | Error |
| 6 | My Appointments | Booking shown |
| 7 | Admin status update | Changes |
| 8 | Refresh `/doctors` | Page loads (no 404) |
| 9 | Push a change | Auto-deployed |

---

## Troubleshooting

| Problem | Fix |
|---|---|
| Blank page after deploy | Check Actions log; `ls /var/www/healthcare-frontend` |
| 404 when refreshing a page | Keep `try_files $uri $uri/ /index.html;` |
| Pages load but no data / 502 | `sudo systemctl status healthcare-backend` |
| `rsync: Permission denied` | `sudo chown -R vagrant:www-data /var/www/healthcare-frontend` |
| `nginx -t` fails | Fix `deploy/healthcare.nginx.conf`, re-run `setup-nginx.sh` |
| Old page still shown | Hard refresh (Cmd+Shift+R) |
| Workflow stuck "Queued" | This repo needs its own online runner |
