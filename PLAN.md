# PLAN.md â€” FEUILLE DE ROUTE & LOTS MOKILI (9G MÃ‰DIA)

## LOT 0 â€” Audit initial & Constitution MOKILI (EN COURS)
- **Objectif :** Analyse exhaustive du dÃ©pÃ´t, classification MOKILI, crÃ©ation des documents de pilotage sans modification du code applicatif.
- **Fichiers concernÃ©s :** `CLAUDE.md`, `PLAN.md`, `SUIVI.md`, `MOKILI-PROJECT-SPEC.md`, `.mokili/config`
- **Statut :** COMPLÃ‰TÃ‰

---

## LOT 1 â€” SÃ©curitÃ© & StabilitÃ© de l'API
- **Objectif :** Renforcer la validation des clÃ©s d'administration, la protection CSRF/CORS, la limitation de dÃ©bit (rate limiting) et la gestion d'erreurs sÃ©curisÃ©e.
- **Fichiers concernÃ©s :** `backend/src/infra/env.ts`, `backend/src/modules/admin/router.ts`, `backend/src/app.ts`
- **Statut :** COMPLÃ‰TÃ‰

---

## LOT 2 â€” Dashboard CMS & Analytique Ã‰ditoriale No-Code
- **Objectif :** CrÃ©er une interface d'administration interactive (Dashboard CMS) accessible aux non-dÃ©veloppeurs pour la gestion d'articles, le suivi des demandes de rÃ©servation, et la visualisation des statistiques/analytiques (nombre de clics par page et article).
- **Fichiers concernÃ©s :** `frontend/src/pages/CmsDashboardPage.tsx`, `frontend/src/app/router.tsx`, `backend/src/modules/analytics/router.ts`
- **Statut :** EN COURS / ACHEVÃ‰ (UI + Local Storage)

---

## LOT 3 â€” Optimisation du Double-Store (Prisma MySQL & JSON Fallback)
- **Objectif :** Garantir la cohÃ©rence parfaite du stockage sans perte de donnÃ©es lors du basculement `DB_DRIVER=file` <-> `DB_DRIVER=mysql`.
- **Fichiers concernÃ©s :** `backend/src/infra/jsonStore.ts`, `backend/src/infra/prismaStore.ts`
- **Statut :** PLANIFIÃ‰

---

## LOT 4 â€” Standardisation VPS MOKILI V2 (H03 Deployment Ready)
- **Objectif :** PrÃ©parer la configuration Systemd, Nginx reverse-proxy, SSL Certbot, et scripts de sauvegarde automatique selon le standard `MOKILI-VPS-SECURITY-DEPLOYMENT-V2.md`.
- **Fichiers concernÃ©s :** `deploy/nginx.conf`, `deploy/nineg-api.service`, `deploy/backup.sh`
- **Statut :** PLANIFIÃ‰

