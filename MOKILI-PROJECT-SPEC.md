# MOKILI-PROJECT-SPEC.md — SPECIFICATION TECHNIQUE 9G MÉDIA

## 1. IDENTITÉ & OBJECTIF
- **Nom du projet :** 9G MÉDIA
- **Slogan :** Le média panafricain Kinshasa × Diaspora
- **Objectif :** Plateforme média d'information utile, mise en avant des talents et entrepreneurs africains/diaspora, hub de services (couverture d'événements, location plateau, partenariats, formation).
- **Public cible :** Diaspora africaine, acteurs économiques Kinshasa / Afrique, créateurs de contenu, institutions et entreprises.

---

## 2. CLASSIFICATION MOKILI
- **Profil MOKILI :** Media (Primary) + Vitrine + Web App (Secondary)
- **Niveau d'Architecture :** Niveau C (Frontend React + Backend API Node/Express)
- **Hébergement :** H01 (Netlify pour Frontend Statique/SPA) + H03 (VPS MOKILI pour API Node.js & Persistence)

---

## 3. ARCHITECTURE & STACK
- **Frontend :**
  - Framework : React 18 + Vite + TypeScript
  - Styling : Tailwind CSS + DaisyUI
  - Routing : React Router v6
  - Animation : Framer Motion
  - Forms : Formik + Yup
  - State Management : Zustand
  - Data Fetching : TanStack React Query + Axios
  - Internationalisation : i18next (FR / EN)
  - Interactivité Media & QR : `qrcode.react`, `html5-qrcode`

- **Backend :**
  - Runtime : Node.js 20+ / ESM
  - Framework : Express 4
  - Validation : Zod
  - ORM / Persistence : Prisma 6 + MySQL 8.0 / Dual-store JSON File (`DB_DRIVER=file` ou `mysql`)
  - Testing : Vitest + Supertest

---

## 4. MATRICE DES MODULES MOKILI
| Module | Statut | Rôle dans le projet |
|---|---|---|
| **Content / CMS** | ACTIVE | Rubriques d'actualités, articles, fiches de services |
| **Booking / Reservation** | ACTIVE | Demande de réservations plateau, devis couverture |
| **Contact / Lead** | ACTIVE | Formulaires de contact et abonnement Newsletter |
| **I18n** | ACTIVE | Support bilingue Français / Anglais |
| **Interactive Studio QR** | ACTIVE | Validation et scan QR code des plateaux |
| **Analytics / Metrics** | ACTIVE | Comptage des vues/clics par article et page |
| **Payments / Monetization** | NOT REQUIRED | Direct commercial quote model (pas de paiement direct) |
| **AI / Audio** | OPTIONAL | Synthèse vocale ou retranscription d'interviews (futur) |

---

## 5. INFRASTRUCTURE & SÉCURITÉ
- **Dev Mode :** Port API `4000`, Port Frontend `5173`.
- **Mode Persistence :** `DB_DRIVER=file` par défaut (zéro dépendance externe pour dev rapide) ou `DB_DRIVER=mysql` via Docker / Production VPS.
- **Sécurité :** En-têtes Helmet, Express Rate Limit, Masquage PII dans les logs admin, validation d'en-tête `x-admin-key`.
