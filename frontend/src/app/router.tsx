import { createBrowserRouter } from 'react-router-dom'
import { SiteLayout } from '../features/layout/SiteLayout'
import { ArticleDetailPage } from '../pages/ArticleDetailPage'
import { BookingConfirmationPage } from '../pages/BookingConfirmationPage'
import { HomePage } from '../pages/HomePage'
import { RubricPage } from '../pages/RubricPage'
import { ScanPage } from '../pages/ScanPage'
import { ServiceDetailPage } from '../pages/ServiceDetailPage'
import { ServicesPage } from '../pages/ServicesPage'
import { SearchPage } from '../pages/SearchPage'
import { EquipePage } from '../pages/EquipePage'
import { EmissionsPage } from '../pages/EmissionsPage'
import { ContactPage, LegalPage, MissionPage, NotFoundPage, ParticiperPage, PrivacyPage } from '../pages/StaticPages'
import { CmsDashboardPage } from '../pages/CmsDashboardPage'

const isDashSubdomain =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'dash.9gmedia.com' || window.location.hostname.startsWith('dash.'))

export const router = createBrowserRouter(
  isDashSubdomain
    ? [
        { path: '/', element: <CmsDashboardPage /> },
        { path: '/cms', element: <CmsDashboardPage /> },
        { path: '/admin', element: <CmsDashboardPage /> },
        { path: '*', element: <CmsDashboardPage /> },
      ]
    : [
        {
          path: '/',
          element: <SiteLayout />,
          children: [
            { index: true, element: <HomePage /> },
            { path: 'articles', element: <RubricPage rubric="articles" /> },
            { path: 'emissions', element: <EmissionsPage /> },
            { path: 'documentaire', element: <RubricPage rubric="decouverte" /> },
            { path: 'decouverte', element: <RubricPage rubric="decouverte" /> },
            { path: 'recapitulatif', element: <RubricPage rubric="recap-semaine" /> },
            { path: 'tasizomo', element: <RubricPage rubric="tasizomo" /> },
            { path: 'ntoki-ya-kongo', element: <RubricPage rubric="ntoki-ya-kongo" /> },
            { path: 'sujet-du-week-end', element: <RubricPage rubric="sujet-weekend" /> },
            { path: 'portrait', element: <RubricPage rubric="portrait" /> },
            { path: 'plateau-des-jeunes', element: <RubricPage rubric="plateau-jeunes" /> },
            { path: 'services', element: <ServicesPage /> },
            { path: 'services/:slug', element: <ServiceDetailPage /> },
            { path: 'equipe', element: <EquipePage /> },
            { path: 'recherche', element: <SearchPage /> },
            { path: 'lire/:slug', element: <ArticleDetailPage /> },
            { path: 'mission', element: <MissionPage /> },
            { path: 'participer', element: <ParticiperPage /> },
            { path: 'contact', element: <ContactPage /> },
            { path: 'booking/confirmation/:reference', element: <BookingConfirmationPage /> },
            { path: 'studio/scan', element: <ScanPage /> },
            { path: 'mentions-legales', element: <LegalPage /> },
            { path: 'confidentialite', element: <PrivacyPage /> },
            { path: '*', element: <NotFoundPage /> },
          ],
        },
        {
          path: '/cms',
          element: <CmsDashboardPage />,
        },
        {
          path: '/admin',
          element: <CmsDashboardPage />,
        },
      ],
)
