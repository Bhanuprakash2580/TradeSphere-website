'use client'

import { useState } from 'react'

const Icon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16v12H10l-5 4v-4H4z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg>
)

/** Floating chat button. Hidden until the owner adds a number; sample sites explain where to add it. */
export function WhatsApp({ number, sample }: { number: string; sample: boolean }) {
  const [help, setHelp] = useState(false)
  const digits = number.replace(/\D/g, '')
  if (digits.length >= 8) {
    return <a className="chat" href={`https://wa.me/${digits}`} target="_blank" rel="noopener noreferrer"><Icon />WhatsApp</a>
  }
  if (!sample) return null
  return (
    <>
      {help && <p className="chat-help" role="status">This opens a WhatsApp chat once the owner adds a number under Contact details in the dashboard.</p>}
      <button type="button" className="chat" aria-expanded={help} onClick={() => setHelp(!help)}><Icon />WhatsApp</button>
    </>
  )
}
