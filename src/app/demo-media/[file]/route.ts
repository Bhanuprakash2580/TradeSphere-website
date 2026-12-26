import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import path from 'node:path'
import { Readable } from 'node:stream'
import { demoCanWrite } from '@/lib/config'
import { demoFolder } from '@/lib/db-demo'

const TYPES: Record<string, string> = { mp4: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime', jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' }

/** Demo mode only: serves uploaded files, in parts when a video player asks for them. */
export async function GET(request: Request, context: RouteContext<'/demo-media/[file]'>) {
  const { file } = await context.params
  const name = /^[0-9a-f-]{36}\.(mp4|webm|mov|jpg|png|webp)$/.exec(file)
  if (!demoCanWrite || !name) return new Response('Not found', { status: 404 })
  const full = path.join(demoFolder, 'uploads', file)
  const info = await stat(full).catch(() => null)
  if (!info) return new Response('Not found', { status: 404 })
  const range = /^bytes=(\d+)-(\d*)$/.exec(request.headers.get('range') ?? '')
  const start = range ? Number(range[1]) : 0
  const end = range?.[2] ? Math.min(Number(range[2]), info.size - 1) : info.size - 1
  if (start > end) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${info.size}` } })
  return new Response(Readable.toWeb(createReadStream(full, { start, end })) as unknown as ReadableStream, {
    status: range ? 206 : 200,
    headers: {
      'content-type': TYPES[name[1]], 'content-length': String(end - start + 1), 'accept-ranges': 'bytes', 'x-content-type-options': 'nosniff',
      ...(range && { 'content-range': `bytes ${start}-${end}/${info.size}` }),
    },
  })
}
