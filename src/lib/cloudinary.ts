import 'server-only'
import { v2 as cloudinary } from 'cloudinary'
import { LIMITS, type UploadKind } from './limits'

const FOLDER = process.env.CLOUDINARY_FOLDER || 'site'

function sdk() {
  cloudinary.config({
    cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  })
  return cloudinary
}

const resource = (kind: UploadKind) => (kind === 'film' ? 'video' : 'image')
export const cloudId = (kind: UploadKind, id: string) => `${FOLDER}/${kind}s/${id}`

/** Signs exactly one upload, to an address the server chose. */
export function signUpload(kind: UploadKind, publicId: string) {
  const signed = {
    allowed_formats: Object.values(LIMITS[kind].types).join(','),
    overwrite: 'false',
    public_id: publicId,
    timestamp: Math.round(Date.now() / 1000),
  }
  const signature = sdk().utils.api_sign_request(signed, process.env.CLOUDINARY_API_SECRET!)
  return {
    url: `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/${resource(kind)}/upload`,
    fields: { ...signed, timestamp: String(signed.timestamp), signature, api_key: process.env.CLOUDINARY_API_KEY! },
  }
}

/** Reads the real file details from Cloudinary, because the browser's word is not proof. */
export async function verifyUpload(kind: UploadKind, publicId: string) {
  const file = await sdk().api.resource(publicId, { resource_type: resource(kind), media_metadata: true })
  const limit = LIMITS[kind]
  const problem =
    !(Object.values(limit.types) as string[]).includes(file.format) ? 'This file type is not supported.'
    : file.bytes > limit.bytes ? 'This file is too large.'
    : kind === 'film' && !(file.duration > 0) ? 'This file has no video in it.'
    : kind === 'film' && file.duration > limit.seconds ? `Films can be up to ${limit.seconds} seconds.`
    : null
  return { problem, details: { format: file.format, bytes: file.bytes, duration_s: file.duration ?? null, width: file.width, height: file.height } }
}

export async function deleteUpload(kind: UploadKind, publicId: string) {
  const { result } = await sdk().uploader.destroy(publicId, { resource_type: resource(kind), invalidate: true })
  if (result !== 'ok' && result !== 'not found') throw new Error(`Cloudinary could not delete the file: ${result}`)
}
