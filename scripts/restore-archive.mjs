// Puts back the objects that were placed in the world before the courtyard reset.
// Stop the server first, then: node scripts/restore-archive.mjs   (sqlite worlds only)
import 'dotenv-flow/config'
import path from 'path'
import { fileURLToPath } from 'url'
import Database from 'better-sqlite3'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '../')
const db = new Database(path.join(root, process.env.WORLD || 'world', 'db.sqlite'), { fileMustExist: true })
const row = db.prepare("select data from archive where id = 'before-courtyard'").get()
if (!row) throw new Error('no archive found')
const { blueprints, entities } = JSON.parse(row.data)
const placed = entities.filter(e => JSON.parse(e.data).blueprint !== '$scene')
const add = table =>
  db.prepare(
    `insert or ignore into ${table} (id, data, createdAt, updatedAt) values (@id, @data, @createdAt, @updatedAt)`
  )
db.transaction(() => {
  for (const b of blueprints) if (b.id !== '$scene') add('blueprints').run(b)
  for (const e of placed) add('entities').run(e)
})()
console.log(`restored ${placed.length} objects`)
