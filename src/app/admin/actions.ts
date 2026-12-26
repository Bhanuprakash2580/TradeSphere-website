'use server'

import { randomUUID } from 'node:crypto'
import { unlink } from 'node:fs/promises'
import path from 'node:path'
import { revalidatePath, updateTag } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { endSession, NotOwner, requireOwner, startDemoSession } from '@/lib/auth'
import { cloudId, deleteUpload, signUpload, verifyUpload } from '@/lib/cloudinary'
import { hasCloudinary, isDemo } from '@/lib/config'
import { CONTENT, textToPairs, type ContentKey } from '@/lib/content'
import { DbError, one, type Db } from '@/lib/db'
import { demoFolder } from '@/lib/db-demo'
import { checkFile, LIMITS, type UploadKind } from '@/lib/limits'
import { PORTS } from '@/lib/ports'
import { SITE_TAG } from '@/lib/site'
import { sessionClient } from '@/lib/supabase/clients'
import type { Asset, ContentRow, GalleryItem, Product, Result, Video } from '@/lib/types'

/*
 * Every function exported here can be called by anyone on the internet, whatever the
 * page shows. So each one goes through owner(), which checks who is calling first.
 */

class Refused extends Error {}

function explain(error: unknown): string {
  if (error instanceof Refused || error instanceof NotOwner) return error.message
  if (error instanceof z.ZodError) return error.issues[0].message
  if (error instanceof DbError) {
    if (error.code === '40001') return 'The list changed in another window. Reload the page and try again.'
    if (error.code === '23505') return 'That name or address is already in use.'
    if (error.code === '23503' || error.code === '23001') return 'This is still in use, so it cannot be deleted.'
    if (error.code === 'no-rows') return 'Nothing was changed. It may have been deleted, or your session may have ended.'
    if (isDemo) return error.message
  }
  console.error('Dashboard action failed:', error instanceof Error ? error.message : error)
  return 'That did not work. Nothing was changed. Try again in a moment.'
}

async function owner(work: (db: Db) => Promise<Result | string>): Promise<Result> {
  try {
    const result = await work(await requireOwner())
    updateTag(SITE_TAG) // visitors see the change at once
    revalidatePath('/', 'layout')
    return typeof result === 'string' ? { ok: true, message: result } : result
  } catch (error) {
    return { ok: false, message: explain(error) }
  }
}

const text = (max: number, label: string) => z.string().trim().max(max, `${label}: keep this under ${max} characters.`)
const required = (max: number, label: string) => text(max, label).min(1, `${label} is needed.`)
const orNull = (v: string) => v || null
const uuid = z.uuid('That item was not found.')
const status = z.enum(['draft', 'published'])
const fields = (form: FormData) => Object.fromEntries([...form.entries()].filter(([, v]) => typeof v === 'string')) as Record<string, string>

// ------------------------------------------------------------------ sign in

export async function signIn(form: FormData): Promise<Result> {
  if (isDemo) {
    if (!(await startDemoSession())) return { ok: false, message: 'The demo dashboard opens only at localhost on your own computer.' }
  } else {
    const wrong = { ok: false, message: 'That email and password do not match the owner account.' }
    const input = z.object({ email: z.email(), password: z.string().min(1) }).safeParse(fields(form))
    if (!input.success) return wrong
    const client = await sessionClient()
    const { error } = await client.auth.signInWithPassword(input.data)
    if (error) return wrong
    const { data: yes } = await client.rpc('am_i_owner')
    if (yes !== true) { await client.auth.signOut(); return wrong }
  }
  redirect('/admin')
}

export async function signOut() {
  await endSession()
  redirect('/admin/login')
}

// ------------------------------------------------------------------ uploads

export type UploadTicket = { ok: true; id: string; url: string; fields: Record<string, string> | null } | { ok: false; message: string }

/** Step 1: the server picks the file's address and signs exactly one upload to it. */
export async function startUpload(kind: UploadKind, file: { type: string; size: number }): Promise<UploadTicket> {
  try {
    const db = await requireOwner()
    if (kind !== 'film' && kind !== 'photo') throw new Refused('Choose a film or a photo.')
    const problem = checkFile(kind, file)
    if (problem) throw new Refused(problem)
    await clearUnusedFilms(db).catch(() => {}) // tidying must never block an upload
    const id = randomUUID()
    if (isDemo) {
      const extension = (LIMITS[kind].types as Record<string, string>)[file.type]
      if (kind === 'film') await db.insert('video_assets', { id, public_id: `/demo-media/${id}.${extension}`, status: 'uploading' })
      return { ok: true, id, url: `/api/demo-upload?kind=${kind}&id=${id}`, fields: null }
    }
    if (!hasCloudinary) throw new Refused('Uploads need a Cloudinary account. Add its keys to the settings first.')
    const publicId = cloudId(kind, id)
    if (kind === 'film') await db.insert('video_assets', { id, public_id: publicId, status: 'uploading' })
    return { ok: true, id, ...signUpload(kind, publicId) }
  } catch (error) {
    return { ok: false, message: explain(error) }
  }
}

/** Step 2: the server checks what really arrived. The browser sends only the ID and, in demo mode, the type. */
export async function finishUpload(kind: UploadKind, rawId: string, type: string): Promise<{ ok: true; value: string } | { ok: false; message: string }> {
  try {
    const db = await requireOwner()
    const id = uuid.parse(rawId)
    if (kind !== 'film' && kind !== 'photo') throw new Refused('Choose a film or a photo.')
    if (isDemo) {
      if (kind === 'film') { await db.update('video_assets', { id, status: 'uploading' }, { status: 'ready' }); return { ok: true, value: id } }
      const extension = (LIMITS.photo.types as Record<string, string>)[type]
      if (!extension) throw new Refused('Choose a JPG, PNG or WebP photo.')
      return { ok: true, value: `/demo-media/${id}.${extension}` }
    }
    const publicId = cloudId(kind, id)
    const { problem, details } = await verifyUpload(kind, publicId)
    if (problem) {
      if (kind === 'film') await db.update('video_assets', { id }, { status: 'failed' })
      await deleteUpload(kind, publicId)
      throw new Refused(problem)
    }
    if (kind === 'film') await db.update('video_assets', { id, status: 'uploading' }, { status: 'ready', ...details })
    return { ok: true, value: kind === 'film' ? id : publicId }
  } catch (error) {
    return { ok: false, message: explain(error) }
  }
}

async function deleteFile(kind: UploadKind, publicId: string | null) {
  if (!publicId || publicId.startsWith('/media/')) return // samples stay
  if (publicId.startsWith('/demo-media/')) {
    await unlink(path.join(demoFolder, 'uploads', path.basename(publicId))).catch(() => {})
  } else await deleteUpload(kind, publicId)
}

/** Removes an uploaded film nobody uses. The row goes last, so a failed attempt can be repeated. */
async function deleteFilmFile(db: Db, assetId: string) {
  if (await one<Video>(db, 'videos', { asset_id: assetId })) return
  const asset = await one<Asset>(db, 'video_assets', { id: assetId })
  if (!asset) return
  const inGallery = await one<GalleryItem>(db, 'gallery_items', { public_id: asset.public_id })
  if (inGallery) return
  await deleteFile('film', asset.public_id)
  await db.remove('video_assets', { id: assetId })
}

async function deletePhotoFile(db: Db, publicId: string | null) {
  if (!publicId) return
  const used = (await one(db, 'videos', { poster_public_id: publicId })) ?? (await one(db, 'products', { image_public_id: publicId })) ?? (await one(db, 'gallery_items', { public_id: publicId }))
  if (!used) await deleteFile('photo', publicId)
}

/** Cancelled and forgotten uploads, once they are a day old. */
async function clearUnusedFilms(db: Db) {
  const [assets, videos] = await Promise.all([db.list<Asset>('video_assets'), db.list<Video>('videos')])
  const yesterday = Date.now() - 86_400_000
  for (const asset of assets) {
    if (Date.parse(asset.created_at) < yesterday && !videos.some((v) => v.asset_id === asset.id)) await deleteFilmFile(db, asset.id)
  }
}

const tidy = (job: Promise<unknown>) => job.catch((error) => console.error('Clean-up will be retried later:', error instanceof Error ? error.message : error))

/** A photo address must be one this site handed out, not any address a form sends. */
async function photoId(value: string, current: string | null = null) {
  if (!value || value === current) return value || null
  const mine = isDemo ? /^\/demo-media\/[0-9a-f-]{36}\.(jpg|png|webp)$/ : new RegExp(`^${cloudId('photo', '[0-9a-f-]{36}')}$`)
  if (!mine.test(value)) throw new Refused('Upload the photo again.')
  return value
}

// -------------------------------------------------------------------- films

const link = text(200, 'Button link').regex(/^(\/(?![/\\]).*)?$/, 'The button link must be a page on this site, such as /products.')

export async function saveFilm(form: FormData): Promise<Result> {
  return owner(async (db) => {
    const input = z.object({
      id: z.union([z.literal(''), uuid]), title: required(80, 'Heading'), description: text(240, 'Description'), alt_text: text(240, 'What the film shows'),
      cta_label: text(40, 'Button text'), cta_href: link, asset_id: z.union([z.literal(''), uuid]), poster_public_id: text(300, 'Thumbnail'), publish: z.string().optional(),
    }).parse(fields(form))
    const { id, publish, ...row } = input
    const before = id ? await one<Video>(db, 'videos', { id }) : null
    if (id && !before) throw new Refused('That film was not found.')
    if (Boolean(row.cta_label) !== Boolean(row.cta_href)) throw new Refused('Fill in both the button text and its link, or leave both empty.')
    if (!row.asset_id) throw new Refused('Upload a film first.')
    const next = publish ? 'published' : before?.status ?? 'draft'
    if (next === 'published' && !row.alt_text) throw new Refused('Describe what the film shows. Blind visitors hear this instead of seeing the film.')
    const patch = { ...row, poster_public_id: await photoId(row.poster_public_id, before?.poster_public_id), status: next }
    if (before) {
      // One update switches the film, so the site never points at a half-finished upload.
      await db.update('videos', { id }, patch)
      if (before.asset_id && before.asset_id !== row.asset_id) await tidy(deleteFilmFile(db, before.asset_id))
      if (before.poster_public_id !== patch.poster_public_id) await tidy(deletePhotoFile(db, before.poster_public_id))
      return next === 'published' ? 'Saved. The change is live.' : 'Saved as a draft.'
    }
    const last = (await db.list<Video>('videos', { order: 'display_order', descending: true, limit: 1 }))[0]
    const made = await db.insert<Video>('videos', { ...patch, display_order: (last?.display_order ?? 0) + 1 })
    return { ok: true, message: next === 'published' ? 'Published. The film is live.' : 'Saved as a draft.', id: made.id }
  })
}

export async function setFilmStatus(id: string, next: string): Promise<Result> {
  return owner(async (db) => {
    const film = await one<Video>(db, 'videos', { id: uuid.parse(id) })
    if (!film) throw new Refused('That film was not found.')
    const to = status.parse(next)
    if (to === 'published' && (!film.asset_id || !film.alt_text)) throw new Refused('Open this film and add the missing file or description first.')
    await db.update('videos', { id }, { status: to })
    return to === 'published' ? `“${film.title}” is live.` : `“${film.title}” is hidden from visitors.`
  })
}

export async function reorderFilms(ids: string[]): Promise<Result> {
  return owner(async (db) => { await db.reorderVideos(z.array(uuid).max(200).parse(ids)); return 'New order saved.' })
}

export async function deleteFilm(id: string): Promise<Result> {
  return owner(async (db) => {
    const film = await one<Video>(db, 'videos', { id: uuid.parse(id) })
    if (!film) throw new Refused('That film was already deleted.')
    await db.remove('videos', { id })
    if (film.asset_id) await tidy(deleteFilmFile(db, film.asset_id))
    await tidy(deletePhotoFile(db, film.poster_public_id))
    return `“${film.title}” was deleted.`
  })
}

// ----------------------------------------------------- products and categories

export async function saveProduct(form: FormData): Promise<Result> {
  return owner(async (db) => {
    const input = z.object({
      id: z.union([z.literal(''), uuid]), name: required(120, 'Name'), slug: text(120, 'Web address').toLowerCase(), category_id: z.union([z.literal(''), uuid]), summary: text(300, 'Summary'),
      origin_country: text(80, 'Origin'), hs_code: text(12, 'HS code').transform((v) => v.replace(/[.\s]/g, '')).pipe(z.string().regex(/^(\d{6,10})?$/, 'An HS code has 6 to 10 digits.')),
      min_order: text(80, 'Minimum order'), packaging: text(160, 'Packing'), specifications: text(4000, 'Specifications'), image_public_id: text(300, 'Photo'), image_alt: text(240, 'What the photo shows'),
      display_order: z.coerce.number('Position must be a number.').int().min(0).max(9999), publish: z.string().optional(), unpublish: z.string().optional(),
    }).parse(fields(form))
    const { id, publish, unpublish, ...row } = input
    const before = id ? await one<Product>(db, 'products', { id }) : null
    if (id && !before) throw new Refused('That product was not found.')
    if (row.image_public_id && !row.image_alt) throw new Refused('Describe what the photo shows, for visitors who cannot see it.')
    const slug = (row.slug || row.name).normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    if (!slug) throw new Refused('Add a web address in English letters, such as basmati-rice.')
    const patch = {
      ...row, slug, category_id: orNull(row.category_id), origin_country: orNull(row.origin_country), hs_code: orNull(row.hs_code), min_order: orNull(row.min_order), packaging: orNull(row.packaging),
      image_public_id: await photoId(row.image_public_id, before?.image_public_id),
      specifications: textToPairs(row.specifications).map((p) => ({ label: p.title, value: p.text })),
      status: publish ? 'published' : unpublish ? 'draft' : before?.status ?? 'draft',
    }
    const message = patch.status === 'published' ? 'Saved. The change is live.' : 'Saved as a draft.'
    if (!before) return { ok: true, message, id: (await db.insert<Product>('products', patch)).id }
    await db.update('products', { id }, patch)
    if (before.image_public_id !== patch.image_public_id) await tidy(deletePhotoFile(db, before.image_public_id))
    return message
  })
}

export async function deleteProduct(id: string): Promise<Result> {
  return owner(async (db) => {
    const product = await one<Product>(db, 'products', { id: uuid.parse(id) })
    if (!product) throw new Refused('That product was already deleted.')
    await db.remove('products', { id })
    await tidy(deletePhotoFile(db, product.image_public_id))
    return `“${product.name}” was deleted.`
  })
}

export async function saveCategory(form: FormData): Promise<Result> {
  return owner(async (db) => {
    const { id, name } = z.object({ id: z.union([z.literal(''), uuid]), name: required(60, 'Category name') }).parse(fields(form))
    if (id) await db.update('categories', { id }, { name })
    else await db.insert('categories', { name, display_order: (await db.list('categories')).length + 1 })
    return id ? 'Category renamed.' : 'Category added.'
  })
}

export async function deleteCategory(id: string): Promise<Result> {
  return owner(async (db) => { await db.remove('categories', { id: uuid.parse(id) }); return 'Category deleted.' })
}

// ------------------------------------------------------------------ gallery

export async function addGalleryItem(form: FormData): Promise<Result> {
  return owner(async (db) => {
    const input = z.object({ kind: z.enum(['photo', 'film']), file: required(300, 'File'), caption: text(160, 'Caption'), alt_text: required(240, 'What it shows'), category: text(60, 'Group') }).parse(fields(form))
    let public_id: string | null
    if (input.kind === 'film') {
      const asset = await one<Asset>(db, 'video_assets', { id: uuid.parse(input.file), status: 'ready' })
      if (!asset) throw new Refused('Upload the film again.')
      public_id = asset.public_id
    } else public_id = await photoId(input.file)
    const items = await db.list<GalleryItem>('gallery_items')
    const { file, ...row } = input
    void file
    await db.insert('gallery_items', { ...row, public_id, display_order: Math.max(0, ...items.map((i) => i.display_order)) + 1, status: 'published' })
    return 'Added to the gallery.'
  })
}

export async function setGalleryStatus(id: string, next: string): Promise<Result> {
  return owner(async (db) => { await db.update('gallery_items', { id: uuid.parse(id) }, { status: status.parse(next) }); return next === 'published' ? 'Shown in the gallery.' : 'Hidden from the gallery.' })
}

export async function deleteGalleryItem(id: string): Promise<Result> {
  return owner(async (db) => {
    const item = await one<GalleryItem>(db, 'gallery_items', { id: uuid.parse(id) })
    if (!item) throw new Refused('That item was already deleted.')
    await db.remove('gallery_items', { id })
    if (item.kind === 'photo') await tidy(deletePhotoFile(db, item.public_id))
    else {
      const asset = await one<Asset>(db, 'video_assets', { public_id: item.public_id })
      if (asset) await tidy(deleteFilmFile(db, asset.id))
    }
    return 'Removed from the gallery.'
  })
}

// ------------------------------------------------------------------ content

export async function saveContent(form: FormData): Promise<Result> {
  return owner(async (db) => {
    const input = fields(form)
    let value: object
    if (input.key === 'network') {
      const role = z.enum(['from', 'to', 'both'])
      value = { stops: PORTS.flatMap(({ code }) => { const r = role.safeParse(input[`port-${code}`]); return r.success ? [{ code, role: r.data }] : [] }) }
    } else {
      if (!Object.hasOwn(CONTENT, input.key ?? '')) throw new Refused('That section was not found.')
      const group = CONTENT[input.key as ContentKey]
      value = Object.fromEntries(group.fields.map((f) => {
        const v = text(f.type === 'line' ? 200 : 20000, f.label).parse(input[f.name] ?? '').replace(/\r\n/g, '\n')
        return [f.name, f.type === 'pairs' ? textToPairs(v) : v]
      }))
    }
    await db.saveContent(input.key, 'draft', value)
    if (!input.publish) return 'Draft saved. Use Preview site to see it before visitors do.'
    await db.saveContent(input.key, 'published', value)
    return 'Saved. The change is live.'
  })
}

export async function discardDraft(key: string): Promise<Result> {
  return owner(async (db) => {
    const live = await one<ContentRow>(db, 'site_content', { key: z.string().max(40).parse(key), status: 'published' })
    if (!live) throw new Refused('There is no published version to go back to.')
    await db.saveContent(key, 'draft', live.value)
    return 'Draft discarded.'
  })
}

// ---------------------------------------------------------------- inquiries

export async function setInquiryStatus(id: string, next: string): Promise<Result> {
  return owner(async (db) => { await db.update('inquiries', { id: uuid.parse(id) }, { status: z.enum(['new', 'replied', 'closed', 'spam']).parse(next) }); return 'Inquiry updated.' })
}

export async function deleteInquiry(id: string): Promise<Result> {
  return owner(async (db) => { await db.remove('inquiries', { id: uuid.parse(id) }); return 'Inquiry deleted.' })
}
