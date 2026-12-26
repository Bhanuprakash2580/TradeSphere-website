'use client'

import Link from 'next/link'
import { useState, useTransition } from 'react'
import { deleteFilm, reorderFilms, setFilmStatus } from '@/app/admin/actions'
import type { Status } from '@/lib/types'
import { ActionButton } from './ui'

type Row = { id: string; title: string; status: Status; poster: string | null; film: string | null }

export function FilmList({ films }: { films: Row[] }) {
  const [order, setOrder] = useState<string[] | null>(null) // only while a new order is being saved
  const [dragging, setDragging] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [busy, start] = useTransition()
  const rows = order ? order.flatMap((id) => films.find((f) => f.id === id) ?? []) : films
  const live = films.filter((f) => f.status === 'published').length

  function move(id: string, to: number) {
    const ids = rows.map((r) => r.id)
    const from = ids.indexOf(id)
    if (busy || from === to || to < 0 || to >= ids.length) return
    ids.splice(to, 0, ...ids.splice(from, 1))
    setOrder(ids)
    start(async () => {
      const result = await reorderFilms(ids).catch(() => ({ ok: false, message: 'The connection was lost. The order was not saved.' }))
      setMessage(result.message)
      setOrder(null)
    })
  }

  return (
    <>
      <p role="status" className="result">{message}</p>
      <ol className="film-list">
        {rows.map((film, index) => (
          <li key={film.id} draggable={!busy} data-dragging={dragging === film.id || undefined}
            onDragStart={(event) => { setDragging(film.id); event.dataTransfer.effectAllowed = 'move' }}
            onDragEnd={() => setDragging(null)}
            onDragOver={(event) => dragging && event.preventDefault()}
            onDrop={(event) => { event.preventDefault(); if (dragging) move(dragging, index) }}>
            <span className="position">{index + 1}</span>
            {/* eslint-disable-next-line @next/next/no-img-element -- small dashboard thumbnail */}
            {film.poster ? <img src={film.poster} alt="" /> : film.film ? <video src={`${film.film}#t=1`} muted preload="metadata" /> : <span className="no-poster" />}
            <div className="film-info">
              <Link href={`/admin/films/${film.id}`}>{film.title}</Link>
              <span className="tag" data-live={film.status === 'published'}>{film.status === 'published' ? (index === rows.findIndex((r) => r.status === 'published') ? 'Live, plays first' : 'Live') : 'Hidden'}</span>
            </div>
            <div className="row">
              <button type="button" className="plain-button" disabled={busy || index === 0} onClick={() => move(film.id, index - 1)} aria-label={`Move ${film.title} up`}>Up</button>
              <button type="button" className="plain-button" disabled={busy || index === rows.length - 1} onClick={() => move(film.id, index + 1)} aria-label={`Move ${film.title} down`}>Down</button>
              <ActionButton run={() => setFilmStatus(film.id, film.status === 'published' ? 'draft' : 'published')} label={`${film.status === 'published' ? 'Hide' : 'Publish'} ${film.title}`}>{film.status === 'published' ? 'Hide' : 'Publish'}</ActionButton>
              <ActionButton danger run={() => deleteFilm(film.id)} label={`Delete ${film.title}`}
                confirm={{ title: `Delete “${film.title}”?`, text: `The film file is deleted too, and this cannot be undone.${film.status === 'published' && live === 1 ? ' This is your only live film, so the homepage will show a still image.' : ''}`, yes: 'Delete film' }}>Delete</ActionButton>
            </div>
          </li>
        ))}
      </ol>
    </>
  )
}
