#!/usr/bin/env bash
# Installs the Nginx site for the Healthcare app.  sudo bash deploy/setup-nginx.sh
set -euo pipefail

if [[ $EUID -ne 0 ]]; then
  echo "Run with sudo: sudo bash $0" >&2
  exit 1
fi

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

install -m 644 "$HERE/healthcare.nginx.conf" /etc/nginx/sites-available/healthcare
ln -sf /etc/nginx/sites-available/healthcare /etc/nginx/sites-enabled/healthcare
rm -f /etc/nginx/sites-enabled/default

nginx -t
systemctl enable nginx
systemctl reload nginx || systemctl restart nginx
echo "Nginx configured. Logs: /var/log/nginx/healthcare_access.log and healthcare_error.log"
