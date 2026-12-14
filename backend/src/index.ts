import 'dotenv/config'
import { createApp } from './app.js'
import { loadEnv } from './infra/env.js'
import { JsonStore } from './infra/jsonStore.js'
import { consoleMailer } from './infra/mailer.js'
import { MysqlSqlStore } from './infra/mysqlStore.js'
import type { DataStore } from './infra/storeTypes.js'

async function main() {
  const env = loadEnv()
  let store: DataStore

  if (env.DB_DRIVER === 'mysql') {
    const mysqlStore = new MysqlSqlStore(env.DATABASE_URL!)
    await mysqlStore.init()
    store = mysqlStore
    console.log('[boot] MySQL 8 — requêtes SQL directes (mysql2)')
  } else {
    const jsonStore = new JsonStore()
    jsonStore.init()
    store = jsonStore
    console.log('[boot] file store — catalogue 9G MÉDIA (mode fichier local)')
  }

  const app = createApp(store, consoleMailer, env)
  app.listen(env.PORT, () => {
    console.log(`[boot] API http://localhost:${env.PORT}/api/v1/health`)
  })
}

main().catch((err: unknown) => {
  console.error('[boot] failed', err)
  process.exit(1)
})
