import 'server-only'
import { randomBytes, timingSafeEqual } from 'node:crypto'
import { cookies, headers } from 'next/headers'
import { cache } from 'react'
import { demoCanWrite, isDemo } from './config'
import type { Db } from './db'
import { demoDb } from './db-demo'
import { sessionClient, supabaseDb } from './supabase/clients'

const COOKIE = 'demo-owner'
// Kept on globalThis so a hot reload does not sign the owner out.
const memory = globalThis as unknown as { demoToken?: string }

/** The demo dashboard has no password, so it opens only on this computer in development. */
export async function demoDashboardAllowed() {
  if (!demoCanWrite) return false
  const host = (await headers()).get('host') ?? ''
  return /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host)
}

export async function startDemoSession() {
  if (!(await demoDashboardAllowed())) return false
  memory.demoToken ??= randomBytes(24).toString('hex')
  ;(await cookies()).set(COOKIE, memory.demoToken, { httpOnly: true, sameSite: 'strict', path: '/' })
  return true
}

export async function endSession() {
  if (isDemo) (await cookies()).delete(COOKIE)
  else await (await sessionClient()).auth.signOut()
}

/** Asks the server and the database, never the browser, whether this is the owner. */
export const isOwner = cache(async (): Promise<boolean> => {
  if (isDemo) {
    const token = (await cookies()).get(COOKIE)?.value
    if (!token || !memory.demoToken || token.length !== memory.demoToken.length) return false
    return (await demoDashboardAllowed()) && timingSafeEqual(Buffer.from(token), Buffer.from(memory.demoToken))
  }
  const client = await sessionClient()
  const { data } = await client.auth.getClaims()
  if (!data?.claims?.sub) return false
  const { data: owner, error } = await client.rpc('am_i_owner')
  return !error && owner === true
})

export class NotOwner extends Error {
  constructor() { super('Please sign in as the owner.') }
}

/** First line of every owner action. Returns a database handle that acts as the owner. */
export async function requireOwner(): Promise<Db> {
  if (!(await isOwner())) throw new NotOwner()
  return isDemo ? demoDb : supabaseDb(await sessionClient())
}
