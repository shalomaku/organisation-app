import { useSyncExternalStore } from 'react'

// Même seuil que le préfixe lg: de Tailwind (64rem).
export const DESKTOP_QUERY = '(min-width: 64rem)'

export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query)
      list.addEventListener('change', onChange)
      return () => list.removeEventListener('change', onChange)
    },
    () => window.matchMedia(query).matches,
  )
}
