'use client'

import { useEffect, useRef, useState } from 'react'

export type Shot = { id: string; kind: 'photo' | 'film'; src: string; poster?: string; caption: string; alt: string; category: string }

export function GalleryGrid({ shots }: { shots: Shot[] }) {
  const [category, setCategory] = useState('')
  const [selected, setSelected] = useState<Shot | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const categories = [...new Set(shots.map((s) => s.category).filter(Boolean))]
  const visible = shots.filter((s) => !category || s.category === category)

  useEffect(() => {
    if (selected && !dialog.current?.open) dialog.current?.showModal()
    if (!selected && dialog.current?.open) dialog.current.close()
  }, [selected])

  return (
    <>
      {categories.length > 1 && (
        <div role="group" aria-label="Category" className="chips">
          {['', ...categories].map((name) => (
            <button key={name} type="button" aria-pressed={category === name} onClick={() => setCategory(name)}>{name || 'All'}</button>
          ))}
        </div>
      )}
      <div className="shots">
        {visible.map((shot) => (
          <figure key={shot.id} data-kind={shot.kind}>
            <button type="button" className="shot-button" onClick={() => setSelected(shot)} aria-label={`Open ${shot.caption || shot.alt}`}>
              {shot.kind === 'film'
                ? <video src={shot.src} poster={shot.poster} muted playsInline preload="none" aria-hidden="true" />
                // eslint-disable-next-line @next/next/no-img-element -- already sized by the CDN
                : <img src={shot.src} alt={shot.alt} loading="lazy" />}
              <span className="shot-open">{shot.kind === 'film' ? 'Play film' : 'View photo'}</span>
            </button>
            {shot.caption && <figcaption>{shot.caption}</figcaption>}
          </figure>
        ))}
      </div>
      <dialog
        ref={dialog}
        className="gallery-dialog"
        aria-label={selected?.caption || selected?.alt || 'Gallery item'}
        onCancel={(event) => { event.preventDefault(); dialog.current?.close(); setSelected(null) }}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.preventDefault()
            dialog.current?.close()
            setSelected(null)
          }
        }}
        onClose={() => setSelected(null)}
        onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close() }}
      >
        {selected && (
          <div className="gallery-dialog-inner">
            <button type="button" className="gallery-close" onClick={() => dialog.current?.close()} aria-label="Close gallery viewer">Close</button>
            {selected.kind === 'film'
              ? <video src={selected.src} poster={selected.poster} controls muted playsInline aria-label={selected.alt} />
              // eslint-disable-next-line @next/next/no-img-element -- already sized by the CDN
              : <img src={selected.src} alt={selected.alt} />}
            {(selected.caption || selected.alt) && <p>{selected.caption || selected.alt}</p>}
          </div>
        )}
      </dialog>
    </>
  )
}
