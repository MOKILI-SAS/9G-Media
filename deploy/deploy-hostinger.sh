#!/usr/bin/env bash
# deploy/deploy-hostinger.sh
# Script de déploiement automatisé pour 9G MÉDIA sur VPS Hostinger (MOKILI Standard V2.1)

set -e

PROJECT_DIR="/var/www/9g-media"
BACKEND_DIR="${PROJECT_DIR}/backend"
FRONTEND_DIR="${PROJECT_DIR}/frontend"

echo "============================================="
echo "== DEPLOIEMENT 9G MEDIA SUR VPS HOSTINGER =="
echo "============================================="

cd "${PROJECT_DIR}"

echo "[1/5] Récupération du code source..."
git pull origin master

echo "[2/5] Installation des dépendances et compilation Backend..."
cd "${BACKEND_DIR}"
npm ci --omit=dev
npm run build

echo "[3/5] Installation et compilation Frontend..."
cd "${FRONTEND_DIR}"
npm ci
npm run build

echo "[4/5] Préparation des répertoires d'upload..."
mkdir -p "${BACKEND_DIR}/uploads"

echo "[5/5] Redémarrage du service API et rechargement Nginx..."
sudo systemctl restart nineg-api
sudo nginx -t && sudo systemctl reload nginx

echo "============================================="
echo "== DEPLOIEMENT TERMINE (https://9gmedia.com) =="
echo "============================================="
