'use client'

import { useState } from 'react'
import { ActionButton } from '@/components/admin/ui'
import type { Inquiry } from '@/lib/types'
import { deleteInquiry, setInquiryStatus } from '@/app/admin/actions'

const KIND = { buy: 'Wants to buy', sell: 'Wants to sell', service: 'Needs a service', other: 'General question' }
const STATUS = { new: 'New', replied: 'Replied', closed: 'Closed', spam: 'Spam' }

function csvCell(value: string | number | null) {
  const text = value == null ? '' : String(value)
  return `"${text.replace(/"/g, '""')}"`
}

export function InquiryList({ inquiries }: { inquiries: Inquiry[] }) {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const query = search.trim().toLowerCase()
  const visible = inquiries.filter((i) =>
    (!status || i.status === status) &&
    (!query || [i.reference, i.name, i.email, i.company, i.country, i.product_text, i.message].some((value) => String(value ?? '').toLowerCase().includes(query))))

  const exportCsv = () => {
    const rows = [
      ['Reference', 'Status', 'Received', 'Kind', 'Name', 'Email', 'Company', 'Country', 'Phone', 'Product', 'Quantity', 'Destination', 'Delivery term', 'Message'],
      ...visible.map((i) => [i.reference, STATUS[i.status], i.created_at, KIND[i.kind], i.name, i.email, i.company, i.country, i.phone, i.product_text, i.quantity, i.destination, i.incoterm, i.message]),
    ]
    const blob = new Blob([rows.map((row) => row.map(csvCell).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `inquiries-${new Date().toISOString().slice(0, 10)}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <>
      <div className="admin-toolbar">
        <label className="admin-search"><span>Search inquiries</span><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Name, email, product…" /></label>
        <label className="admin-select"><span>Status</span><select value={status} onChange={(event) => setStatus(event.target.value)}><option value="">All statuses</option>{Object.entries(STATUS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        <button type="button" className="plain-button" onClick={exportCsv} disabled={!visible.length}>Export CSV</button>
      </div>
      <p className="result" role="status">{visible.length} of {inquiries.length} inquiries</p>
      {!inquiries.length && <section className="panel"><p>No inquiries yet. New ones appear here, and arrive by email once email is set up.</p></section>}
      {inquiries.length > 0 && !visible.length && <section className="panel"><p>No inquiries match these filters.</p></section>}
      {visible.map((i) => {
        const rows: [string, string | null][] = [['Product', i.product_text], ['Quantity', i.quantity], ['Destination', i.destination], ['Delivery term', i.incoterm], ['Company', i.company], ['Country', i.country], ['Phone', i.phone]]
        return (
          <article key={i.id} className="panel">
            <div className="head"><h2>{i.reference}: {i.name}</h2><span className="tag" data-live={i.status === 'new'}>{STATUS[i.status]}</span></div>
            <p className="note">{KIND[i.kind]}, {new Date(i.created_at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' })} UTC{!i.notified_at && '. No email alert was sent.'}</p>
            <dl className="facts">{rows.filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
            {i.message && <p className="lines message">{i.message}</p>}
            <div className="row">
              <a className="button" href={`mailto:${encodeURIComponent(i.email)}?subject=${encodeURIComponent(`Your inquiry ${i.reference}`)}`}>Reply to {i.email}</a>
              {(['replied', 'closed', 'spam', 'new'] as const).filter((s) => s !== i.status).map((s) => <ActionButton key={s} run={setInquiryStatus.bind(null, i.id, s)}>Mark as {STATUS[s].toLowerCase()}</ActionButton>)}
              <ActionButton danger run={deleteInquiry.bind(null, i.id)} confirm={{ title: `Delete inquiry ${i.reference}?`, text: `The details from ${i.name} are deleted. This cannot be undone.`, yes: 'Delete inquiry' }}>Delete</ActionButton>
            </div>
          </article>
        )
      })}
    </>
  )
}
