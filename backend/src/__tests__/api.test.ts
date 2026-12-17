import request from 'supertest'
import { describe, expect, it } from 'vitest'
import { createApp } from '../app.js'
import type { Env } from '../infra/env.js'
import { JsonStore } from '../infra/jsonStore.js'
import { consoleMailer } from '../infra/mailer.js'

const env: Env = {
  NODE_ENV: 'test',
  PORT: 4000,
  DB_DRIVER: 'file',
  FRONTEND_ORIGIN: 'http://localhost:5173',
  ADMIN_EMAIL: 'admin@9gmedia.com',
  ADMIN_PASSWORD: 'TestPassword9G!',
  ADMIN_API_KEY: 'test-admin-key-ok',
  JWT_SECRET: 'test-jwt-secret-must-be-at-least-16-chars',
  CONTACT_INBOX: 'contact@9gmedias.cd',
}

function testApp() {
  const store = new JsonStore()
  store.init()
  return createApp(store, consoleMailer, env)
}

describe('API smoke & security', () => {
  it('health returns ok', async () => {
    const res = await request(testApp()).get('/api/v1/health')
    expect(res.status).toBe(200)
    expect(res.body.status).toBe('ok')
    expect(res.body.db).toBe(true)
  })

  it('rejects invalid booking', async () => {
    const res = await request(testApp()).post('/api/v1/bookings').send({
      serviceSlug: 'couverture-evenements',
      fullName: 'A',
      email: 'not-an-email',
      country: 'FR',
      profile: 'diaspora',
      message: 'too short',
      consent: true,
    })
    expect(res.status).toBe(400)
    expect(res.body.code).toBe('VALIDATION_ERROR')
  })

  it('creates a booking, filters rubric, hides unpublished news, and cleans up with bulk delete', async () => {
    const app = testApp()
    const created = await request(app)
      .post('/api/v1/bookings')
      .send({
        serviceSlug: 'couverture-evenements',
        fullName: 'Marie Nkosi',
        email: `marie.nkosi.${Date.now()}@example.com`,
        country: 'France',
        profile: 'diaspora',
        message: 'Nous voulons une couverture du prochain lancement à Kinshasa, formats courts inclus.',
        consent: true,
      })
    expect(created.status).toBe(201)
    expect(created.body.reference).toMatch(/^9G-\d{8}-[A-F0-9]{4}$/)

    const loginRes = await request(app).post('/api/v1/admin/login').send({
      email: 'admin@9gmedia.com',
      password: 'TestPassword9G!',
    })
    const adminToken = loginRes.body.data.token as string

    const pubSlug = `pub-recap-${Date.now()}`
    const draftSlug = `draft-hidden-${Date.now()}`
    const pubRes = await request(app)
      .post('/api/v1/admin/news')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        slug: pubSlug,
        rubric: 'recap-semaine',
        titleFr: 'Récap réel Kinshasa',
        excerptFr: 'Extrait réel',
        bodyFr: 'Contenu vérifié pour test publication.',
        isPublished: true,
      })
    expect(pubRes.status).toBe(201)

    const draftRes = await request(app)
      .post('/api/v1/admin/news')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        slug: draftSlug,
        rubric: 'articles',
        titleFr: 'Brouillon test',
        excerptFr: 'Extrait brouillon',
        bodyFr: 'Contenu non publié.',
        isPublished: false,
      })
    expect(draftRes.status).toBe(201)

    const news = await request(app).get('/api/v1/news')
    expect(news.status).toBe(200)
    const slugs = (news.body.data as Array<{ slug: string }>).map((n) => n.slug)
    expect(slugs).toContain(pubSlug)
    expect(slugs).not.toContain(draftSlug)

    const recap = await request(app).get('/api/v1/news').query({ rubric: 'recap-semaine' })
    expect(recap.status).toBe(200)
    const recapRows = recap.body.data as Array<{ rubric: string; slug: string }>
    expect(recapRows.some((n) => n.slug === pubSlug)).toBe(true)
    expect(recapRows.every((n) => n.rubric === 'recap-semaine')).toBe(true)

    const bulkDel = await request(app)
      .delete('/api/v1/admin/news')
      .set('Authorization', `Bearer ${adminToken}`)
    expect(bulkDel.status).toBe(200)
    expect(bulkDel.body.data.deletedCount).toBeGreaterThanOrEqual(2)
  })

  it('enforces admin login strictly from env and persists CMS CRUD + reader comments/likes', async () => {
    const app = testApp()
    const badLogin = await request(app).post('/api/v1/admin/login').send({
      email: 'random@example.com',
      password: 'admin123',
    })
    expect(badLogin.status).toBe(401)

    const goodLogin = await request(app).post('/api/v1/admin/login').send({
      email: 'admin@9gmedia.com',
      password: 'TestPassword9G!',
    })
    expect(goodLogin.status).toBe(200)
    const adminToken = goodLogin.body.data.token as string
    expect(adminToken).toBeTruthy()

    const uniqueSlug = `test-article-${Date.now()}`
    const createdNews = await request(app)
      .post('/api/v1/admin/news')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        slug: uniqueSlug,
        rubric: 'emissions',
        titleFr: 'Test Émission 9G',
        excerptFr: 'Extrait test',
        bodyFr: 'Contenu complet de test pour vérification API.',
        youtubeUrl: 'https://www.youtube.com/watch?v=0l2M_k38L5Y',
        imageUrl: '/hero/hero-1.jpg',
        isFeatured: true,
        isPublished: true,
      })
    expect(createdNews.status).toBe(201)

    const publicItem = await request(app).get(`/api/v1/news/${uniqueSlug}`)
    expect(publicItem.status).toBe(200)
    expect(publicItem.body.data.youtubeUrl).toBe('https://www.youtube.com/watch?v=0l2M_k38L5Y')
    expect(publicItem.body.data.imageUrl).toBe('/hero/hero-1.jpg')

    await request(app).post(`/api/v1/news/${uniqueSlug}/view`)
    const viewedItem = await request(app).get(`/api/v1/news/${uniqueSlug}`)
    expect(viewedItem.body.data.views).toBeGreaterThanOrEqual(1)

    const reg = await request(app)
      .post('/api/v1/auth/register')
      .send({
        name: 'Lecteur Test',
        email: `lecteur.${Date.now()}@example.com`,
        password: 'password123',
      })
    expect(reg.status).toBe(201)
    const userToken = reg.body.data.token as string

    const commentRes = await request(app)
      .post(`/api/v1/news/${uniqueSlug}/comments`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ content: 'Très belle initiative depuis Kinshasa !' })
    expect(commentRes.status).toBe(201)

    const sitemap = await request(app).get('/sitemap.xml')
    expect(sitemap.status).toBe(200)
    expect(sitemap.text).toContain(`https://9gmedia.com/lire/${uniqueSlug}`)

    // Clean up test article so runtime.json stays tidy
    await request(app)
      .delete(`/api/v1/admin/news/${createdNews.body.data.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
  })

  it('newsletter requires consent', async () => {
    const res = await request(testApp()).post('/api/v1/newsletter').send({
      email: 'hello@example.com',
    })
    expect(res.status).toBe(400)
  })

  it('uploads media via /api/v1/media, deduplicates duplicate slugs, and clears optional media on update', async () => {
    const app = testApp()
    const loginRes = await request(app).post('/api/v1/admin/login').send({
      email: 'admin@9gmedia.com',
      password: 'TestPassword9G!',
    })
    const adminToken = loginRes.body.data.token as string

    const png1x1Base64 =
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII='
    const uploadRes = await request(app)
      .post('/api/v1/admin/upload')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        filename: 'cover.png',
        contentType: 'image/png',
        dataBase64: png1x1Base64,
      })
    expect(uploadRes.status).toBe(201)
    expect(uploadRes.body.data.url).toMatch(/^\/api\/v1\/media\?f=/)

    const mediaRes = await request(app).get(uploadRes.body.data.url)
    expect(mediaRes.status).toBe(200)
    expect(mediaRes.headers['content-type']).toContain('image/png')

    const sharedSlug = `emission-test-${Date.now()}`
    const first = await request(app)
      .post('/api/v1/admin/news')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        slug: sharedSlug,
        rubric: 'emissions',
        titleFr: 'Émission Duplicate Test',
        bodyFr: 'Contenu court.',
        youtubeUrl: 'https://youtu.be/EAZneYwRSSE?si=NdusLBMPFHFl4Kpy',
        imageUrl: uploadRes.body.data.url,
        isPublished: true,
      })
    expect(first.status).toBe(201)

    const second = await request(app)
      .post('/api/v1/admin/news')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        slug: sharedSlug,
        rubric: 'emissions',
        titleFr: 'Émission Duplicate Test',
        bodyFr: 'Deuxième publication même titre.',
        isPublished: true,
      })
    expect(second.status).toBe(201)
    expect(second.body.data.slug).not.toBe(first.body.data.slug)

    const cleared = await request(app)
      .put(`/api/v1/admin/news/${first.body.data.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        youtubeUrl: null,
        imageUrl: null,
      })
    expect(cleared.status).toBe(200)
    expect(cleared.body.data.youtubeUrl).toBeNull()
    expect(cleared.body.data.imageUrl).toBeNull()

    await request(app).delete('/api/v1/admin/news').set('Authorization', `Bearer ${adminToken}`)
  })
})
