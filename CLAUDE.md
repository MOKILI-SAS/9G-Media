# CLAUDE.md — 9G MÉDIA (MOKILI FRAMEWORK)

## 1. PROJET
- **Nom :** 9G MÉDIA — Média panafricain Kinshasa × Diaspora
- **Dépôt :** `c:\Users\MONYANYO\Desktop\MONYANYO\ENTREPRISE\MOKILI\PROJET CODE ZIP DEV PROMPT\9G Media`
- **Framework MOKILI Central :** `C:\Users\MONYANYO\Desktop\MONYANYO\ENTREPRISE\MOKILI\FRAMEWORK`
- **Configuration locale :** `.mokili/config`
- **Profil MOKILI :** Media (Primary) + Vitrine + Web App (Secondary)
- **Architecture MOKILI :** Niveau C (Frontend React + Backend API Node/Express + Persistance MySQL SQL direct `mysql2/promise` / Fallback fichier JSON)
- **Hosting MOKILI :** H03 (VPS Hostinger unifié : Nginx pour `9gmedia.com` + `dash.9gmedia.com`, Backend API Node.js/Express sur port interne `4000`, MySQL 8 local)
- **Identifiant Admin CMS :** `admin@9gmedia.com` (configuré via `ADMIN_EMAIL` / `ADMIN_PASSWORD` dans `backend/.env` hors Git)

---

## 2. COMMANDES ESSENTIELLES (WINDOWS / CMD)
Due aux restrictions d'exécution PowerShell (`PSSecurityException`), exécuter via `cmd /c` :

```cmd
# Développement concurrent (API + Front)
cmd /c "npm run dev"

# Démarrage séparé
cmd /c "npm run dev:front"
cmd /c "npm run dev:back"

# Build production
cmd /c "npm run build"

# Tests unitaires & smoke
cmd /c "npm run test"

# Migrations & Seed
cmd /c "npm run db:migrate"
cmd /c "npm run db:seed"
```

---

## 3. CONVENTIONS & RÈGLES D'OR
1. **Préservation de l'existant :** Ne jamais supprimer ni casser les fonctionnalités en place (Hub de services, Réservation plateau, Lecteur média, QR code, I18n fr/en, etc.).
2. **Dual-Store Strategy :** Conserver la capacité de fonctionner sans Docker avec `DB_DRIVER=file` (sur `data/runtime.json`) tout en supportant `DB_DRIVER=mysql` avec Prisma.
3. **MOKILI Decision Engine :** Le besoin détermine la technologie. Aucune migration sans besoin métier ou sécurité avéré.
4. **Sécurité :** Ne jamais publier d'API keys ou de mots de passe en clair dans le code source.

---

## 4. DOCUMENTS DE PILOTAGE
- `CLAUDE.md` — Guide d'utilisation et règles d'exploitation
- `PLAN.md` — Feuille de route et lots de travail MOKILI
- `SUIVI.md` — Journal des modifications et validations
- `MOKILI-PROJECT-SPEC.md` — Spécifications techniques et architecturales MOKILI
- `README.md` — Documentation générale du dépôt
