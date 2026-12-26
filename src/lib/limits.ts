/** Upload limits, shared by the browser (quick feedback) and the server (the real check). */
export const LIMITS = {
  film: { bytes: 100 * 1024 * 1024, seconds: 60, types: { 'video/mp4': 'mp4', 'video/webm': 'webm', 'video/quicktime': 'mov' } },
  photo: { bytes: 10 * 1024 * 1024, seconds: 0, types: { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' } },
} as const

export type UploadKind = keyof typeof LIMITS

export function checkFile(kind: UploadKind, file: { type: string; size: number }): string | null {
  const limit = LIMITS[kind]
  if (!(file.type in limit.types)) {
    return kind === 'film' ? 'Choose an MP4, MOV or WebM film.' : 'Choose a JPG, PNG or WebP photo.'
  }
  if (file.size > limit.bytes) {
    return `This file is ${(file.size / 1048576).toFixed(0)} MB. The limit is ${limit.bytes / 1048576} MB.`
  }
  return file.size > 0 ? null : 'This file is empty.'
}
