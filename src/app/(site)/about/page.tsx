import type { Metadata } from 'next'
import Link from 'next/link'
import { PageHead } from '@/components/page-head'
import { getContent } from '@/lib/site'

export const metadata: Metadata = { title: 'About', description: 'Who we are, how we work and what we stand for.' }

export default async function About() {
  const { company } = await getContent()
  return (
    <>
      <PageHead title={`About ${company.name}`} text={company.headline} image="/media/warehouse.jpg" />
      {company.story && <section className="plain"><div className="wrap split"><h2>Our story</h2><div className="lines prose">{company.story}</div></div></section>}
      {(company.mission || company.vision) && (
        <section className="dark"><div className="wrap statements">
          {company.mission && <div className="reveal"><h2>Mission</h2><p>{company.mission}</p></div>}
          {company.vision && <div className="reveal"><h2>Vision</h2><p>{company.vision}</p></div>}
        </div></section>
      )}
      {company.values.length > 0 && (
        <section className="band"><div className="wrap"><h2>What we hold to</h2>
          <dl className="points three">{company.values.map((v) => <div key={v.title} className="reveal"><dt>{v.title}</dt><dd>{v.text}</dd></div>)}</dl>
        </div></section>
      )}
      {company.certificates.length > 0 && (
        <section className="plain"><div className="wrap split"><h2>Licences and certificates</h2>
          <ul className="ticks">{company.certificates.map((c) => <li key={c.title}><strong>{c.title}</strong>{c.text && `: ${c.text}`}</li>)}</ul>
        </div></section>
      )}
      <section className="plain"><div className="wrap"><Link href="/contact" className="button">Talk to us</Link></div></section>
    </>
  )
}
