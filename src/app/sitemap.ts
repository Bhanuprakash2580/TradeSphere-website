import type { MetadataRoute } from 'next'
import { siteUrl } from '@/lib/config'
import { getProducts } from '@/lib/site'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ['', '/products', '/services/import', '/services/export', '/network', '/gallery', '/about', '/contact', '/privacy']
  return [...pages, ...(await getProducts()).map((p) => `/products/${p.slug}`)].map((path) => ({ url: siteUrl + path }))
}
