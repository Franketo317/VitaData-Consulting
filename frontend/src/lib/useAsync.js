import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Ejecuta una promesa del mock API y expone loading/error/refetch.
 * `deps` permite refetch automático (fecha, filtros, revision del store).
 */
export function useAsync(fn, deps = []) {
  const [tick, setTick] = useState(0)
  const [state, setState] = useState({ data: null, loading: true, error: null })
  const fnRef = useRef(fn)

  useEffect(() => {
    fnRef.current = fn
  }, [fn])

  useEffect(() => {
    let alive = true
    setState((current) => ({ ...current, loading: true, error: null }))
    fnRef
      .current()
      .then((data) => {
        if (alive) setState({ data, loading: false, error: null })
      })
      .catch((error) => {
        if (alive) setState({ data: null, loading: false, error })
      })
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick])

  const refetch = useCallback(() => setTick((value) => value + 1), [])

  return { ...state, refetch }
}
