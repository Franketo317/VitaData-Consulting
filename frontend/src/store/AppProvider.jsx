import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { api } from '../data/mockApi'
import { AppContext } from './context'
import { ToastViewport } from '../components/ui/Toast'

export function AppProvider({ children }) {
  const [catalogos, setCatalogos] = useState(null)
  const [loadingCatalogos, setLoadingCatalogos] = useState(true)
  const [toasts, setToasts] = useState([])
  const [revision, setRevision] = useState(0)
  const toastId = useRef(0)

  const dismissToast = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const pushToast = useCallback(
    (tipo, mensaje, detalle) => {
      toastId.current += 1
      const id = toastId.current
      setToasts((current) => [...current.slice(-3), { id, tipo, mensaje, detalle }])
      window.setTimeout(() => dismissToast(id), 5200)
    },
    [dismissToast],
  )

  const toast = useMemo(
    () => ({
      success: (mensaje, detalle) => pushToast('success', mensaje, detalle),
      error: (mensaje, detalle) => pushToast('error', mensaje, detalle),
      warning: (mensaje, detalle) => pushToast('warning', mensaje, detalle),
      info: (mensaje, detalle) => pushToast('info', mensaje, detalle),
    }),
    [pushToast],
  )

  const cargarCatalogos = useCallback(async () => {
    setLoadingCatalogos(true)
    try {
      const data = await api.getCatalogos()
      setCatalogos(data)
    } catch {
      setCatalogos(null)
    } finally {
      setLoadingCatalogos(false)
    }
  }, [])

  useEffect(() => {
    cargarCatalogos()
  }, [cargarCatalogos])

  const refresh = useCallback(() => setRevision((value) => value + 1), [])

  const resetDemo = useCallback(async () => {
    await api.resetDemo()
    await cargarCatalogos()
    refresh()
    toast.info('Datos restablecidos', 'Se restauró el padrón, las citas y la cola de triaje.')
  }, [cargarCatalogos, refresh, toast])

  const value = useMemo(
    () => ({
      catalogos,
      loadingCatalogos,
      reloadCatalogos: cargarCatalogos,
      revision,
      refresh,
      resetDemo,
      toasts,
      dismissToast,
      toast,
    }),
    [catalogos, loadingCatalogos, cargarCatalogos, revision, refresh, resetDemo, toasts, dismissToast, toast],
  )

  return (
    <AppContext.Provider value={value}>
      {children}
      <ToastViewport />
    </AppContext.Provider>
  )
}
