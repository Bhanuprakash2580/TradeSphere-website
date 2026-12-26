import type { Metadata } from 'next'
import Link from 'next/link'
import { WorldMap } from '@/components/world-map'
import { getContent } from '@/lib/site'
import { toStops } from '@/lib/view'

export const metadata: Metadata = { title: 'Where we work', description: 'The ports and countries we buy from and ship to.' }

export default async function Network() {
  const stops = toStops((await getContent()).network)
  return (
    <section className="dark top"><div className="wrap">
      <h1>Where we work</h1>
      <p className="lead">{stops.length ? 'The ports we buy from and ship to. Choose one to see its route.' : 'Ask us about your route.'}</p>
      {stops.length > 0 && <WorldMap stops={stops} />}
      <p className="after-map">Your port is not listed? <Link href="/contact">Ask us about your route</Link>.</p>
    </div></section>
  )
}
