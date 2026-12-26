import type { Asset, Film, Video } from './types'

const CLOUD = `https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}`

/** IDs that start with "/" are files on this site (samples and demo uploads). The rest live on Cloudinary. */
const isLocal = (id: string) => id.startsWith('/')
const isSample = (id: string) => id.startsWith('/media/')

export function photoUrl(id: string, width: number) {
  return isLocal(id) ? id : `${CLOUD}/image/upload/f_auto,q_auto,c_limit,w_${width}/${id}`
}

export function filmUrl(id: string, shape: 'wide' | 'tall') {
  if (isSample(id)) return shape === 'tall' ? id.replace('.mp4', '-mobile.mp4') : id
  if (isLocal(id)) return id
  const size = shape === 'tall' ? 'c_fill,g_auto,ar_9:16,w_720' : 'c_limit,w_1920'
  return `${CLOUD}/video/upload/ac_none,${size}/f_auto:video,q_auto/${id}`
}

/** The still shown before a film plays: the owner's own thumbnail, or a frame from the film. */
export function posterUrl(filmId: string | null, posterId: string | null, shape: 'wide' | 'tall') {
  if (posterId) {
    if (isSample(posterId)) return shape === 'tall' ? posterId.replace('.jpg', '-mobile.jpg') : posterId
    if (isLocal(posterId)) return posterId
    return `${CLOUD}/image/upload/f_auto,q_auto,${shape === 'tall' ? 'c_fill,g_auto,ar_9:16,w_720' : 'c_limit,w_1920'}/${posterId}`
  }
  if (!filmId) return null
  if (isSample(filmId)) return filmId.replace('.mp4', shape === 'tall' ? '-mobile.jpg' : '.jpg')
  if (isLocal(filmId)) return null
  return `${CLOUD}/video/upload/so_1,${shape === 'tall' ? 'c_fill,g_auto,ar_9:16,w_720' : 'c_limit,w_1920'},q_auto/${filmId}.jpg`
}

export function toFilm(video: Video, asset: Asset): Film {
  return {
    id: video.id,
    title: video.title,
    description: video.description,
    alt: video.alt_text,
    ctaLabel: video.cta_label,
    ctaHref: video.cta_href,
    desktop: filmUrl(asset.public_id, 'wide'),
    mobile: filmUrl(asset.public_id, 'tall'),
    poster: posterUrl(asset.public_id, video.poster_public_id, 'wide'),
    posterMobile: posterUrl(asset.public_id, video.poster_public_id, 'tall'),
  }
}
