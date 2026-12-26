import 'server-only'
import { randomUUID } from 'node:crypto'
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { demoCanWrite } from './config'
import { DbError, type Db, type Match, type Table } from './db'
import { sampleData } from './sample'

type Row = Record<string, unknown>
type Data = Record<Table, Row[]>

export const demoFolder = path.join(/* turbopackIgnore: true */ process.cwd(), '.demo')
const file = path.join(demoFolder, 'data.json')

async function read(): Promise<Data> {
  if (demoCanWrite) {
    try {
      return JSON.parse(await readFile(file, 'utf8')) as Data
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
    }
  }
  return structuredClone(sampleData) as unknown as Data
}

// One change at a time, written to a temporary file first so a crash cannot corrupt the data.
let queue: Promise<unknown> = Promise.resolve()
function change<T>(edit: (data: Data) => T): Promise<T> {
  const run = queue.then(async () => {
    if (!demoCanWrite) throw new DbError('This is a sample site. Connect Supabase to save changes.')
    const data = await read()
    const result = edit(data)
    await mkdir(demoFolder, { recursive: true })
    await writeFile(`${file}.tmp`, JSON.stringify(data, null, 1))
    await rename(`${file}.tmp`, file)
    return result
  })
  queue = run.catch(() => undefined)
  return run
}

const matches = (row: Row, where: Match = {}) => Object.entries(where).every(([key, value]) => (row[key] ?? null) === value)

/** The rules the real database enforces, so demo mode refuses the same things. */
function check(data: Data) {
  for (const v of data.videos) {
    if (v.asset_id && !data.video_assets.some((a) => a.id === v.asset_id && a.status === 'ready')) throw new DbError('The film is not ready.', '23514')
    if (v.status === 'published' && (!v.asset_id || !v.alt_text)) throw new DbError('A published film needs a file and a description.', '23514')
  }
  for (const p of data.products) {
    if (p.category_id && !data.categories.some((c) => c.id === p.category_id)) throw new DbError('That category is still used by a product.', '23503')
    if (data.products.some((q) => q !== p && q.slug === p.slug)) throw new DbError('Already used.', '23505')
  }
  for (const c of data.categories) if (data.categories.some((d) => d !== c && d.name === c.name)) throw new DbError('Already used.', '23505')
}

export const demoDb: Db = {
  async list<T>(table: Table, { where, order, descending, limit }: Parameters<Db['list']>[1] = {}) {
    let rows = (await read())[table].filter((row) => matches(row, where))
    if (order) rows = rows.sort((a, b) => ((a[order] as number) < (b[order] as number) ? -1 : 1) * (descending ? -1 : 1))
    return rows.slice(0, limit) as T[]
  },
  insert<T>(table: Table, row: object) {
    return change((data) => {
      const full: Row = { id: randomUUID(), created_at: new Date().toISOString(), ...row }
      if (table === 'inquiries') {
        if (data.inquiries.some((i) => i.submission_id === full.submission_id)) throw new DbError('Already sent.', '23505')
        full.reference = Math.max(1000, ...data.inquiries.map((i) => Number(i.reference))) + 1
        full.status = 'new'
      }
      data[table].push(full)
      check(data)
      return full as T
    })
  },
  update(table, where, patch) {
    return change((data) => {
      const rows = data[table].filter((row) => matches(row, where))
      if (!rows.length) throw new DbError('Nothing was changed.', 'no-rows')
      rows.forEach((row) => Object.assign(row, patch))
      check(data)
    })
  },
  remove(table, where) {
    return change((data) => {
      const kept = data[table].filter((row) => !matches(row, where))
      if (kept.length === data[table].length) throw new DbError('Nothing was deleted.', 'no-rows')
      data[table] = kept
      check(data)
    })
  },
  saveContent(key, status, value) {
    return change((data) => {
      data.site_content = data.site_content.filter((row) => !(row.key === key && row.status === status))
      data.site_content.push({ key, status, value })
    })
  },
  reorderVideos(ids) {
    return change((data) => {
      const known = data.videos.map((v) => v.id).sort().join()
      if (known !== [...ids].sort().join()) throw new DbError('The list is out of date.', '40001')
      data.videos.forEach((v) => { v.display_order = ids.indexOf(v.id as string) + 1 })
    })
  },
}
