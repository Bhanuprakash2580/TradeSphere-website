'use client'

import { useEffect, useRef, useState } from 'react'
import { finishUpload, startUpload } from '@/app/admin/actions'
import { checkFile, LIMITS, type UploadKind } from '@/lib/limits'

/**
 * Picks a file, uploads it with real progress, and puts the result in a hidden field.
 * Nothing changes on the site until the surrounding form is saved.
 */
export function Uploader({ kind, name, value = '', current, label, onDone }: {
  kind: UploadKind; name: string; value?: string; current?: string | null; label: string; onDone?: () => void
}) {
  const [saved, setSaved] = useState(value)
  const [preview, setPreview] = useState<string | null>(null)
  const [progress, setProgress] = useState<number | null>(null)
  const [error, setError] = useState('')
  const request = useRef<XMLHttpRequest | null>(null)
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview) }, [preview])
  useEffect(() => () => request.current?.abort(), [])

  async function upload(file: File) {
    setError('')
    const problem = checkFile(kind, file)
    if (problem) return setError(problem)
    setProgress(0)
    try {
      const ticket = await startUpload(kind, { type: file.type, size: file.size })
      if (!ticket.ok) throw new Error(ticket.message)
      await new Promise<void>((resolve, reject) => {
        const xhr = (request.current = new XMLHttpRequest())
        xhr.open('POST', ticket.url)
        xhr.upload.onprogress = (event) => event.lengthComputable && setProgress(Math.round((event.loaded / event.total) * 100))
        xhr.onload = () => (xhr.status < 300 ? resolve() : reject(new Error('The upload was refused. Check the file and try again.')))
        xhr.onerror = () => reject(new Error('The connection was lost during the upload. Try again.'))
        xhr.onabort = () => reject(new Error('Upload cancelled. Nothing was changed.'))
        if (ticket.fields) {
          const body = new FormData()
          for (const [key, field] of Object.entries(ticket.fields)) body.set(key, field)
          body.set('file', file)
          xhr.send(body)
        } else {
          xhr.setRequestHeader('content-type', file.type)
          xhr.send(file)
        }
      })
      const done = await finishUpload(kind, ticket.id, file.type)
      if (!done.ok) throw new Error(done.message)
      setSaved(done.value)
      setPreview(URL.createObjectURL(file))
      onDone?.()
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : 'The upload did not finish.')
    } finally {
      setProgress(null)
      request.current = null
      if (input.current) input.current.value = ''
    }
  }

  const shown = preview ?? current
  return (
    <div className="uploader">
      <input type="hidden" name={name} value={saved} />
      {shown && (kind === 'film'
        ? <video key={shown} src={shown} controls muted playsInline preload="metadata" />
        // eslint-disable-next-line @next/next/no-img-element -- a local preview
        : <img src={shown} alt="" />)}
      <div>
        <label className="file-button">
          <input ref={input} type="file" accept={Object.keys(LIMITS[kind].types).join()} disabled={progress !== null} onChange={(event) => { const file = event.target.files?.[0]; if (file) void upload(file) }} />
          <span>{shown ? `Replace ${label}` : `Upload ${label}`}</span>
        </label>
        <p className="note">{kind === 'film' ? 'MP4, MOV or WebM, up to 100 MB and 60 seconds. 10 to 15 seconds works best.' : 'JPG, PNG or WebP, up to 10 MB.'}</p>
        {progress !== null && (
          <p className="progress"><progress max={100} value={progress}>{progress}%</progress> {progress < 100 ? `${progress}%` : 'Checking the file…'} <button type="button" className="plain-button" onClick={() => request.current?.abort()}>Cancel</button></p>
        )}
        {preview && progress === null && <p className="result" data-ok="true" role="status">Uploaded. Save to use it.</p>}
        {error && <p className="error" role="alert">{error}</p>}
      </div>
    </div>
  )
}
