'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

const LINKS = [
  ['/products', 'Products'],
  ['/services/import', 'Import'],
  ['/services/export', 'Export'],
  ['/network', 'Where we work'],
  ['/gallery', 'Gallery'],
  ['/about', 'About'],
] as const

export function Header({ name, notice, exit }: { name: string; notice: string; exit: boolean }) {
  const path = usePathname()
  const [openOn, setOpenOn] = useState<string | null>(null)
  const open = openOn === path // following a link closes the menu by itself
  const toggle = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setOpenOn(null); toggle.current?.focus() }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header className="header" data-open={open || undefined}>
      {notice && (
        <p className="notice">
          {notice}{' '}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- <Link> would fetch this early and switch preview off */}
          {exit && <a href="/admin/preview?off=1">Exit preview</a>}
        </p>
      )}
      <div className="wrap header-bar">
        <Link href="/" className="brand" aria-label={`${name}, home`}>
          <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M2 20h28l-4 8H7z" /><path d="M7 11h7v7H7zM16 11h7v7h-7zM11 3h7v7h-7z" /></svg>
          {name}
        </Link>
        <button ref={toggle} type="button" className="menu-button" aria-expanded={open} aria-controls="menu" onClick={() => setOpenOn(open ? null : path)}>
          {open ? 'Close' : 'Menu'}
        </button>
        <nav id="menu" aria-label="Main">
          <ul>
            {LINKS.map(([href, label]) => (
              <li key={href}><Link href={href} aria-current={path.startsWith(href) ? 'page' : undefined}>{label}</Link></li>
            ))}
            <li><Link href="/contact" className="button small" aria-current={path === '/contact' ? 'page' : undefined}>Request a quotation</Link></li>
          </ul>
        </nav>
      </div>
    </header>
  )
}
