# 9G MÉDIA — site média panafricain

Média basé à Kinshasa. Relie le continent et la diaspora. Information utile, visages réels, Hub de services (couverture, plateau, partenariats, formation).

Ton : corporate, vendeur, transparent. 9G MÉDIA n’est pas un intermédiaire financier.

## Prérequis

- Node.js 20+
- npm 10+
- **MySQL 8.0** via Docker (recommandé) **ou** mode fichier local

## Démarrage rapide (sans Docker)

Le backend démarre par défaut avec `DB_DRIVER=file`.

```powershell
cd "C:\Users\MONYANYO\Desktop\MONYANYO\ENTREPRISE\MOKILI\PROJET CODE ZIP DEV PROMPT\9G Media"
npm install
cd backend; npm install; npx prisma generate; cd ..
cd frontend; npm install; cd ..
npm run dev
```

- Front : http://localhost:5173
- API : http://localhost:4000/api/v1/health
- Scan QR plateau : http://localhost:5173/studio/scan

## MySQL 8 (quand Docker Desktop est installé)

```powershell
docker compose up -d
```

Dans `backend/.env` :

```
DB_DRIVER=mysql
DATABASE_URL=mysql://ninegmedia:ninegmedia@127.0.0.1:3306/ninegmedia
```

Puis :

```powershell
cd backend
npx prisma migrate deploy
npm run seed
npm run dev
```

phpMyAdmin : http://localhost:8081

## Vidéo Hero (activité 9G MÉDIA)

Placez un MP4 (&lt; 15 Mo) dans `frontend/public/media/hero.mp4`, puis dans `frontend/.env` :

```
VITE_HERO_VIDEO=/media/hero.mp4
```

Ou un identifiant YouTube :

```
VITE_HERO_YOUTUBE=xxxxxxxxxxx
```

Sans fichier, le Hero reste cinématique (logo + copy) — pas de balise `<video>` vide.

## Logo

Le monogramme officiel est dans `frontend/public/brand/logo-9g.png` (repli SVG : `logo-9g.svg`).

## Site public (VPS Hostinger)

https://9gmedia.com

## E-mail de contact

Placeholder opérationnel : `contact@9gmedias.cd` (à confirmer). Téléphone non fourni dans le brief — le footer pointe e-mail + réseaux.

## Scripts

| Commande | Rôle |
|---|---|
| `npm run dev` | API + front |
| `npm run test` | Tests smoke (API + schéma formulaire) |
| `npm run build` | Build production |

## Admin (liste des demandes)

```
GET /api/v1/admin/bookings
Header: x-admin-key: change-me-admin-key-dev
```

## Stack

React 18 + Vite + TypeScript · Tailwind + DaisyUI · React Router v6 · Framer Motion · Formik + Yup · Zustand · TanStack Query · i18next · qrcode.react · html5-qrcode · Node / Express · MySQL 8 (requêtes SQL directes `mysql2/promise`)
