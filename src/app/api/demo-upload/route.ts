import { createWriteStream } from 'node:fs'
import { mkdir, unlink } from 'node:fs/promises'
import path from 'node:path'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import type { ReadableStream } from 'node:stream/web'
import { z } from 'zod'
import { isOwner } from '@/lib/auth'
import { demoCanWrite } from '@/lib/config'
import { demoFolder } from '@/lib/db-demo'
import { checkFile, LIMITS } from '@/lib/limits'

/** Demo mode only: stands in for Cloudinary by saving the file on this computer. */
export async function POST(request: Request) {
  if (!demoCanWrite) return new Response('Not found', { status: 404 })
  if (!(await isOwner())) return new Response('Please sign in as the owner.', { status: 403 })
  const query = new URL(request.url).searchParams
  const input = z.object({ kind: z.enum(['film', 'photo']), id: z.uuid() }).safeParse({ kind: query.get('kind'), id: query.get('id') })
  const type = request.headers.get('content-type') ?? ''
  if (!input.success || !request.body) return new Response('Bad request', { status: 400 })
  const { kind, id } = input.data
  const problem = checkFile(kind, { type, size: Number(request.headers.get('content-length')) || 1 })
  if (problem) return new Response(problem, { status: 415 })

  const folder = path.join(demoFolder, 'uploads')
  await mkdir(folder, { recursive: true })
  const target = path.join(folder, `${id}.${(LIMITS[kind].types as Record<string, string>)[type]}`)
  let size = 0
  try {
    await pipeline(
      Readable.fromWeb(request.body as ReadableStream),
      async function* (chunks) {
        for await (const chunk of chunks) {
          size += chunk.length
          if (size > LIMITS[kind].bytes) throw new Error('Too large')
          yield chunk
        }
      },
      createWriteStream(target, { flags: 'wx' }),
    )
    return new Response(null, { status: 204 })
  } catch {
    await unlink(target).catch(() => {})
    return new Response('The upload did not finish.', { status: 400 })
  }
}
