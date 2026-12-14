# Guide de Mise en Ligne — VPS Hostinger + Domaine GoDaddy (9gmedia.com)

Ce guide suit les exigences MOKILI H03 (`MOKILI-HOSTING-INFRASTRUCTURE-MATRIX-V2.1`) et `MOKILI-SECURITY-RELEASE-GATES-V1.2` pour déployer :
- **Site public :** `https://9gmedia.com` (avec redirection canonique depuis `www.9gmedia.com`)
- **Dashboard CMS :** `https://dash.9gmedia.com` (protégé par JWT + `noindex, nofollow`)
- **Identifiant Admin CMS :** `admin@9gmedia.com`

---

## Étape 1 — Configuration DNS sur GoDaddy (`9gmedia.com`)

Connectez-vous à votre espace **GoDaddy > Domaines > 9gmedia.com > DNS > Enregistrements DNS**, puis créez ou mettez à jour les enregistrements suivants en remplaçant `<IP_VPS_HOSTINGER>` par l'adresse IPv4 publique de votre VPS Hostinger :

| Type | Nom (Host) | Valeur (Points to) | TTL |
| :--- | :--- | :--- | :--- |
| `A` | `@` | `<IP_VPS_HOSTINGER>` | `600` (ou 1/2 heure) |
| `A` | `www` | `<IP_VPS_HOSTINGER>` | `600` |
| `A` | `dash` | `<IP_VPS_HOSTINGER>` | `600` |

Supprimez tout ancien enregistrement `A` ou `CNAME` conflictuel sur `@`, `www` ou `dash` (ex. page de parking GoDaddy).

Vérifiez la propagation depuis votre poste avant d'émettre les certificats SSL :
```bash
nslookup 9gmedia.com
nslookup dash.9gmedia.com
```

---

## Étape 2 — Préparation du VPS Hostinger (Ubuntu 22.04 / 24.04)

Connectez-vous au VPS en SSH (utilisez un compte sudo dédié plutôt que `root` une fois créé) :

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y git curl nginx mysql-server ufw certbot python3-certbot-nginx fail2ban
```

### 2.1 Pare-feu UFW (ports 22, 80, 443 uniquement)
```bash
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable
sudo ufw status verbose
```

### 2.2 Node.js 20 LTS
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
node -v && npm -v
```

---

## Étape 3 — Création de la Base MySQL 8

Sécurisez MySQL puis créez la base `ninegmedia` et un utilisateur dédié :

```bash
sudo mysql_secure_installation
sudo mysql
```

Dans le shell MySQL, remplacez `<MOT_DE_PASSE_MYSQL_FORT>` par un vrai mot de passe aléatoire généré :
```sql
CREATE DATABASE IF NOT EXISTS ninegmedia CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'ninegmedia'@'127.0.0.1' IDENTIFIED BY '<MOT_DE_PASSE_MYSQL_FORT>';
GRANT ALL PRIVILEGES ON ninegmedia.* TO 'ninegmedia'@'127.0.0.1';
FLUSH PRIVILEGES;
EXIT;
```
*(Note : au premier démarrage, le backend exécutera automatiquement `backend/sql/schema.sql` et initialisera les services, articles et l'équipe si les tables sont vides.)*

---

## Étape 4 — Installation du Dépôt et Variables d'Environnement

```bash
sudo mkdir -p /var/www/9g-media
sudo chown -R $USER:$USER /var/www/9g-media
git clone https://github.com/MOKILI-SAS/9G-Media.git /var/www/9g-media
cd /var/www/9g-media
```

Générez vos secrets de production et créez `/var/www/9g-media/backend/.env` (jamais versionné dans Git) :
```bash
openssl rand -hex 32   # pour JWT_SECRET
openssl rand -hex 24   # pour ADMIN_API_KEY
```

Créez `/var/www/9g-media/backend/.env` :
```ini
NODE_ENV=production
PORT=4000
DB_DRIVER=mysql
DATABASE_URL=mysql://ninegmedia:<MOT_DE_PASSE_MYSQL_FORT>@127.0.0.1:3306/ninegmedia
FRONTEND_ORIGIN=https://9gmedia.com,https://www.9gmedia.com,https://dash.9gmedia.com
ADMIN_EMAIL=admin@9gmedia.com
ADMIN_PASSWORD=<MOT_DE_PASSE_ADMIN_FORT>
ADMIN_API_KEY=<CLE_ADMIN_GENEREE>
JWT_SECRET=<SECRET_JWT_GENERE>
CONTACT_INBOX=contact@9gmedias.cd
```

Protégez les permissions du `.env` :
```bash
chmod 600 /var/www/9g-media/backend/.env
```

---

## Étape 5 — Compilation Initiale, Systemd, Nginx et HTTPS (Certbot)

```bash
cd /var/www/9g-media/backend
npm ci
npm run build
mkdir -p /var/www/9g-media/backend/uploads /var/www/9g-media/backend/data
sudo chown -R www-data:www-data /var/www/9g-media/backend/uploads /var/www/9g-media/backend/data
sudo chown www-data:www-data /var/www/9g-media/backend/.env

cd /var/www/9g-media/frontend
npm ci
npm run build
```

Installez le service Systemd et la configuration Nginx :
```bash
sudo cp /var/www/9g-media/deploy/nineg-api.service /etc/systemd/system/nineg-api.service
sudo systemctl daemon-reload
sudo systemctl enable --now nineg-api

sudo cp /var/www/9g-media/deploy/nginx-hostinger.conf /etc/nginx/sites-available/9gmedia.com
sudo ln -sf /etc/nginx/sites-available/9gmedia.com /etc/nginx/sites-enabled/9gmedia.com
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl reload nginx
```

Émettez les certificats SSL gratuits Let's Encrypt pour le site principal et le sous-domaine dashboard :
```bash
sudo certbot --nginx -d 9gmedia.com -d www.9gmedia.com -d dash.9gmedia.com --redirect
```

---

## Étape 6 — Contrôles Post-Déploiement & Sauvegardes

Vérifiez tous les points suivants après le déploiement :
```bash
sudo systemctl status nineg-api --no-pager
curl -sSf https://9gmedia.com/api/v1/health
curl -sI https://dash.9gmedia.com | grep -i x-robots-tag
curl -sSf https://9gmedia.com/sitemap.xml | head -n 20
```

Configurez une sauvegarde quotidienne MySQL via `crontab -e` :
```cron
0 3 * * * mysqldump -h 127.0.0.1 -u ninegmedia -p'<MOT_DE_PASSE_MYSQL_FORT>' ninegmedia | gzip > /var/backups/ninegmedia_$(date +\%F).sql.gz
```

Pour les futures mises à jour, exécutez simplement sur le VPS :
```bash
bash /var/www/9g-media/deploy/deploy-hostinger.sh
```
