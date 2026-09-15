# PLAN.md — FEUILLE DE ROUTE & LOTS MOKILI (9G MÉDIA)

## LOT 0 — Audit initial & Constitution MOKILI (EN COURS)
- **Objectif :** Analyse exhaustive du dépôt, classification MOKILI, création des documents de pilotage sans modification du code applicatif.
- **Fichiers concernés :** `CLAUDE.md`, `PLAN.md`, `SUIVI.md`, `MOKILI-PROJECT-SPEC.md`, `.mokili/config`
- **Statut :** COMPLÉTÉ

---

## LOT 1 — Sécurité & Stabilité de l'API
- **Objectif :** Renforcer la validation des clés d'administration, la protection CSRF/CORS, la limitation de débit (rate limiting) et la gestion d'erreurs sécurisée.
- **Fichiers concernés :** `backend/src/infra/env.ts`, `backend/src/modules/admin/router.ts`, `backend/src/app.ts`
- **Statut :** COMPLÉTÉ

---

## LOT 2 — Dashboard CMS & Analytique Éditoriale No-Code
- **Objectif :** Créer une interface d'administration interactive (Dashboard CMS) accessible aux non-développeurs pour la gestion d'articles, le suivi des demandes de réservation, et la visualisation des statistiques/analytiques (nombre de clics par page et article).
- **Fichiers concernés :** `frontend/src/pages/CmsDashboardPage.tsx`, `frontend/src/app/router.tsx`, `backend/src/modules/analytics/router.ts`
- **Statut :** EN COURS / ACHEVÉ (UI + Local Storage)

---

## LOT 3 — Optimisation du Double-Store (Prisma MySQL & JSON Fallback)
- **Objectif :** Garantir la cohérence parfaite du stockage sans perte de données lors du basculement `DB_DRIVER=file` <-> `DB_DRIVER=mysql`.
- **Fichiers concernés :** `backend/src/infra/jsonStore.ts`, `backend/src/infra/prismaStore.ts`
- **Statut :** PLANIFIÉ

---

## LOT 4 — Standardisation VPS MOKILI V2 (H03 Deployment Ready)
- **Objectif :** Préparer la configuration Systemd, Nginx reverse-proxy, SSL Certbot, et scripts de sauvegarde automatique selon le standard `MOKILI-VPS-SECURITY-DEPLOYMENT-V2.md`.
- **Fichiers concernés :** `deploy/nginx.conf`, `deploy/nineg-api.service`, `deploy/backup.sh`
- **Statut :** PLANIFIÉ
