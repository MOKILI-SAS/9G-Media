import request from 'supertest'
import { describe, expect, it } from 'vitest'
import { createApp } from '../app.js'
import { JsonStore } from '../infra/jsonStore.js'
import { consoleMailer } from '../infra/mailer.js'
import type { Env } from '../infra/env.js'

const env: Env = {
  NODE_ENV: 'test',
  PORT: 4000,
  DB_DRIVER: 'file',
  FRONTEND_ORIGIN: 'http://localhost:5173',
  ADMIN_API_KEY: 'test-admin-key-ok',
  CONTACT_INBOX: 'contact@9gmedias.cd',
}

function testApp() {
  const store = new JsonStore()
  store.init()
  return createApp(store, consoleMailer, env)
}

describe('API smoke', () => {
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

  it('creates a booking, filters rubric, hides unpublished news', async () => {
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

    const news = await request(app).get('/api/v1/news')
    expect(news.status).toBe(200)
    const slugs = (news.body.data as Array<{ slug: string }>).map((n) => n.slug)
    expect(slugs).not.toContain('brouillon-interne-non-publie')
    expect(slugs).toContain('grille-9g-kasavubu')

    const recap = await request(app).get('/api/v1/news').query({ rubric: 'recap-semaine' })
    expect(recap.status).toBe(200)
    const recapSlugs = (recap.body.data as Array<{ rubric: string }>).map((n) => n.rubric)
    expect(recapSlugs.every((r) => r === 'recap-semaine')).toBe(true)
    expect(recapSlugs.length).toBeGreaterThan(0)
  })

  it('newsletter requires consent', async () => {
    const res = await request(testApp()).post('/api/v1/newsletter').send({
      email: 'hello@example.com',
    })
    expect(res.status).toBe(400)
  })
})
