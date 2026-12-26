import type { Metadata } from 'next'
import { GalleryGrid } from '@/components/gallery-grid'
import { PageHead } from '@/components/page-head'
import { filmUrl, photoUrl, posterUrl } from '@/lib/media'
import { getGallery } from '@/lib/site'

export const metadata: Metadata = { title: 'Gallery', description: 'Photos and films of our goods, warehouse and shipments.' }

export default async function Gallery() {
  const items = await getGallery()
  return (
    <>
      <PageHead title="Gallery" text="Our goods, our people and our shipments." />
      <section className="band"><div className="wrap">
        {items.length ? (
          <GalleryGrid shots={items.map((i) => ({
            id: i.id, kind: i.kind, caption: i.caption, alt: i.alt_text, category: i.category,
            src: i.kind === 'film' ? filmUrl(i.public_id, 'wide') : photoUrl(i.public_id, 1200),
            poster: i.kind === 'film' ? posterUrl(i.public_id, null, 'wide') ?? undefined : undefined,
          }))} />
        ) : <p>Photos are on their way.</p>}
      </div></section>
    </>
  )
}
