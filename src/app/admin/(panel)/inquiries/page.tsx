import { InquiryList } from '@/components/admin/inquiry-list'
import { requireOwner } from '@/lib/auth'
import type { Inquiry } from '@/lib/types'

export default async function Inquiries() {
  const inquiries = await (await requireOwner()).list<Inquiry>('inquiries', { order: 'created_at', descending: true, limit: 200 })
  return (
    <>
      <h1>Inquiries</h1>
      <InquiryList inquiries={inquiries} />
    </>
  )
}
