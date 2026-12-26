import 'server-only'

export type Table =
  | 'videos' | 'video_assets' | 'categories' | 'products' | 'gallery_items' | 'site_content' | 'inquiries'

export type Match = Record<string, string | number | null>
export type ListOptions = { where?: Match; order?: string; descending?: boolean; limit?: number }

/**
 * The few operations the site needs. Demo mode and Supabase both implement it, so
 * pages and actions never know which one they are talking to.
 */
export interface Db {
  list<T>(table: Table, options?: ListOptions): Promise<T[]>
  insert<T>(table: Table, row: object): Promise<T>
  /** Throws when nothing changed: a policy that hides a row must not look like success. */
  update(table: Table, where: Match, patch: object): Promise<void>
  remove(table: Table, where: Match): Promise<void>
  saveContent(key: string, status: 'draft' | 'published', value: object): Promise<void>
  reorderVideos(ids: string[]): Promise<void>
}

export class DbError extends Error {
  constructor(message: string, readonly code = '') { super(message) }
}

export async function one<T>(db: Db, table: Table, where: Match): Promise<T | null> {
  return (await db.list<T>(table, { where, limit: 1 }))[0] ?? null
}
