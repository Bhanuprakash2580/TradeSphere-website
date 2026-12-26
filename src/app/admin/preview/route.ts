import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'
import type { NextRequest } from 'next/server'
import { isOwner } from '@/lib/auth'

/** Turns the owner's preview on or off. Drafts also need the owner's session on every page. */
export async function GET(request: NextRequest) {
  const draft = await draftMode()
  if (request.nextUrl.searchParams.has('off')) {
    draft.disable()
    redirect('/admin')
  }
  if (!(await isOwner())) redirect('/admin/login')
  draft.enable()
  redirect('/')
}
