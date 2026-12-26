import Link from 'next/link'
import { requireOwner } from '@/lib/auth'
import { completeContent } from '@/lib/content'
import type { ContentRow, GalleryItem, Inquiry, Product, Video } from '@/lib/types'

export default async function Overview() {
  const db = await requireOwner()
  const [videos, products, gallery, inquiries, rows] = await Promise.all([
    db.list<Video>('videos'), db.list<Product>('products'), db.list<GalleryItem>('gallery_items'),
    db.list<Inquiry>('inquiries', { order: 'created_at', descending: true }), db.list<ContentRow>('site_content', { where: { status: 'published' } }),
  ])
  const { contact } = completeContent(rows)
  const live = (list: { status: string }[]) => `${list.filter((i) => i.status === 'published').length} live, ${list.filter((i) => i.status === 'draft').length} hidden`
  const fresh = inquiries.filter((i) => i.status === 'new')
  const todo = [
    !contact.whatsapp && ['Add your WhatsApp number', '/admin/content#contact'], !contact.phone && ['Add your phone number', '/admin/content#contact'],
    /example\.com$/.test(contact.email) && ['Replace the sample email address', '/admin/content#contact'], !videos.some((v) => v.status === 'published') && ['Publish a homepage film', '/admin/films'],
  ].filter(Boolean) as [string, string][]
  return (
    <>
      <h1>Overview</h1>
      <div className="cards">
        <Link href="/admin/inquiries"><strong>{fresh.length}</strong> new {fresh.length === 1 ? 'inquiry' : 'inquiries'}</Link>
        <Link href="/admin/films"><strong>Films</strong> {live(videos)}</Link>
        <Link href="/admin/products"><strong>Products</strong> {live(products)}</Link>
        <Link href="/admin/gallery"><strong>Gallery</strong> {live(gallery)}</Link>
      </div>
      {todo.length > 0 && <section className="panel"><h2>To finish</h2><ul className="todo">{todo.map(([label, href]) => <li key={label}><Link href={href}>{label}</Link></li>)}</ul></section>}
      <section className="panel"><h2>Latest inquiries</h2>
        {fresh.length ? <ul className="todo">{fresh.slice(0, 5).map((i) => <li key={i.id}><Link href="/admin/inquiries">{i.reference}: {i.name}{i.product_text && `, ${i.product_text}`}</Link></li>)}</ul> : <p>No new inquiries.</p>}
      </section>
    </>
  )
}
