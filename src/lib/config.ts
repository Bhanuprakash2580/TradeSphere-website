import 'server-only'

/** Until Supabase is connected the site runs on sample content stored in `.demo/`. */
export const isDemo = !process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

/** Demo changes are written to disk only on a developer's computer, never on a deployed site. */
export const demoCanWrite = isDemo && process.env.NODE_ENV === 'development'

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '')

export const hasCloudinary = Boolean(
  process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET,
)
