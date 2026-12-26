import type { Metadata } from 'next'
import Link from 'next/link'
import { Header } from '@/components/header'
import { WhatsApp } from '@/components/whatsapp'
import { isDemo, siteUrl } from '@/lib/config'
import { getContent, isPreview } from '@/lib/site'

export async function generateMetadata(): Promise<Metadata> {
  const { company, sample } = await getContent()
  const name = company.name || 'Import and export'
  return {
    metadataBase: new URL(siteUrl),
    title: { default: `${name} | Import and export`, template: `%s | ${name}` },
    description: company.headline,
    openGraph: { siteName: name, type: 'website', images: [{ url: '/media/ship.jpg', width: 1920, height: 1080 }] },
    twitter: { card: 'summary_large_image' },
    robots: isDemo || sample ? { index: false } : undefined,
  }
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { company, contact, sample } = await getContent()
  const preview = await isPreview()
  const notice = preview ? 'Preview: drafts are included. Only you can see this.' : isDemo || sample ? 'Sample website. Company, products and films are placeholders.' : ''
  return (
    <div className={notice ? 'has-notice' : undefined}>
      <a href="#main" className="skip">Skip to content</a>
      <Header name={company.name} notice={notice} exit={preview} />
      <main id="main" tabIndex={-1}>{children}</main>
      <footer className="footer">
        <div className="wrap footer-grid">
          <div>
            <p className="footer-name">{company.name}</p>
            <p>{company.headline}</p>
          </div>
          <nav aria-label="Footer">
            <h2>Explore</h2>
            <ul>
              <li><Link href="/products">Products</Link></li>
              <li><Link href="/services/import">Import services</Link></li>
              <li><Link href="/services/export">Export services</Link></li>
              <li><Link href="/network">Where we work</Link></li>
              <li><Link href="/gallery">Gallery</Link></li>
              <li><Link href="/about">About</Link></li>
              <li><Link href="/privacy">Privacy</Link></li>
            </ul>
          </nav>
          <div>
            <h2>Contact</h2>
            <ul>
              {contact.email && <li><a href={`mailto:${contact.email}`}>{contact.email}</a></li>}
              {contact.phone && <li><a href={`tel:${contact.phone.replace(/[^+\d]/g, '')}`}>{contact.phone}</a></li>}
              {contact.address && <li className="lines">{contact.address}</li>}
              {contact.hours && <li>{contact.hours}</li>}
            </ul>
            <Link href="/contact" className="button">Request a quotation</Link>
          </div>
        </div>
        <p className="wrap footer-end">© {new Date().getFullYear()} {company.name}</p>
      </footer>
      <WhatsApp number={contact.whatsapp} sample={isDemo || sample} />
    </div>
  )
}
