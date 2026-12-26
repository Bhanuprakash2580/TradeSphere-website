import 'server-only'
import { unstable_cache } from 'next/cache'
import { draftMode } from 'next/headers'
import { connection } from 'next/server'
import { cache } from 'react'
import { isOwner, requireOwner } from './auth'
import { isDemo } from './config'
import { completeContent } from './content'
import type { Db, Table } from './db'
import { demoDb } from './db-demo'
import { toFilm } from './media'
import { supabaseDb, visitorClient } from './supabase/clients'
import type { Asset, Category, ContentRow, GalleryItem, Product, Video } from './types'

export const SITE_TAG = 'site'

const cachedList = unstable_cache(
  (table: Table, where: Record<string, string>, order: string) => supabaseDb(visitorClient()).list(table, { where, order }),
  ['public-list'],
  { tags: [SITE_TAG], revalidate: 3600 },
)

/** True while the signed-in owner is looking at the site with drafts included. */
export const isPreview = cache(async () => (await draftMode()).isEnabled && (await isOwner()))

/** Everything a public page may show: published rows, or drafts too during an owner's preview. */
async function read<T>(table: Table, order: string, hasStatus = true): Promise<T[]> {
  if (await isPreview()) return (await requireOwner()).list<T>(table, { order })
  const where = hasStatus ? { status: 'published' } : ({} as Record<string, string>)
  if (isDemo) {
    await connection()
    return (demoDb as Db).list<T>(table, { where, order })
  }
  return cachedList(table, where, order) as Promise<T[]>
}

export const getContent = cache(async () => {
  const rows = await read<ContentRow>('site_content', 'key')
  // During a preview both copies are present; the draft wins.
  return completeContent([...rows].sort((a, b) => (a.status === b.status ? 0 : a.status === 'draft' ? -1 : 1)))
})

export const getFilms = cache(async () => {
  const videos = await read<Video>('videos', 'display_order')
  const assets = await read<Asset>('video_assets', 'created_at', false)
  return videos.flatMap((video) => {
    const asset = assets.find((a) => a.id === video.asset_id && a.status === 'ready')
    return asset ? [toFilm(video, asset)] : []
  })
})

export const getCategories = cache(() => read<Category>('categories', 'display_order', false))
export const getProducts = cache(() => read<Product>('products', 'display_order'))
export const getGallery = cache(() => read<GalleryItem>('gallery_items', 'display_order'))
