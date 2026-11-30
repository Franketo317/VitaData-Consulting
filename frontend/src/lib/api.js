const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const NETWORK_ERROR = 'No se pudo conectar con el servidor. Verifica que el backend esté en ejecución.';

async function request(path, options = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);

  try {
    const response = await fetch(`${API_URL}${path}`, {
      ...options,
      signal: controller.signal,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(options.headers ?? {}),
      },
    });

    const data = await response.json().catch(() => null);

    if (!data || typeof data !== 'object') {
      return { ok: false, error: 'El servidor devolvió una respuesta no válida.' };
    }

    return data;
  } catch {
    return { ok: false, error: NETWORK_ERROR };
  } finally {
    clearTimeout(timeout);
  }
}

function post(path, body) {
  return request(path, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export const api = {
  health: () => request('/health'),
  disponibilidad: () => request('/disponibilidad'),
  colaTriaje: () => request('/cola-triaje'),
  registrarPaciente: (data) => post('/pacientes', data),
  reservarCita: (data) => post('/citas/reservar', data),
  gestionarEstadoCita: (data) => post('/citas/estado', data),
  registrarAtencion: (data) => post('/atencion-integral', data),
  historial: (nuhc) => request(`/historial/${encodeURIComponent(nuhc)}`),
};
