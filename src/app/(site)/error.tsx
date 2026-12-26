'use client'

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <section className="page-head"><div className="wrap">
      <h1>This page did not load</h1>
      <p>The problem is on our side. Try again in a moment.</p>
      <button type="button" className="button" onClick={reset}>Try again</button>
    </div></section>
  )
}
