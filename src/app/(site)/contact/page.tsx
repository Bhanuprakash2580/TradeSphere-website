import type { Metadata } from 'next'
import { InquiryForm } from '@/components/inquiry-form'
import { getContent, getProducts } from '@/lib/site'

export const metadata: Metadata = { title: 'Request a quotation', description: 'Tell us what you need and where it should arrive.' }

export default async function Contact(props: PageProps<'/contact'>) {
  const { product } = await props.searchParams
  const [{ contact }, products] = await Promise.all([getContent(), getProducts()])
  return (
    <section className="contact top"><div className="wrap">
      <div className="contact-side">
        <h1>Request a quotation</h1>
        <p className="lead">Tell us what you need and where it should arrive.{contact.reply && ` ${contact.reply}`}</p>
        <dl>
          {contact.email && <div><dt>Email</dt><dd><a href={`mailto:${contact.email}`}>{contact.email}</a></dd></div>}
          {contact.phone && <div><dt>Phone</dt><dd><a href={`tel:${contact.phone.replace(/[^+\d]/g, '')}`}>{contact.phone}</a></dd></div>}
          {contact.address && <div><dt>Office</dt><dd className="lines">{contact.address}</dd></div>}
          {contact.hours && <div><dt>Hours</dt><dd>{contact.hours}</dd></div>}
        </dl>
      </div>
      <InquiryForm products={products.map((p) => p.name)} chosen={products.find((p) => p.slug === product)?.name ?? ''} email={contact.email} />
    </div></section>
  )
}
