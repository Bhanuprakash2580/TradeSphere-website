import Link from 'next/link'
import { Films } from '@/components/films'
import { ProductTile } from '@/components/product-grid'
import { WorldMap } from '@/components/world-map'
import { siteUrl } from '@/lib/config'
import { getCategories, getContent, getFilms, getProducts } from '@/lib/site'
import { toCard, toStops } from '@/lib/view'

export default async function Home() {
  const [content, films, products, categories] = await Promise.all([getContent(), getFilms(), getProducts(), getCategories()])
  const { company, contact, network } = content
  const stops = toStops(network)
  const organisation = {
    '@context': 'https://schema.org', '@type': 'Organization', name: company.name, url: siteUrl,
    ...(contact.email && { email: contact.email }), ...(contact.phone && { telephone: contact.phone }), ...(contact.address && { address: contact.address }),
  }
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organisation).replace(/</g, '\\u003c') }} />
      {films.length ? <Films films={films} /> : (
        <section className="still-hero"><div className="wrap"><h1>{company.headline || company.name}</h1><Link href="/contact" className="button">Request a quotation</Link></div></section>
      )}

      <section className="intro">
        <div className="wrap">
          <h2 className="reveal">{company.headline}</h2>
          <div className="reveal"><p>{company.intro}</p><Link href="/about" className="text-link">About the company</Link></div>
        </div>
      </section>

      {products.length > 0 && (
        <section className="band">
          <div className="wrap">
            <div className="section-head reveal"><h2>What we trade</h2><Link href="/products" className="text-link">See all products</Link></div>
            <div className="tiles">{products.slice(0, 6).map((p) => <ProductTile key={p.id} product={toCard(p, categories)} />)}</div>
          </div>
        </section>
      )}

      <section className="services">
        <div className="services-image" aria-hidden="true" />
        <div className="wrap">
          {(['import', 'export'] as const).map((kind) => content[kind].intro && (
            <article key={kind} className="glass reveal">
              <h2>{kind === 'import' ? 'Bringing goods in' : 'Sending goods out'}</h2>
              <p>{content[kind].intro}</p>
              <ol>{content[kind].steps.map((step) => <li key={step.title}>{step.title}</li>)}</ol>
              <Link href={`/services/${kind}`} className="text-link">{kind === 'import' ? 'Import' : 'Export'} services</Link>
            </article>
          ))}
        </div>
      </section>

      {stops.length > 0 && (
        <section className="dark">
          <div className="wrap">
            <div className="section-head reveal"><h2>Where we work</h2><Link href="/network" className="text-link">See every location</Link></div>
            <WorldMap stops={stops} />
          </div>
        </section>
      )}

      {company.strengths.length > 0 && (
        <section className="band">
          <div className="wrap">
            <h2 className="reveal">Working with us</h2>
            <dl className="points">{company.strengths.map((s) => <div key={s.title} className="reveal"><dt>{s.title}</dt><dd>{s.text}</dd></div>)}</dl>
          </div>
        </section>
      )}

      <CallToAction />
    </>
  )
}

function CallToAction() {
  return (
    <section className="cta">
      <div className="wrap reveal">
        <h2>Tell us what you need and where it should arrive.</h2>
        <Link href="/contact" className="button">Request a quotation</Link>
      </div>
    </section>
  )
}
