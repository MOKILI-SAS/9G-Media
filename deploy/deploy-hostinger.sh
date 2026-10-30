#!/usr/bin/env bash
# deploy/deploy-hostinger.sh
# Script de déploiement automatisé pour 9G MEDIA sur VPS Hostinger (MOKILI Standard V2.1)

set -e

PROJECT_DIR="/var/www/9g-media"
BACKEND_DIR="${PROJECT_DIR}/backend"
FRONTEND_DIR="${PROJECT_DIR}/frontend"

echo "============================================="
echo "== DEPLOIEMENT 9G MEDIA SUR VPS HOSTINGER =="
echo "============================================="

cd "${PROJECT_DIR}"

echo "[1/6] Récupération du code source..."
git pull origin master

echo "[2/6] Installation des dépendances Backend..."
cd "${BACKEND_DIR}"
npm ci --omit=dev

echo "[3/6] Génération et migration de base de données..."
npx prisma generate
if [ "$DB_DRIVER" = "mysql" ]; then
  npx prisma migrate deploy
fi

echo "[4/6] Compilation du Backend..."
npm run build

echo "[5/6] Installation et compilation du Frontend..."
cd "${FRONTEND_DIR}"
npm ci
npm run build

echo "[6/6] Redémarrage du service API et rechargement Nginx..."
sudo systemctl restart nineg-api
sudo nginx -t && sudo systemctl reload nginx

echo "============================================="
echo "== DEPLOIEMENT TERMINE AVEC SUCCES =="
echo "============================================="
