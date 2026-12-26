'use client'

import { useSyncExternalStore } from 'react'

/** Follows a CSS media query. Returns `server` until the page is running in the browser. */
export function useMedia(query: string, server = false) {
  return useSyncExternalStore(
    (notify) => {
      const list = matchMedia(query)
      list.addEventListener('change', notify)
      return () => list.removeEventListener('change', notify)
    },
    () => matchMedia(query).matches,
    () => server,
  )
}

const saveData = () => Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData)
const never = () => () => {}

/** False when the visitor asked for less motion or less data. Films then wait for a press of Play. */
export function useAutoplay() {
  const reduced = useMedia('(prefers-reduced-motion: reduce)', true)
  const saving = useSyncExternalStore(never, saveData, () => true)
  return !reduced && !saving
}
