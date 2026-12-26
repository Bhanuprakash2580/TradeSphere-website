'use client'

import { useRouter } from 'next/navigation'
import { useRef, useState, useTransition } from 'react'
import type { Result } from '@/lib/types'

/** Runs an owner action, then shows what happened. Forms keep their answers if saving fails. */
export function ActionForm({ action, children, className, then, resetAfter }: {
  action: (form: FormData) => Promise<Result>; children: React.ReactNode; className?: string; then?: string; resetAfter?: boolean
}) {
  const [result, setResult] = useState<Result | null>(null)
  const [busy, start] = useTransition()
  const router = useRouter()
  return (
    <form
      className={className}
      aria-busy={busy}
      onSubmit={(event) => {
        event.preventDefault()
        if (busy) return
        const form = event.currentTarget
        const data = new FormData(form, (event.nativeEvent as SubmitEvent).submitter)
        start(async () => {
          const next = await action(data).catch((): Result => ({ ok: false, message: 'The connection was lost. Nothing was changed. Try again.' }))
          setResult(next ?? null)
          if (next?.ok && resetAfter) form.reset()
          if (next?.ok && then && next.id) router.replace(then + next.id)
        })
      }}
    >
      {children}
      <p role="status" className="result" data-ok={result?.ok}>{busy ? 'Saving…' : result?.message}</p>
    </form>
  )
}

/** A button for a single action. With `confirm`, it asks first and names what will be lost. */
export function ActionButton({ run, children, confirm, danger, label, then }: {
  run: () => Promise<Result>; children: React.ReactNode; confirm?: { title: string; text: string; yes: string }; danger?: boolean; label?: string; then?: string
}) {
  const [message, setMessage] = useState('')
  const [busy, start] = useTransition()
  const dialog = useRef<HTMLDialogElement>(null)
  const router = useRouter()
  const go = () => start(async () => {
    const result = await run().catch(() => ({ ok: false, message: 'The connection was lost. Try again.' }))
    dialog.current?.close()
    setMessage(result.ok ? '' : result.message)
    if (result.ok && then) router.replace(then)
  })
  return (
    <>
      <button type="button" className={danger ? 'plain-button danger' : 'plain-button'} disabled={busy} aria-label={label} onClick={() => (confirm ? dialog.current?.showModal() : go())}>{children}</button>
      {message && <span role="alert" className="error">{message}</span>}
      {confirm && (
        <dialog ref={dialog} aria-label={confirm.title}>
          <h2>{confirm.title}</h2>
          <p>{confirm.text}</p>
          <div className="row"><button type="button" className="plain-button" autoFocus onClick={() => dialog.current?.close()}>Keep it</button><button type="button" className="danger-button" disabled={busy} onClick={go}>{busy ? 'Deleting…' : confirm.yes}</button></div>
        </dialog>
      )}
    </>
  )
}
