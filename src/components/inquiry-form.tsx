'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, useTransition } from 'react'
import { sendInquiry, type InquiryResult } from '@/app/(site)/actions'

const KINDS = [['buy', 'Buy a product'], ['sell', 'Sell a product'], ['service', 'A service'], ['other', 'Something else']] as const
const TERMS = ['EXW', 'FCA', 'FAS', 'FOB', 'CFR', 'CIF', 'CPT', 'CIP', 'DAP', 'DPU', 'DDP']

export function InquiryForm({ products, chosen, email }: { products: string[]; chosen: string; email: string }) {
  const [kind, setKind] = useState<string>('buy')
  const [result, setResult] = useState<InquiryResult | null>(null)
  const [sending, start] = useTransition()
  const form = useRef<HTMLFormElement>(null)
  const done = useRef<HTMLHeadingElement>(null)
  const submission = useRef('')
  const errors = result?.errors ?? {}

  useEffect(() => {
    if (result?.ok) done.current?.focus()
    else if (result?.errors) form.current?.querySelector<HTMLElement>('[aria-invalid=true]')?.focus()
  }, [result])

  if (result?.ok) {
    return (
      <div className="sent">
        <h2 ref={done} tabIndex={-1}>Inquiry {result.reference} received</h2>
        <p>{result.message}</p>
        <button type="button" className="button" onClick={() => { submission.current = ''; setResult(null); setKind('buy') }}>Send another inquiry</button>
      </div>
    )
  }

  const input = (name: string, label: string, props: React.ComponentProps<'input'> = {}, note?: string) => (
    <div className="field">
      <label htmlFor={name}>{label}{!props.required && <small> optional</small>}</label>
      <input id={name} name={name} maxLength={160} {...props} aria-invalid={errors[name] ? true : undefined} aria-describedby={errors[name] ? `${name}-error` : note ? `${name}-note` : undefined} />
      {errors[name] ? <p id={`${name}-error`} className="error">{errors[name]}</p> : note && <p id={`${name}-note`} className="note">{note}</p>}
    </div>
  )

  return (
    <form
      ref={form}
      noValidate
      className="form"
      onSubmit={(event) => {
        event.preventDefault() // keeps every answer in place if sending fails
        if (sending) return
        const data = new FormData(event.currentTarget)
        submission.current ||= crypto.randomUUID()
        data.set('submission_id', submission.current)
        start(async () => {
          const failed: InquiryResult = { ok: false, message: `We could not send your inquiry. Your answers are still here. Try again${email ? `, or email ${email}` : ''}.` }
          setResult(await sendInquiry(data).catch(() => failed))
        })
      }}
    >
      <fieldset>
        <legend>What do you need?</legend>
        <div className="choices">
          {KINDS.map(([value, label]) => (
            <label key={value}><input type="radio" name="kind" value={value} checked={kind === value} onChange={() => setKind(value)} /><span>{label}</span></label>
          ))}
        </div>
      </fieldset>

      {kind !== 'other' && (
        <fieldset className="two">
          <legend>{kind === 'service' ? 'Your shipment' : 'The goods'}</legend>
          {input('product', kind === 'service' ? 'What is being shipped' : 'Product', { required: true, defaultValue: chosen, list: 'product-list', autoComplete: 'off' })}
          <datalist id="product-list">{products.map((name) => <option key={name} value={name} />)}</datalist>
          {input('quantity', 'Quantity', { maxLength: 80 }, 'For example: 2 containers, 500 kg')}
          {input('destination', 'Destination port or city')}
          <div className="field">
            <label htmlFor="incoterm">Delivery term<small> optional</small></label>
            <select id="incoterm" name="incoterm" defaultValue="">
              <option value="">Not sure</option>
              {TERMS.map((term) => <option key={term}>{term}</option>)}
            </select>
          </div>
        </fieldset>
      )}

      <fieldset className="two">
        <legend>Your details</legend>
        {input('name', 'Name', { required: true, autoComplete: 'name', maxLength: 120 })}
        {input('email', 'Email', { required: true, type: 'email', autoComplete: 'email' })}
        {input('company', 'Company', { autoComplete: 'organization' })}
        {input('country', 'Country', { autoComplete: 'country-name', maxLength: 80 })}
        {input('phone', 'Phone or WhatsApp', { type: 'tel', autoComplete: 'tel', maxLength: 40 }, 'Only if you would like a call')}
      </fieldset>

      <div className="field">
        <label htmlFor="message">Message{kind !== 'other' && <small> optional</small>}</label>
        <textarea id="message" name="message" rows={4} maxLength={4000} aria-invalid={errors.message ? true : undefined} aria-describedby={errors.message ? 'message-error' : undefined} />
        {errors.message && <p id="message-error" className="error">{errors.message}</p>}
      </div>

      <div className="trap" aria-hidden="true"><label>Leave this empty<input name="website" tabIndex={-1} autoComplete="off" /></label></div>

      <div className="field">
        <label className="agree"><input type="checkbox" name="consent" value="yes" aria-invalid={errors.consent ? true : undefined} aria-describedby={errors.consent ? 'consent-error' : undefined} /><span>Use these details to reply to me. See the <Link href="/privacy">privacy page</Link>.</span></label>
        {errors.consent && <p id="consent-error" className="error">{errors.consent}</p>}
      </div>

      <div className="form-end">
        <button className="button" disabled={sending}>{sending ? 'Sending…' : 'Send inquiry'}</button>
        <p role="alert" className="error">{result && !result.ok ? result.message : ''}</p>
      </div>
    </form>
  )
}
