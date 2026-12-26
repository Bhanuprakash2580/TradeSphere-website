import { GalleryForm } from '@/components/admin/gallery-form'
import { ActionButton } from '@/components/admin/ui'
import { requireOwner } from '@/lib/auth'
import { filmUrl, photoUrl, posterUrl } from '@/lib/media'
import type { GalleryItem } from '@/lib/types'
import { deleteGalleryItem, setGalleryStatus } from '../../actions'

export default async function Gallery() {
  const items = await (await requireOwner()).list<GalleryItem>('gallery_items', { order: 'display_order' })
  return (
    <>
      <h1>Gallery</h1>
      <ul className="item-list">
        {items.map((i) => {
          const still = i.kind === 'photo' ? photoUrl(i.public_id, 200) : posterUrl(i.public_id, null, 'wide')
          return (
            <li key={i.id}>
              {/* eslint-disable-next-line @next/next/no-img-element -- small dashboard thumbnail */}
              {still ? <img src={still} alt="" /> : <video src={`${filmUrl(i.public_id, 'wide')}#t=1`} muted preload="metadata" />}
              <div className="film-info"><strong>{i.caption || i.alt_text}</strong><span className="tag" data-live={i.status === 'published'}>{i.status === 'published' ? 'Live' : 'Hidden'}</span><span className="note">{[i.kind === 'film' ? 'Film' : 'Photo', i.category].filter(Boolean).join(', ')}</span></div>
              <div className="row">
                <ActionButton run={setGalleryStatus.bind(null, i.id, i.status === 'published' ? 'draft' : 'published')} label={`${i.status === 'published' ? 'Hide' : 'Show'} ${i.alt_text}`}>{i.status === 'published' ? 'Hide' : 'Show'}</ActionButton>
                <ActionButton danger run={deleteGalleryItem.bind(null, i.id)} label={`Delete ${i.alt_text}`} confirm={{ title: 'Delete from the gallery?', text: `“${i.caption || i.alt_text}” is deleted. This cannot be undone.`, yes: 'Delete' }}>Delete</ActionButton>
              </div>
            </li>
          )
        })}
      </ul>
      <GalleryForm groups={[...new Set(items.map((i) => i.category).filter(Boolean))]} />
    </>
  )
}
