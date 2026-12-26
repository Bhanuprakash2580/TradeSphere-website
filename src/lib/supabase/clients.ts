import 'server-only'
import { createServerClient } from '@supabase/ssr'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import { DbError, type Db } from '../db'

const url = () => process.env.NEXT_PUBLIC_SUPABASE_URL!
const publishable = () => process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
const noSession = { auth: { persistSession: false, autoRefreshToken: false } }

/** Reads published content. Carries no cookies, so nothing personal can reach a shared cache. */
export const visitorClient = () => createClient(url(), publishable(), noSession)

/** Acts as whoever is signed in. Database policies still apply. */
export async function sessionClient() {
  const store = await cookies()
  return createServerClient(url(), publishable(), {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options))
        } catch {
          // Pages cannot set cookies. proxy.ts refreshes the session instead.
        }
      },
    },
  })
}

/** Bypasses database policies. Used only to store inquiries. */
export function serverClient() {
  const key = process.env.SUPABASE_SECRET_KEY
  if (!key) throw new DbError('SUPABASE_SECRET_KEY is not set.')
  return createClient(url(), key, noSession)
}

const fail = (error: { message: string; code?: string } | null) => {
  if (error) throw new DbError(error.message, error.code)
}

export function supabaseDb(client: SupabaseClient): Db {
  return {
    async list<T>(table: string, { where = {}, order, descending, limit }: Parameters<Db['list']>[1] = {}) {
      let query = client.from(table).select('*')
      for (const [key, value] of Object.entries(where)) query = value === null ? query.is(key, null) : query.eq(key, value)
      if (order) query = query.order(order, { ascending: !descending })
      if (limit) query = query.limit(limit)
      const { data, error } = await query
      fail(error)
      return (data ?? []) as T[]
    },
    async insert<T>(table: string, row: object) {
      const { data, error } = await client.from(table).insert(row).select().single()
      fail(error)
      return data as T
    },
    async update(table, where, patch) {
      const { count, error } = await client.from(table).update(patch, { count: 'exact' }).match(where)
      fail(error)
      if (!count) throw new DbError('Nothing was changed.', 'no-rows')
    },
    async remove(table, where) {
      const { count, error } = await client.from(table).delete({ count: 'exact' }).match(where)
      fail(error)
      if (!count) throw new DbError('Nothing was deleted.', 'no-rows')
    },
    async saveContent(key, status, value) {
      fail((await client.from('site_content').upsert({ key, status, value }, { onConflict: 'key,status' })).error)
    },
    async reorderVideos(ids) {
      fail((await client.rpc('reorder_videos', { ordered_ids: ids })).error)
    },
  }
}
