'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const PAGES = [['/admin', 'Overview'], ['/admin/films', 'Homepage films'], ['/admin/products', 'Products'], ['/admin/gallery', 'Gallery'], ['/admin/content', 'Pages and company'], ['/admin/inquiries', 'Inquiries']] as const

export function AdminNav() {
  const path = usePathname()
  return (
    <nav aria-label="Dashboard"><ul>
      {PAGES.map(([href, label]) => <li key={href}><Link href={href} aria-current={(href === '/admin' ? path === href : path.startsWith(href)) ? 'page' : undefined}>{label}</Link></li>)}
    </ul></nav>
  )
}
