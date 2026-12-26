export type Status = 'draft' | 'published'

export type Asset = { id: string; public_id: string; status: 'uploading' | 'ready' | 'failed'; created_at: string }

export type Video = {
  id: string
  title: string
  description: string
  alt_text: string
  cta_label: string
  cta_href: string
  asset_id: string | null
  poster_public_id: string | null
  display_order: number
  status: Status
}

/** A film with its delivery addresses worked out. Safe to send to the browser. */
export type Film = {
  id: string
  title: string
  description: string
  alt: string
  ctaLabel: string
  ctaHref: string
  desktop: string
  mobile: string
  poster: string | null
  posterMobile: string | null
}

export type Category = { id: string; name: string; display_order: number }

export type Product = {
  id: string
  slug: string
  name: string
  category_id: string | null
  summary: string
  origin_country: string | null
  hs_code: string | null
  min_order: string | null
  packaging: string | null
  specifications: { label: string; value: string }[]
  image_public_id: string | null
  image_alt: string
  display_order: number
  status: Status
}

export type GalleryItem = {
  id: string
  kind: 'photo' | 'film'
  public_id: string
  caption: string
  alt_text: string
  category: string
  display_order: number
  status: Status
}

export type ContentRow = { key: string; value: Record<string, unknown>; status: Status }

export type Inquiry = {
  id: string
  reference: number
  submission_id: string
  kind: 'buy' | 'sell' | 'service' | 'other'
  name: string
  company: string | null
  email: string
  phone: string | null
  country: string | null
  product_text: string | null
  quantity: string | null
  destination: string | null
  incoterm: string | null
  message: string
  status: 'new' | 'replied' | 'closed' | 'spam'
  notified_at: string | null
  created_at: string
}

export type Result = { ok: boolean; message: string; id?: string }
