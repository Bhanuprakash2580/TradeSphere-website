'use server'

import { createHash } from 'node:crypto'
import { headers } from 'next/headers'
import { z } from 'zod'
import { isDemo, demoCanWrite } from '@/lib/config'
import { DbError, one, type Db } from '@/lib/db'
import { demoDb } from '@/lib/db-demo'
import { emailOwner } from '@/lib/email'
import { serverClient, supabaseDb } from '@/lib/supabase/clients'
import type { Inquiry } from '@/lib/types'

export type InquiryResult = { ok: boolean; message: string; reference?: number; errors?: Record<string, string> }

const optional = (max: number) => z.string().trim().max(max, `Keep this under ${max} characters.`).transform((v) => v || null).nullable().default(null)
const schema = z.object({
  submission_id: z.uuid(),
  kind: z.enum(['buy', 'sell', 'service', 'other']),
  name: z.string().trim().min(1, 'Enter your name.').max(120, 'Keep this under 120 characters.'),
  email: z.string().trim().max(254).pipe(z.email('Enter an email address like name@example.com.')),
  company: optional(160),
  country: optional(80),
  phone: optional(40),
  product: optional(200),
  quantity: optional(80),
  destination: optional(160),
  incoterm: z.enum(['EXW', 'FCA', 'FAS', 'FOB', 'CFR', 'CIF', 'CPT', 'CIP', 'DAP', 'DPU', 'DDP']).nullable().default(null),
  message: z.string().trim().max(4000, 'Keep this under 4,000 characters.'),
  consent: z.literal('yes', 'Tick this so that we can reply.'),
}).superRefine((v, ctx) => {
  if (v.kind !== 'other' && !v.product) ctx.addIssue({ code: 'custom', path: ['product'], message: 'Tell us which product this is about.' })
  if (v.kind === 'other' && !v.message) ctx.addIssue({ code: 'custom', path: ['message'], message: 'Tell us how we can help.' })
})

const PER_HOUR = 5

export async function sendInquiry(form: FormData): Promise<InquiryResult> {
  // A hidden field that people never see. Anything that fills it in is a robot, so pretend all is well.
  if (form.get('website')) return { ok: true, reference: 1000, message: 'Thank you.' }

  const answers = Object.fromEntries([...form.entries()].filter(([, v]) => typeof v === 'string'))
  if (!answers.incoterm) delete answers.incoterm
  const parsed = schema.safeParse(answers)
  if (!parsed.success) {
    const errors: Record<string, string> = {}
    for (const issue of parsed.error.issues) errors[String(issue.path[0])] ??= issue.message
    return { ok: false, message: 'Check the highlighted answers.', errors }
  }
  if (isDemo && !demoCanWrite) return { ok: false, message: 'This is a sample website, so inquiries are not sent. Your answers passed every check.' }

  const { product, consent, ...v } = parsed.data
  void consent
  const received = (reference: number): InquiryResult => ({ ok: true, reference, message: `We have your details and will reply to ${v.email}.` })
  try {
    const db: Db = isDemo ? demoDb : supabaseDb(serverClient())
    const sameForm = await one<Inquiry>(db, 'inquiries', { submission_id: v.submission_id })
    if (sameForm) return received(sameForm.reference)

    const ip = ((await headers()).get('x-forwarded-for') ?? 'unknown').split(',')[0].trim()
    const ip_hash = createHash('sha256').update(`${process.env.SUPABASE_SECRET_KEY ?? 'demo'}:${ip}`).digest('hex')
    const recent = await db.list<Inquiry>('inquiries', { where: { ip_hash }, order: 'created_at', descending: true, limit: PER_HOUR })
    if (recent.length === PER_HOUR && Date.now() - Date.parse(recent[PER_HOUR - 1].created_at) < 3_600_000) {
      return { ok: false, message: 'You have sent several inquiries in the last hour. Please try again later or contact us directly.' }
    }

    const saved = await db.insert<Inquiry>('inquiries', { ...v, product_text: product, ip_hash, consent_at: new Date().toISOString(), notified_at: null })
    // The inquiry is safe now. A failed email must not tell the visitor otherwise.
    if (await emailOwner(saved)) await db.update('inquiries', { id: saved.id }, { notified_at: new Date().toISOString() }).catch(() => {})
    return received(saved.reference)
  } catch (error) {
    if (error instanceof DbError && error.code === '23505') return { ok: true, message: 'We already have this inquiry and will reply soon.' }
    console.error('Inquiry not stored:', error instanceof Error ? error.message : error)
    return { ok: false, message: 'We could not send your inquiry. Your answers are still here. Please try again in a moment.' }
  }
}
