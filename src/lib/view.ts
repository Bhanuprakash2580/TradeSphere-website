import type { ProductCard } from '@/components/product-grid'
import type { Stop } from '@/components/world-map'
import type { Content } from './content'
import { photoUrl } from './media'
import { PORTS, ROLES } from './ports'
import type { Category, Product } from './types'

export const toCard = (product: Product, categories: Category[]): ProductCard => ({
  slug: product.slug,
  name: product.name,
  summary: product.summary,
  category: categories.find((c) => c.id === product.category_id)?.name ?? '',
  origin: product.origin_country ?? '',
  minOrder: product.min_order ?? '',
  image: product.image_public_id && photoUrl(product.image_public_id, 800),
  alt: product.image_alt,
})

export const toStops = (network: Content['network']): Stop[] =>
  network.stops.flatMap(({ code, role }) => {
    const port = PORTS.find((p) => p.code === code)
    return port ? [{ ...port, role, label: { from: 'We buy from here', to: 'We ship to here', both: 'We buy from and ship to here' }[role] ?? ROLES[role] }] : []
  })
