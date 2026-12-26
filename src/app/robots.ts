import type { MetadataRoute } from 'next'
import { isDemo, siteUrl } from '@/lib/config'

export default function robots(): MetadataRoute.Robots {
  return { rules: isDemo ? { userAgent: '*', disallow: '/' } : { userAgent: '*', allow: '/', disallow: '/admin' }, sitemap: `${siteUrl}/sitemap.xml` }
}
