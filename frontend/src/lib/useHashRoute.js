import { useCallback, useEffect, useState } from 'react'

const ROUTES = [
  'dashboard',
  'citas',
  'triaje',
  'pacientes',
  'programacion',
  'consultas',
  'referencias',
  'infracciones',
]

function parseHash() {
  const raw = window.location.hash.replace(/^#\/?/, '').split('?')[0]
  return ROUTES.includes(raw) ? raw : 'dashboard'
}

export function useHashRoute() {
  const [route, setRoute] = useState(parseHash)

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHash())
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
    window.addEventListener('hashchange', onHashChange)
    if (!window.location.hash) {
      window.history.replaceState(null, '', '#/dashboard')
    }
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const navigate = useCallback((next) => {
    window.location.hash = `#/${next}`
  }, [])

  return [route, navigate]
}
