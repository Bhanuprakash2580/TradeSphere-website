import Link from 'next/link'
import { redirect } from 'next/navigation'
import { AdminNav } from '@/components/admin/nav'
import { isOwner } from '@/lib/auth'
import { isDemo } from '@/lib/config'
import { signOut } from '../actions'

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  if (!(await isOwner())) redirect('/admin/login')
  return (
    <div className="panel-layout">
      <aside>
        <Link href="/admin" className="admin-brand">Dashboard</Link>
        <AdminNav />
        <div className="aside-end">
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- <Link> would fetch this early and switch preview on */}
          <a href="/admin/preview">Preview site with drafts</a>
          <a href="/" target="_blank">Open live site</a>
          <form action={signOut}><button className="plain-button">Sign out</button></form>
          {isDemo && <p className="note">Demo mode. Changes stay on this computer.</p>}
        </div>
      </aside>
      <main>{children}</main>
    </div>
  )
}
