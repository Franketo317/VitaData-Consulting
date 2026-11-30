import {
  FileSearch,
  NotebookTabs,
  Search,
  X,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardHeader,
  EmptyState,
  PriorityBadge,
  TableSkeleton,
} from '../ui';
import { inputClass } from '../styles';

function formatFecha(value) {
  if (!value) return '—';

  const raw = String(value);
  const dateOnly = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);

  if (dateOnly) {
    const date = new Date(
      Number(dateOnly[1]),
      Number(dateOnly[2]) - 1,
      Number(dateOnly[3]),
    );
    return new Intl.DateTimeFormat('es-PE', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(date);
  }

  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return raw;
  return new Intl.DateTimeFormat('es-PE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export default function HistoryModule({
  nuhcBusqueda,
  setNuhcBusqueda,
  onBuscar,
  buscando,
  historial,
  buscado,
  onLimpiar,
}) {
  return (
    <Card>
      <CardHeader
        icon={NotebookTabs}
        title="Trazabilidad clínica por NUHC"
        description="Historial unificado de atenciones, diagnósticos y referencias."
        action={
          buscado ? (
            <Badge variant={historial.length > 0 ? 'success' : 'neutral'}>
              {historial.length} {historial.length === 1 ? 'atención' : 'atenciones'}
            </Badge>
          ) : null
        }
      />

      <div className="p-5 sm:p-6">
        <form onSubmit={onBuscar} className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <label htmlFor="buscar-nuhc" className="sr-only">
              Número Único de Historia Clínica
            </label>
            <input
              id="buscar-nuhc"
              type="text"
              placeholder="Ej. HC-2026-000001"
              value={nuhcBusqueda}
              onChange={(event) => setNuhcBusqueda(event.target.value)}
              className={`${inputClass} pl-10 font-mono`}
              autoComplete="off"
            />
          </div>
          <Button type="submit" disabled={buscando}>
            {buscando ? (
              <>
                <span className="size-1.5 animate-pulse rounded-full bg-current" aria-hidden="true" />
                Consultando…
              </>
            ) : (
              <>
                <Search className="size-4" aria-hidden="true" />
                Consultar
              </>
            )}
          </Button>
        </form>
        <p className="mt-2 text-[0.7rem] text-muted">
          Formato: <span className="font-mono">HC-AAAA-000000</span> · Cada consulta
          queda registrada para auditoría.
        </p>

        <div className="mt-6 overflow-x-auto rounded-card border border-line">
          <table className="w-full min-w-[48rem] text-left text-sm">
            <caption className="sr-only">
              Atenciones clínicas registradas para el NUHC consultado
            </caption>
            <thead className="bg-brand-50/60 text-[0.65rem] uppercase tracking-[0.12em] text-muted">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">Fecha</th>
                <th scope="col" className="px-4 py-3 font-semibold">Establecimiento</th>
                <th scope="col" className="px-4 py-3 font-semibold">Especialidad</th>
                <th scope="col" className="px-4 py-3 font-semibold">Prioridad</th>
                <th scope="col" className="px-4 py-3 font-semibold">Diagnóstico CIE</th>
                <th scope="col" className="px-4 py-3 font-semibold">Tratamiento / referencia</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/70">
              {buscando ? (
                <TableSkeleton rows={4} cols={6} />
              ) : !buscado ? (
                <tr>
                  <td colSpan={6}>
                    <EmptyState
                      icon={FileSearch}
                      title="Consulta la historia de un paciente"
                      description="Ingresa el NUHC para ver sus atenciones, diagnósticos y referencias en orden cronológico."
                    />
                  </td>
                </tr>
              ) : historial.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <EmptyState
                      icon={FileSearch}
                      title="Sin atenciones para ese NUHC"
                      description={`No encontramos registros clínicos asociados a ${buscado}. Verifica el código e inténtalo nuevamente.`}
                      action={
                        <Button variant="secondary" size="sm" onClick={onLimpiar}>
                          <X className="size-3.5" aria-hidden="true" />
                          Limpiar búsqueda
                        </Button>
                      }
                    />
                  </td>
                </tr>
              ) : (
                historial.map((item, index) => (
                  <tr
                    key={`${item.fechaAtencion ?? 'fecha'}-${index}`}
                    className="transition hover:bg-brand-50/40"
                  >
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-muted">
                      {formatFecha(
                        item.fechaAtencion ?? item.fecha_atencion ?? item.fecha,
                      )}
                    </td>
                    <td className="px-4 py-3 text-ink-soft">
                      {item.establecimiento ?? item.nombre_establecimiento ?? '—'}
                    </td>
                    <td className="px-4 py-3 font-medium text-ink">
                      {item.especialidad ?? item.nombre_especialidad ?? '—'}
                    </td>
                    <td className="px-4 py-3">
                      {item.prioridad ? (
                        <PriorityBadge prioridad={item.prioridad} />
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="px-4 py-3 text-ink-soft">
                      <span className="font-mono text-xs font-semibold text-brand-700">
                        {item.codigoCie ?? item.codigo_cie ?? '—'}
                      </span>{' '}
                      {item.diagnostico ?? item.descripcion_diagnostico ?? ''}
                    </td>
                    <td className="px-4 py-3 text-ink-soft">
                      {item.planTratamiento ??
                        item.plan_tratamiento ??
                        item.receta ??
                        '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Card>
  );
}
