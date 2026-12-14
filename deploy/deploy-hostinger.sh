#!/usr/bin/env bash
# deploy/deploy-hostinger.sh
# Script de mise à jour et vérification post-déploiement sur VPS Hostinger (MOKILI H03)

set -euo pipefail

PROJECT_DIR="/var/www/9g-media"
BACKEND_DIR="${PROJECT_DIR}/backend"
FRONTEND_DIR="${PROJECT_DIR}/frontend"

echo "============================================="
echo "== DEPLOIEMENT 9G MEDIA SUR VPS HOSTINGER =="
echo "============================================="

cd "${PROJECT_DIR}"

echo "[1/6] Récupération du code source validé..."
git fetch origin master
git checkout master
git pull --ff-only origin master

echo "[2/6] Installation des dépendances et compilation Backend..."
cd "${BACKEND_DIR}"
npm ci
npm run build

echo "[3/6] Installation des dépendances et compilation Frontend..."
cd "${FRONTEND_DIR}"
npm ci
npm run build

echo "[4/6] Préparation des répertoires d'exécution..."
mkdir -p "${BACKEND_DIR}/uploads" "${BACKEND_DIR}/data"
sudo chown -R www-data:www-data "${BACKEND_DIR}/uploads" "${BACKEND_DIR}/data"

echo "[5/6] Redémarrage API Systemd et rechargement Nginx..."
sudo systemctl restart nineg-api
sudo nginx -t
sudo systemctl reload nginx

echo "[6/6] Contrôle de santé (Health Check)..."
sleep 2
curl --fail --show-error --silent http://127.0.0.1:4000/api/v1/health
echo ""

echo "============================================="
echo "== DEPLOIEMENT TERMINE : 9gmedia.com & dash.9gmedia.com =="
echo "============================================="
