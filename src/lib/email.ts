import 'server-only'
import { siteUrl } from './config'
import type { Inquiry } from './types'

/** Tells the owner about an inquiry through Resend. Returns false when email is not set up or fails. */
export async function emailOwner(inquiry: Inquiry): Promise<boolean> {
  const { EMAIL_API_KEY: key, INQUIRY_FROM_EMAIL: from, INQUIRY_TO_EMAIL: to } = process.env
  if (!key || !from || !to) return false
  const line = (label: string, value: string | null) => (value ? `${label}: ${value}\n` : '')
  const text = // plain text, so nothing a visitor types can become a link or a layout
    line('Name', inquiry.name) + line('Company', inquiry.company) + line('Email', inquiry.email) + line('Phone', inquiry.phone) + line('Country', inquiry.country) +
    line('Wants to', inquiry.kind) + line('Product', inquiry.product_text) + line('Quantity', inquiry.quantity) + line('Destination', inquiry.destination) + line('Delivery term', inquiry.incoterm) +
    `\n${inquiry.message}\n\nOpen the dashboard: ${siteUrl}/admin/inquiries`
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
      body: JSON.stringify({ from, to, reply_to: inquiry.email, subject: `Inquiry ${inquiry.reference} from ${inquiry.name.replace(/\s+/g, ' ')}`, text }),
      signal: AbortSignal.timeout(8000),
    })
    if (!response.ok) console.error('Inquiry email failed with status', response.status)
    return response.ok
  } catch (error) {
    console.error('Inquiry email failed:', error instanceof Error ? error.message : error)
    return false
  }
}
