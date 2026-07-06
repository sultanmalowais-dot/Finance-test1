import { useEffect, useState } from 'react'

// Minimal hash router: '#/scorecard/abc' → ['scorecard', 'abc']
export function useRoute(): string[] {
  const [hash, setHash] = useState(() => window.location.hash)
  useEffect(() => {
    const onChange = () => setHash(window.location.hash)
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  const path = hash.replace(/^#\/?/, '')
  return path ? path.split('/').map(decodeURIComponent) : []
}

export function navigate(path: string) {
  window.location.hash = path.startsWith('/') ? `#${path}` : `#/${path}`
}

export function href(path: string) {
  return path.startsWith('/') ? `#${path}` : `#/${path}`
}
