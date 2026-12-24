<<<<<<< HEAD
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
=======
# Healthcare Appointment & Patient Management System — Frontend (v1)

React 19 + Vite single-page app for **MediCare Hospital** (fictional). All data comes from the backend API (`/api/...`); nothing is hard-coded. Served by Nginx on an Ubuntu VM and deployed by GitHub Actions on a self-hosted runner.

> All patient data is fictional.

Pages: **Home**, **Doctors** (search, details, free slots), **Departments**, **Book Appointment**, **My Appointments** (search/filter), **Admin dashboard** (stats, status updates, doctor availability), **About**, **Contact**. Responsive for desktop, tablet and mobile.

The API, database, systemd and runner setup are documented in the **healthcare-backend** README. This README covers the frontend implementation end to end.

**Contents**

1. [Architecture](#1-architecture)
2. [Screenshot convention](#2-screenshot-convention)
3. [Step 1 — Run locally](#3-step-1--run-locally)
4. [Step 2 — Lint and build](#4-step-2--lint-and-build)
5. [Step 3 — Push to GitHub](#5-step-3--push-to-github)
6. [Step 4 — Nginx on the VM](#6-step-4--nginx-on-the-vm)
7. [Step 5 — Runner and pipeline](#7-step-5--runner-and-pipeline)
8. [Step 6 — Domain name](#8-step-6--domain-name)
9. [Step 7 — Functional walkthrough](#9-step-7--functional-walkthrough-screens)
10. [Step 8 — Responsive check](#10-step-8--responsive-check)
11. [Test plan](#11-test-plan)
12. [Troubleshooting](#12-troubleshooting)
13. [Screenshot checklist](#13-screenshot-checklist)

---

## 1. Architecture

```
Browser ──HTTP──> Nginx :80 (VM)
                    ├─ /            → /var/www/healthcare-frontend   (React build, SPA fallback)
                    ├─ /assets/*    → hashed files, cached 30 days
                    └─ /api/*       → http://127.0.0.1:3000          (Node.js backend, loopback only)
```

| Item | Value |
|---|---|
| Build tool | Vite (output `dist/`) |
| Router | React Router (client-side) — Nginx falls back to `index.html` |
| Web root on the VM | `/var/www/healthcare-frontend` |
| Nginx config | `deploy/healthcare.nginx.conf` → `/etc/nginx/sites-available/healthcare` |
| Logs | `/var/log/nginx/healthcare_access.log`, `healthcare_error.log` |

![Frontend architecture](docs/screenshots/frontend-00-architecture.png)

> 📸 **Recommended image:** small diagram of Browser → Nginx → (React build | backend API).

---

## 2. Screenshot convention

Each step has an image placeholder plus a note saying what to capture.

1. `mkdir -p docs/screenshots`
2. Capture (Mac: `Cmd+Shift+4`). For web pages include the **address bar**; for terminals include the **command and output**.
3. Save using the exact file name in the placeholder (PNG, under 500 KB).
4. `git add docs && git commit -m "docs: screenshots" && git push`

Never show tokens, passwords or runner registration tokens.

---

## 3. Step 1 — Run locally

Start the backend first (`npm run dev` in `healthcare-backend`, port 3000), then:

```bash
git clone git@github.com:<your-user>/healthcare-frontend.git
cd healthcare-frontend
npm ci
npm run dev          # http://localhost:5173 — Vite proxies /api to http://127.0.0.1:3000
```

![Local dev server](docs/screenshots/frontend-01-vite-dev.png)

> 📸 **Capture:** terminal showing Vite ready on `http://localhost:5173`.

![Homepage locally](docs/screenshots/frontend-02-home-local.png)

> 📸 **Capture:** the homepage at `localhost:5173` (address bar visible).

---

## 4. Step 2 — Lint and build

```bash
npm run lint         # must finish with no errors
npm run build        # output in dist/
ls dist dist/assets
```

The pipeline runs the same two commands, so fix lint errors locally first.

![Lint and build](docs/screenshots/frontend-03-lint-build.png)

> 📸 **Capture:** `npm run lint` (clean) and `npm run build` (✓ built) in one screenshot.

---

## 5. Step 3 — Push to GitHub

```bash
git config --global user.name  "Your Name"
git config --global user.email "you@example.com"

cd healthcare-frontend                 # inside the project, not your home folder
git init -b main
git add .
git commit -m "Initial frontend"
git remote add origin git@github.com:<your-user>/healthcare-frontend.git
git push -u origin main
```

`node_modules/` and `dist/` are in `.gitignore` — never commit them.

![Repo on GitHub](docs/screenshots/frontend-04-github-repo.png)

> 📸 **Capture:** the GitHub repo page (files, `main`, latest commit).

---

## 6. Step 4 — Nginx on the VM

On the VM, clone the repo anywhere and run once:

```bash
sudo bash healthcare-frontend/deploy/setup-nginx.sh
```

It installs the site config, enables it, removes the default site, runs `nginx -t` and reloads Nginx.

Key parts of the config:

```nginx
location /api/ { proxy_pass http://127.0.0.1:3000; ... }      # API reverse proxy
location /assets/ { expires 30d; add_header Cache-Control "public, immutable"; }
location / { try_files $uri $uri/ /index.html; }               # React Router fallback
```

Verify:

```bash
sudo nginx -t
sudo systemctl status nginx --no-pager
ls -ld /var/www/healthcare-frontend
curl -I http://127.0.0.1/
```

![nginx -t](docs/screenshots/frontend-05-nginx-test.png)

> 📸 **Capture:** `sudo nginx -t` (syntax is ok / test is successful) and `systemctl status nginx` (active).

---

## 7. Step 5 — Runner and pipeline

1. GitHub → **healthcare-frontend → Settings → Actions → Runners → New self-hosted runner → Linux x64**.
2. On the VM (as the runner user, e.g. `vagrant`):

```bash
mkdir -p ~/actions-runner-frontend && cd ~/actions-runner-frontend
curl -o actions-runner-linux-x64.tar.gz -L <URL shown by GitHub>
tar xzf actions-runner-linux-x64.tar.gz
./config.sh --url https://github.com/<your-user>/healthcare-frontend --token <TOKEN>
sudo ./svc.sh install vagrant
sudo ./svc.sh start
```

> Do the download and extract first; `./config.sh: No such file or directory` means they were skipped. This repo needs its **own** runner, separate from the backend's.

The workflow `.github/workflows/deploy.yml` runs on push to `main`:

| Step | Purpose |
|---|---|
| checkout, setup Node 22 | prepare |
| `npm ci` | reproducible install |
| `npm run lint` | code quality gate |
| `npm run build` | production build |
| validate `dist/index.html` exists | stop empty deploys |
| `rsync -a --delete dist/ /var/www/healthcare-frontend/` | publish |
| `sudo nginx -t` then `sudo systemctl reload nginx` | safe reload |
| `curl` → expect HTTP 200 | availability check |

Trigger a deploy: change a heading in `src/pages/Home.jsx`, then `git commit -am "Update homepage text" && git push`.

![Runner idle](docs/screenshots/frontend-06-runner-idle.png)

> 📸 **Capture:** GitHub → Runners page, runner **Idle**.

![Green pipeline](docs/screenshots/frontend-07-actions-green.png)

> 📸 **Capture:** Actions run with all steps green (lint, build, rsync, nginx reload, check).

![Site shows the change](docs/screenshots/frontend-08-auto-deploy-proof.png)

> 📸 **Capture:** before/after of the changed homepage text on the VM (browser, address bar visible).

---

## 8. Step 6 — Domain name

Cloudflare → DNS → add `A` record `health` → VM LAN IP, **DNS only**. Test:

```bash
dig +short health.kbsingh.com.np
curl -I http://health.kbsingh.com.np/
```

A private IP works only on the same network (phone must be on the same Wi-Fi, VM network set to bridged).

![DNS record](docs/screenshots/frontend-09-cloudflare-dns.png)

> 📸 **Capture:** the Cloudflare `A` record row.

---

## 9. Step 7 — Functional walkthrough (screens)

Open the site on the VM address and capture each page with realistic fictional data.

![Home](docs/screenshots/frontend-10-home.png)

> 📸 **Home** — hero, departments, call-to-action.

![Doctors list](docs/screenshots/frontend-11-doctors.png)

> 📸 **Doctors** — list with search; type `Cardiology` and capture the filtered result.

![Doctor details and slots](docs/screenshots/frontend-12-doctor-details.png)

> 📸 **Doctor details** — fee, available days, free/booked slots for a chosen date.

![Departments](docs/screenshots/frontend-13-departments.png)

> 📸 **Departments** — department cards with doctor counts.

![Book appointment](docs/screenshots/frontend-14-book.png)

> 📸 **Book Appointment** — form filled with fictional patient data, then the confirmation message.

![Validation errors](docs/screenshots/frontend-15-validation.png)

> 📸 **Validation** — empty form submitted showing error messages.

![Duplicate slot error](docs/screenshots/frontend-16-duplicate-slot.png)

> 📸 **Occupied slot** — booking the same doctor/date/time twice shows a clear error.

![My appointments](docs/screenshots/frontend-17-my-appointments.png)

> 📸 **My Appointments** — search by email/name, list with status badges.

![Admin dashboard](docs/screenshots/frontend-18-admin.png)

> 📸 **Admin** — stats cards, status dropdown changed (Pending → Confirmed), doctor availability toggle.

![About and contact](docs/screenshots/frontend-19-about-contact.png)

> 📸 **About / Contact** — one screenshot each (or side by side).

---

## 10. Step 8 — Responsive check

In Chrome DevTools (`Cmd+Opt+I` → device toolbar) test 1280 px, 768 px and 390 px widths. Navigation must collapse, tables/cards must not overflow horizontally.

![Tablet view](docs/screenshots/frontend-20-tablet.png)

> 📸 **Capture:** 768 px wide Doctors page.

![Mobile view](docs/screenshots/frontend-21-mobile.png)

> 📸 **Capture:** 390 px wide Home page and the open mobile menu (or a real phone screenshot over Wi-Fi).

---

## 11. Test plan

| # | Test | Expected | Result |
|---|---|---|---|
| 1 | Open website | Homepage loads | ☐ |
| 2 | View doctors | List appears | ☐ |
| 3 | Search specialization | Filtered list | ☐ |
| 4 | Book appointment | Confirmation shown | ☐ |
| 5 | Submit incomplete form | Validation errors | ☐ |
| 6 | Book occupied slot | Error message | ☐ |
| 7 | My Appointments | Booking listed | ☐ |
| 8 | Admin status update | Status changes | ☐ |
| 9 | Refresh `/doctors` | Page loads (no 404) | ☐ |
| 10 | Push a text change | Auto-deployed | ☐ |

---

## 12. Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| Blank page after deploy | Build failed/empty `dist/` | Check the Actions log; `ls /var/www/healthcare-frontend` |
| Refreshing `/doctors` gives 404 | Missing SPA fallback | Keep `try_files $uri $uri/ /index.html;` |
| Pages load but data is empty / `502` | Backend down | `sudo systemctl status healthcare-backend` |
| Deploy: `rsync: Permission denied` | Web root not owned by the runner user | `sudo chown -R vagrant:www-data /var/www/healthcare-frontend` |
| `nginx -t` fails in pipeline | Bad config edit | Fix `deploy/healthcare.nginx.conf`, re-run `setup-nginx.sh` |
| Old version still shown | Browser cache | Hard refresh (`Cmd+Shift+R`); `index.html` is served no-cache |
| Lint fails in CI only | Different local/CI dependencies | `rm -rf node_modules && npm ci && npm run lint` |
| Phone can't open the site | Different network / private IP | Same Wi-Fi + bridged VM network |
| Workflow stays "Queued" | This repo has no online runner | Register a runner for **this** repo |

---

## 13. Screenshot checklist

| Files | Proves |
|---|---|
| `frontend-00-architecture` | Architecture |
| `frontend-01-vite-dev`, `02-home-local` | Local run |
| `frontend-03-lint-build`, `04-github-repo` | Quality gate, repo |
| `frontend-05-nginx-test` | Nginx configured |
| `frontend-06-runner-idle`, `07-actions-green`, `08-auto-deploy-proof` | CI/CD |
| `frontend-09-cloudflare-dns` | Domain |
| `frontend-10` … `19` | All pages and flows |
| `frontend-20-tablet`, `21-mobile` | Responsive design |
>>>>>>> 76bd19a (update readme file)
