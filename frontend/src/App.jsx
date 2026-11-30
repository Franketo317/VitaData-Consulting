import { useCallback, useEffect, useRef, useState } from 'react';
import PortalPage from './components/PortalPage';
import { Toast } from './components/ui';

export default function App() {
  const [alerta, setAlerta] = useState(null);
  const timerRef = useRef(null);

  const notificar = useCallback((mensaje, esError = false) => {
    if (!mensaje) return;
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setAlerta({ mensaje, esError });
    timerRef.current = window.setTimeout(() => setAlerta(null), 7000);
  }, []);

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    },
    [],
  );

  return (
    <div className="min-h-[100dvh] bg-canvas">
      <div className="animate-fade-in">
        <PortalPage
          initialTab="citas"
          notificar={notificar}
        />
      </div>

      <Toast alerta={alerta} onClose={() => setAlerta(null)} />
    </div>
  );
}
