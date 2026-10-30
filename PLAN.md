# PLAN.md — FEUILLE DE ROUTE & LOTS MOKILI (9G MEDIA)

## LOT 0 — Audit initial & Constitution MOKILI
- **Objectif :** Analyse exhaustive du depot, classification MOKILI, creation des documents de pilotage sans modification du code applicatif.
- **Fichiers concernes :** `CLAUDE.md`, `PLAN.md`, `SUIVI.md`, `MOKILI-PROJECT-SPEC.md`, `.mokili/config`
- **Statut :** COMPLETE

---

## LOT 1 — Securite & Stabilite de l'API
- **Objectif :** Renforcer la validation des cles d'administration, la protection CSRF/CORS, la limitation de debit (rate limiting express) et la gestion d'erreurs securisee avec Zod.
- **Fichiers concernes :** `backend/src/infra/env.ts`, `backend/src/modules/admin/router.ts`, `backend/src/app.ts`
- **Statut :** COMPLETE

---

## LOT 2 — Dashboard CMS & Analytique Editoriale
- **Objectif :** Creer une interface d'administration interactive (Dashboard CMS) accessible a la redaction pour la gestion des articles, le suivi des demandes de reservation, et la visualisation des statistiques/analytiques (vues et clics).
- **Fichiers concernes :** `frontend/src/pages/CmsDashboardPage.tsx`, `frontend/src/app/router.tsx`
- **Statut :** COMPLETE

---

## LOT 3 — Optimisation du Double-Store (Prisma MySQL & JSON Fallback)
- **Objectif :** Garantir la coherence parfaite du stockage sans perte de donnees lors du basculement `DB_DRIVER=file` <-> `DB_DRIVER=mysql`. Nettoyage des encodages UTF-8.
- **Fichiers concernes :** `backend/src/infra/jsonStore.ts`, `backend/src/infra/prismaStore.ts`, `backend/src/infra/storeTypes.ts`
- **Statut :** COMPLETE

---

## LOT 4 — Standardisation VPS MOKILI V2 (H03 Hostinger Deployment Ready)
- **Objectif :** Preparer la configuration unifiee sur VPS Hostinger (Nginx reverse-proxy servant le frontend SPA buildé et routant l'API vers Node.js Express, Systemd/PM2, MySQL 8).
- **Fichiers concernes :** `deploy/nginx-hostinger.conf`, `deploy/nineg-api.service`, `docker-compose.yml`, `backend/.env.example`
- **Statut :** PRET POUR DEPLOIEMENT HOSTINGER

---

## LOT 5 — CMS ↔ Base de donnees (CRUD Articles & Analytics)
- **Objectif :** Interconnexion complete du CMS avec l'API Node.js pour creer, editer et supprimer des articles en base, ainsi que l'incrementation en temps reel du compteur de vues d'articles (`POST /api/v1/news/:slug/view`).
- **Fichiers concernes :** `frontend/src/shared/lib/api.ts`, `frontend/src/pages/CmsDashboardPage.tsx`, `frontend/src/pages/ArticleDetailPage.tsx`, `backend/src/modules/news/router.ts`
- **Statut :** COMPLETE

---

## LOT 6 — Authentification JWT Admin
- **Objectif :** Protection securisee de l'espace CMS par jeton JWT emis par le backend (`POST /api/v1/admin/login`) avec validation middleware Bearer sur toutes les routes d'administration.
- **Fichiers concernes :** `backend/src/lib/jwt.ts`, `backend/src/modules/admin/router.ts`, `frontend/src/shared/lib/api.ts`, `frontend/src/pages/CmsDashboardPage.tsx`
- **Statut :** COMPLETE
