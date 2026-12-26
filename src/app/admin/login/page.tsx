import { redirect } from 'next/navigation'
import { ActionForm } from '@/components/admin/ui'
import { demoDashboardAllowed, isOwner } from '@/lib/auth'
import { isDemo } from '@/lib/config'
import { signIn } from '../actions'

export default async function Login() {
  if (await isOwner()) redirect('/admin')
  const demo = isDemo && (await demoDashboardAllowed())
  return (
    <main className="login">
      <h1>Owner sign-in</h1>
      {isDemo && !demo ? (
        <p>The dashboard is closed on this sample site. Connect Supabase to sign in here, or run the site on your own computer to try the demo.</p>
      ) : (
        <ActionForm action={signIn} className="panel">
          {demo ? (
            <p>Demo mode: no password is needed because this works only on your own computer. Changes are saved in the <code>.demo</code> folder.</p>
          ) : (
            <>
              <div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" autoComplete="username" required /></div>
              <div className="field"><label htmlFor="password">Password</label><input id="password" name="password" type="password" autoComplete="current-password" required /></div>
            </>
          )}
          <button className="button">{demo ? 'Open the demo dashboard' : 'Sign in'}</button>
        </ActionForm>
      )}
    </main>
  )
}
