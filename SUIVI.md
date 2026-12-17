# SUIVI.md — JOURNAL DES MODIFICATIONS MOKILI (9G MEDIA)

## 2026-09-11 — SESSION 1 : Audit Initial & Constitution MOKILI
- **Action :** Decouverte du framework central MOKILI a l'emplacement `C:\Users\MONYANYO\Desktop\MONYANYO\ENTREPRISE\MOKILI\FRAMEWORK`.
- **Analyse :** Inspection complete du repository 9G MEDIA (`frontend`, `backend`, `prisma`, `docker-compose`, `netlify.toml`).
- **Verifications techniques :**
  - Build Frontend : Succes (`npm run build --prefix frontend` via `cmd /c`).
  - Tests Backend : 4/4 tests reussis (`vitest run` via `cmd /c`).
- **Documents crees :**
  - `CLAUDE.md`
  - `PLAN.md`
  - `SUIVI.md`
  - `MOKILI-PROJECT-SPEC.md`

## 2026-09-14 — SESSION 2 : Conformite Visuelle Panafricaine, Correction Bugs & Isolation CMS
- **Conformite Photos Panafricaines :** Retrait de 100% des photos non-africaines/caucasiennes a travers le site public, le CMS et les presets media (`media.ts`, `EmissionsPage.tsx`, `community.ts`, `MediaManagerModal.tsx`).
- **Isolation du Back-office CMS :** Decouplage strict du layout public (le header et footer de la landing page ne s'affichent plus dans `/cms` et `/admin`). Integration d'un header et d'un footer Studio CMS dedies avec badge de statut.
- **Experience de Lecture & Header Recherche :**
  - Ajout d'une barre de recherche moderne et interactive dans le header (`Rechercher des videos, articles...`).
  - Correction du calcul du temps de lecture dynamique (`X min de lecture`).
  - Ajout du compteur de vues en temps reel, du bouton de partage direct et de la citation chapeau mise en valeur avec bordure d'accent.
- **Verifications Framework MOKILI :**
  - Build Frontend : Succes (`tsc --noEmit && vite build`, code 0).
  - Tests Unitaires & Integration : 4/4 Backend passes, 2/2 Frontend passes.

## 2026-09-15 — SESSION 3 : Finalisation UX, Charte 9G & Nettoyage
- **Charte Graphique :** Remplacement global de la couleur orange par le vert identitaire 9G MEDIA (`teal`).
- **Header & Navigation :**
  - Logo 9G MEDIA en texte pur blanc.
  - Reorganisation du menu (Articles apres Home, Renommage de 'TV & VOD' en 'Emissions').
  - Suppression de l'icone hamburger et retrait du lien CMS de la landing page (le dashboard n'est accessible que via l'URL directe `/cms`).
- **Contenus Video :** Remplacement des identifiants YouTube de test par des liens d'emissions valides.
- **Tests & Deploiement :** Succes des builds frontend et tests backend. Modifications commitees et poussees sur le depot (`master`).

## 2026-10-06 — SESSION 4 : Lots 5 & 6 (JWT Auth, API CRUD, UTF-8 & Analytics)
- **Nettoyage Encodage UTF-8 :** Correction des artefacts d'encodage sur l'ensemble du projet backend et `index.html`.
- **Authentification JWT (Lot 6) :**
  - Ajout du module JWT `backend/src/lib/jwt.ts` (`jsonwebtoken`).
  - Endpoint de connexion securise `POST /api/v1/admin/login`.
  - Middleware de verification du token Bearer sur toutes les routes admin.
- **Persistance CRUD CMS (Lot 5) :**
  - Extension de `storeTypes.ts`, `jsonStore.ts` et `prismaStore.ts` pour supporter la creation, mise a jour et suppression d'articles.
  - Sauvegarde en base reelle plutot qu'en localStorage sur le CMS.
  - Migration du schema Prisma : ajout des champs `youtubeUrl`, `imageUrl`, `views`, `clicks`.
- **Analytics Vues Reelles :** Endpoint `POST /api/v1/news/:slug/view` appele dynamiquement lors de la consultation d'un article.

## 2026-10-30 — SESSION 5 : Re-verification Approfondie Conformite Framework MOKILI
- **Audit de Conformite Framework :** Re-verification systematique par rapport aux standards MOKILI (MOKILI MASTER PROMPT V2.0, MOKILI TECH CORE V2.0, MOKILI WEB SEO QUALITY GATE V1.1).
- **Correctifs de Securite & Robustesse CMS :**
  - Correction de l'interpolation du header Authorization dans `frontend/src/shared/lib/api.ts` (passage de la chaine litterale `Bearer ${token}` a l'expression evaluee avec backticks).
  - Restauration de session CMS persistante avec re-injection automatique du token JWT dans axios (`setAuthToken`) au rechargement de la page.
  - Liaison du CMS aux reservations serveur : ajout de `adminFetchBookings()` interrogeant `GET /api/v1/admin/bookings` avec fallback local.
- **SEO & Indexabilite (Quality Gate SEO) :**
  - Ajout de `Disallow: /cms` et `Disallow: /admin` dans `frontend/public/robots.txt` pour exclure les pages privees d'administration des moteurs et robots IA.
  - Validation du balisage JSON-LD Schema.org (`NewsMediaOrganization`), meta tags Open Graph et Twitter Cards, et canonical URLs.
- **Environnement & Documentation :**
  - Mise a jour de `backend/.env.example` avec `JWT_SECRET`.
  - Nettoyage des encodages et mise a jour des statuts dans `PLAN.md` et `SUIVI.md`.
- **Validation Technique :**
  - Build Frontend (`tsc --noEmit && vite build`) : Succes (code 0).
  - Build Backend (`tsc -p tsconfig.json`) : Succes (code 0).
  - Tests Unitaires & Integration (`vitest`) : 4/4 Backend passes, 2/2 Frontend passes.

## 2026-10-31 — SESSION 6 : Unification de l'Hébergement sur VPS Hostinger (H03)
- **Décision Client Validée :** Hébergement unifié de 100% du projet (Frontend SPA + Backend API + MySQL) sur le VPS Hostinger.
- **Mise à jour Gouvernance :**
  - Actualisation de `CLAUDE.md`, `MOKILI-PROJECT-SPEC.md` et `PLAN.md` (Profil H03 VPS unifié).
- **Préparation des Fichiers Déploiement VPS :**
  - `deploy/nginx-hostinger.conf` : Configuration reverse-proxy Nginx avec sécurité, compression Gzip, cache et routage SPA.
  - `deploy/nineg-api.service` : Configuration Systemd pour le redémarrage et la résilience de l'API Node.js.
  - `deploy/deploy-hostinger.sh` : Script automatisé d'installation, migration et recompilation en production.
- **Serveurs de Développement & Liens :**
  - Démarrage concurrent de l'environnement de développement (`npm run dev`).
  - Validation du fonctionnement du Frontend (port 5173) et de l'API (port 4000).

## 2026-10-31 — SESSION 7 : Responsivité Multi-écrans & Correction Intégrale des Caractères Illisibles
- **Responsivité du Header (`Header.tsx`) :**
  - Élimination des collisions de navigation sur écrans intermédiaires (tablettes, ordinateurs portables, fenêtres réduites).
  - Bascule de la capsule de navigation centrale en mode responsive (`hidden lg:flex`).
  - Intégration d'un menu tiroir mobile / tablette (Drawer Slide-over) avec bouton hamburger, regroupant toute l'arborescence (Home, Articles, Émissions, Documentaires, Portraits, Services, Équipe, Contact, Langue, Connexion).
  - Bouton de connexion adaptatif (`whitespace-nowrap shrink-0`) empêchant le tronquage du texte ("CTER").
- **Dégagement du Titre sous le Header Fixe (`ArticleDetailPage.tsx`) :**
  - Ajout d'un espacement supérieur sécurisé (`pt-20 sm:pt-24`) sur `CoverPanel` pour garantir que le titre de l'article et le tag de rubrique ne soient plus tronqués sous le header fixe.
- **Éradication des Textes Illisibles et Mojibake :**
  - Nettoyage UTF-8 complet des textes corrompus dans `ArticleDetailPage.tsx` (Charte Déontologique, Partager sur vos réseaux, J'aime, puces séparatrices, modération, apostrophes et flèches).
  - Validation de l'encodage irréprochable sur l'ensemble des catalogues et composants.
- **Validation Build & Tests :**
  - Tests unitaires et d'intégration : 6/6 passés avec succès.
  - Compilation production (`npm run build`) : 100% validée sans erreur.

## 2026-10-31 — SESSION 8 : Refonte UX Newsroom du CMS, Synchronisation Temps Réel & Import Batch Emails
- **Synchronisation Directe CMS -> Site Public :**
  - Ajustement de `useStaticApi = rawBase === 'static'` et de l'URL de base dans `frontend/src/shared/lib/api.ts` pour garantir la persistance backend systématique en dev (proxy Vite port 4000) et en prod (Nginx Hostinger).
  - Invalidation dynamique du cache TanStack Query (`queryClient.invalidateQueries({ queryKey: ['news'] })` et `['news-item']`) lors de la création, modification et suppression d'articles, avec dispatch de l'événement `9g_news_updated`.
  - Toute modification dans le CMS prend effet immédiatement sur le site public sans rechargement de page.
- **Suppression Intégrale des Emojis & Élévation UX Newsroom :**
  - Remplacement de 100% des emojis infantilisants par des icônes vectorielles SVG épurées (style Bloomberg / Reuters / Ghost) : navigation par onglets, badges de statut, boutons d'action (Éditer, Supprimer, Voir), formulaires et alertes.
  - Suppression du sentiment de projet généré par IA pour une ergonomie de salle de rédaction professionnelle haut de gamme.
- **Gestionnaire Multimédia Direct (Sans Photothèque Superflue) :**
  - Élimination de l'ancien catalogue statique mocké au profit d'un sélecteur direct moderne (`MediaManagerModal.tsx`).
  - Clic direct sur l'image ou la vidéo pour ouvrir l'importateur : glisser-déposer de fichiers locaux (JPEG, PNG, WEBP), explorateur de fichiers ou saisie d'URL directe avec prévisualisation immédiate.
- **Responsivité Optimisée du Studio CMS :**
  - Conteneur de navigation horizontal fluide (`overflow-x-auto no-scrollbar`) pour un affichage irréprochable sur mobile et tablette.
  - Adaptation réactive des tableaux de données, des statistiques, du split-screen de rédaction et des fiches membres.
- **Importation en Masse de Bases d'Emails :**
  - Ajout du bouton "Importer une base" à côté de l'ajout manuel dans l'onglet Newsletter.
  - Modal d'importation supportant le glisser-déposer de fichiers (.csv, .txt, .json) ou le copier-coller de listes brutes.
  - Détection automatique, déduplication, validation syntaxique (`parseEmailsFromText` & `importSubscribersBatch`) et feedback en temps réel.
- **Validation Technique :**
  - Tests unitaires et d'intégration : 6/6 passés avec succès (`npm run test`).
  - Compilation production : validée avec succès (`npm run build`).

## 2026-12-14 — SESSION 9 : MySQL SQL Direct, Sécurité Env, Upload Serveur, Hero Dynamique & SEO 9gmedia.com
- **Base de Données MySQL & Requêtes SQL Directes (`backend/src/infra/mysqlStore.ts`, `backend/sql/schema.sql`) :**
  - Remplacement de Prisma dans le runtime par `MysqlSqlStore` utilisant `mysql2/promise` et des requêtes SQL préparées/paramétrées directes (`DB_DRIVER=mysql` par défaut dans `env.ts` et `.env.example`).
  - Création automatique des tables au démarrage (`Service`, `News`, `Booking`, `Subscriber`, `ContactMessage`, `User`, `Comment`, `ArticleLike`, `TeamMember`, `NewsletterCampaign`).
  - Correction de `JsonStore.init()` (`backend/src/infra/jsonStore.ts`) pour préserver les créations et modifications du CMS dans `runtime.json` lors des redémarrages.
- **Sécurité & API Backend :**
  - Suppression complète des mots de passe codés en dur dans `backend/src/modules/admin/router.ts` et suppression du fallback `JWT_SECRET` dans `env.ts` (vérification stricte `ADMIN_EMAIL` / `ADMIN_PASSWORD_HASH` ou `ADMIN_PASSWORD` / `ADMIN_API_KEY`).
  - Ajout de schémas Zod dédiés pour le CRUD articles, la gestion d'équipe, les statuts de réservations, l'import batch newsletter, les campagnes, l'inscription/connexion lecteur (`scrypt` + JWT) et les commentaires.
  - Exposition complète de `youtubeUrl`, `imageUrl`, `views`, `clicks`, `isPublished` dans `presentNews` (`backend/src/lib/presenters.ts`) et ajout de `emissions` et `documentaire` dans `rubricEnum`.
  - Nouvel endpoint sécurisé `POST /api/v1/admin/upload` avec vérification des signatures binaires (magic bytes) et stockage sur disque dans `backend/uploads/`.
- **Frontend — Hero Articles, Articles Récents, Émissions & Interactions Réelles :**
  - `Hero.tsx` : le carrousel Hero affiche désormais dynamiquement les articles marqués à la une (`isFeatured`), avec lien direct vers chaque article.
  - `HomePage.tsx` & `FeaturedNews.tsx` : la section 2 devient « Articles récents » (tri chronologique des dernières publications).
  - `EmissionsPage.tsx` : raccordé à l'API temps réel (`useQuery` + `fetchNews`) au lieu du catalogue statique.
  - `ArticleDetailPage.tsx`, `AuthModal.tsx`, `EquipePage.tsx`, `CmsDashboardPage.tsx` : synchronisation serveur réelle des vues, clics, likes, commentaires, comptes lecteurs, membres d'équipe, réservations, abonnés newsletter et statistiques réelles du CMS (suppression des formules simulées).
- **SEO & AI Search (`https://9gmedia.com`) :**
  - Mise à jour du domaine cible vers `https://9gmedia.com` dans `index.html`, `robots.txt`, `sitemap.xml`, `llms.txt` et `deploy/nginx-hostinger.conf`.
  - Génération dynamique du `/sitemap.xml` côté backend et hook `usePageSeo` pour les balises `canonical`, Open Graph et JSON-LD `NewsArticle` par page.

## 2026-12-14 — SESSION 10 : Préparation Mise en Ligne Hostinger VPS + GoDaddy (`dash.9gmedia.com`, `admin@9gmedia.com`) & Contrôle Final MOKILI
- **Sous-domaine Dashboard (`dash.9gmedia.com`) :**
  - Routage adaptatif dans `frontend/src/app/router.tsx` : l'accès via `dash.9gmedia.com` sert directement `CmsDashboardPage` à la racine `/` avec balise `<meta name="robots" content="noindex, nofollow">` et liens vers `https://9gmedia.com/`.
  - `frontend/.env.production` configuré avec `VITE_API_URL=` (requêtes `/api/v1` relatives proxifiées par Nginx sur le même domaine HTTPS).
  - Support multi-origines dans `backend/src/infra/env.ts` & `backend/src/app.ts` (`FRONTEND_ORIGIN=https://9gmedia.com,https://www.9gmedia.com,https://dash.9gmedia.com`) + `app.set('trust proxy', 1)` pour rate-limiting derrière Nginx.
- **Identifiant Admin CMS :**
  - Remplacement de `admin@9gmedias.cd` par `admin@9gmedia.com` dans `env.ts`, `.env.example`, les tests backend et `CmsDashboardPage.tsx`.
- **Configuration VPS Hostinger & GoDaddy :**
  - `deploy/nginx-hostinger.conf` : redirection `www.9gmedia.com` -> `9gmedia.com`, vhosts séparés `9gmedia.com` et `dash.9gmedia.com` (`X-Robots-Tag: noindex, nofollow`, `client_max_body_size 10M`).
  - `deploy/nineg-api.service` & `deploy/deploy-hostinger.sh` durcis (utilisateur non-root `www-data`, `LogsDirectory=9g-media`, health check).
  - Rédaction du guide pas-à-pas `deploy/HOSTINGER-GODADDY-DEPLOY.md` (DNS GoDaddy + VPS Ubuntu + MySQL 8 + Certbot HTTPS).
- **Contrôle Final Framework MOKILI :**
  - Vérification de l'artefact construit `frontend/dist` (aucun `localhost:4000` ni `netlify.app`), protection `.gitignore` des `.env`, build TypeScript/Vite 0 erreur et tests `7/7` passants.

## 2026-12-15 — SESSION 11 : Nettoyage Catalogue Fictif, Masquage E-mail Login & Purge CMS Globale
- **Suppression complète des articles fictifs :**
  - Remplacement de `"news": [...]` par `"news": []` dans `backend/data/catalog.json` (services conservés intacts) et nettoyage de `backend/data/runtime.json`.
  - Correction de `JsonStore.init()` (`backend/src/infra/jsonStore.ts`) pour conserver un tableau `news` volontairement vide (`[]`) entre les redémarrages sans ré-injecter d'exemples.
- **Purge globale CMS (`DELETE /api/v1/admin/news`) :**
  - Ajout de `deleteAllNews()` dans `DataStore` (`storeTypes.ts`), `JsonStore` et `MysqlSqlStore` (`DELETE FROM News`), exposé sur `DELETE /api/v1/admin/news` (`admin/router.ts`) et raccordé à un bouton confirmé « Tout effacer » dans l'onglet Articles de `CmsDashboardPage.tsx`.
- **Sécurité Login CMS & États Vides :**
  - Suppression de l'e-mail réel du média du placeholder de connexion (`adresse@domaine.com`) et du libellé par défaut dans `CmsDashboardPage.tsx`.
  - Ajout d'un état vide propre dans `HomePage.tsx` (Section 4 « Le Fil de l'Information ») lorsque aucun article n'est encore publié.
  - Adaptation des tests d'intégration `backend/src/__tests__/api.test.ts` sans dépendance aux anciens slugs fictifs.

## 2026-12-17 — SESSION 12 : Correction Médias Uploadés (`/api/v1/media`), Extraction Cover YouTube & Fiabilisation Sauvegarde CMS
- **Diffusion fiable des images uploadées (`9gmedia.com` & `dash.9gmedia.com`) :**
  - Ajout de la route sécurisée `GET /api/v1/media?f=<filename>` dans `backend/src/app.ts` et correction des règles Nginx (`location ^~ /api/`, `location ^~ /uploads/`, `location ^~ /assets/` dans `deploy/nginx-hostinger.conf`) afin d'éviter que le regex des extensions statiques (`.jpg`, `.png`, `.webp`) ne renvoie `404` sur `/uploads/`.
  - `resolveMediaUrl()` (`frontend/src/shared/lib/api.ts`) redirige désormais `/uploads/<fichier>` vers `/api/v1/media?f=<fichier>` pour afficher immédiatement les photos déjà enregistrées ainsi que les nouveaux uploads.
  - Compression/redimensionnement automatique côté client (`adminUploadImage`, timeout 60s) pour les photos mobiles > 1,2 Mo.
- **Extraction automatique & repli miniature YouTube :**
  - Création de `frontend/src/shared/lib/youtube.ts` (`extractYouTubeId`, `getYouTubeThumbnailUrl`) raccordé à `CmsDashboardPage.tsx`, `YouTubePlayer.tsx`, `ArticleCard.tsx`, `Hero.tsx`, `CoverPanel` (`Section.tsx`) et `ArticleDetailPage.tsx`, avec `onError` de secours.
  - Dans le CMS, coller un lien YouTube pré-remplit automatiquement sa miniature officielle (`i.ytimg.com`) comme cover si aucune photo personnalisée n'est définie (avec bouton dédié « Utiliser en cover »), et `Aperçu Public en Direct` rend désormais `<BodyText />` avec les images inline.
- **Fiabilisation enregistrement articles/émissions :**
  - Déduplication automatique des `slug` dans `MysqlSqlStore` et `JsonStore` (suppression des erreurs `ER_DUP_ENTRY` lors de titres identiques/proches).
  - Relèvement de la limite JSON Express à `1mb`, élargissement de `excerptFr`/`excerptEn` à `VARCHAR(512)` (avec migration `ALTER TABLE` sécurisée au boot), support de `null` pour effacer un média lors de la modification, verrou `isSavingArticle` et affichage détaillé des erreurs de validation.
