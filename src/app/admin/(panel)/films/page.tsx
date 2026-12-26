import Link from 'next/link'
import { FilmList } from '@/components/admin/film-list'
import { requireOwner } from '@/lib/auth'
import { filmUrl, posterUrl } from '@/lib/media'
import type { Asset, Video } from '@/lib/types'

export default async function Films() {
  const db = await requireOwner()
  const [videos, assets] = await Promise.all([db.list<Video>('videos', { order: 'display_order' }), db.list<Asset>('video_assets')])
  return (
    <>
      <div className="head"><h1>Homepage films</h1><Link href="/admin/films/new" className="button">Upload a film</Link></div>
      <p>Films play from top to bottom. Drag them, or use Up and Down, to change the order.</p>
      {videos.length ? (
        <FilmList films={videos.map((v) => {
          const file = assets.find((a) => a.id === v.asset_id)?.public_id ?? null
          return { id: v.id, title: v.title, status: v.status, poster: posterUrl(file, v.poster_public_id, 'wide'), film: file && filmUrl(file, 'wide') }
        })} />
      ) : <section className="panel"><p>No films yet. Your homepage shows a still image until you publish one.</p></section>}
    </>
  )
}
