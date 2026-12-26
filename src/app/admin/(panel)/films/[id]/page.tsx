import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ActionForm } from '@/components/admin/ui'
import { Uploader } from '@/components/admin/uploader'
import { requireOwner } from '@/lib/auth'
import { one } from '@/lib/db'
import { filmUrl, posterUrl } from '@/lib/media'
import type { Asset, Video } from '@/lib/types'
import { saveFilm } from '../../../actions'

export default async function EditFilm(props: PageProps<'/admin/films/[id]'>) {
  const { id } = await props.params
  const db = await requireOwner()
  const film = id === 'new' ? null : /^[0-9a-f-]{36}$/.test(id) ? await one<Video>(db, 'videos', { id }) : null
  if (id !== 'new' && !film) notFound()
  const asset = film?.asset_id ? await one<Asset>(db, 'video_assets', { id: film.asset_id }) : null
  const live = film?.status === 'published'
  return (
    <>
      <p><Link href="/admin/films">Back to films</Link></p>
      <h1>{film ? 'Edit film' : 'New film'}</h1>
      <ActionForm action={saveFilm} className="panel" then={film ? undefined : '/admin/films/'} key={film?.id ?? 'new'}>
        <input type="hidden" name="id" value={film?.id ?? ''} />
        <Uploader kind="film" name="asset_id" value={film?.asset_id ?? ''} current={asset && filmUrl(asset.public_id, 'wide')} label="film" />
        <div className="field"><label htmlFor="title">Heading</label><input id="title" name="title" required maxLength={80} defaultValue={film?.title} /></div>
        <div className="field"><label htmlFor="description">Description</label><textarea id="description" name="description" rows={2} maxLength={240} defaultValue={film?.description} /></div>
        <div className="field"><label htmlFor="alt_text">What the film shows</label><input id="alt_text" name="alt_text" maxLength={240} defaultValue={film?.alt_text} aria-describedby="alt-note" /><p id="alt-note" className="note">Read aloud to visitors who cannot see it. Needed before you publish.</p></div>
        <div className="pair">
          <div className="field"><label htmlFor="cta_label">Button text</label><input id="cta_label" name="cta_label" maxLength={40} defaultValue={film?.cta_label} /></div>
          <div className="field"><label htmlFor="cta_href">Button opens</label><input id="cta_href" name="cta_href" maxLength={200} defaultValue={film?.cta_href} list="pages" placeholder="/products" />
            <datalist id="pages">{['/products', '/services/import', '/services/export', '/network', '/gallery', '/about', '/contact'].map((p) => <option key={p} value={p} />)}</datalist></div>
        </div>
        <h2>Thumbnail</h2>
        <p className="note">Shown while the film loads. Without one, a frame from the film is used where possible.</p>
        <Uploader kind="photo" name="poster_public_id" value={film?.poster_public_id ?? ''} current={film?.poster_public_id ? posterUrl(null, film.poster_public_id, 'wide') : null} label="thumbnail" />
        <div className="row">
          {live ? <button className="button">Save and update live site</button> : <><button className="button" name="publish" value="1">Publish</button><button className="plain-button">Save as draft</button></>}
        </div>
      </ActionForm>
    </>
  )
}
