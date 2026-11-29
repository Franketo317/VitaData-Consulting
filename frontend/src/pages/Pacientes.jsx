import { useState } from 'react'
import { ChevronRight, FilterX, IdCard, ShieldCheck, UserPlus, Users } from 'lucide-react'
import { api } from '../data/mockApi'
import { useAsync } from '../lib/useAsync'
import { useDebounced } from '../lib/useDebounced'
import { useApp } from '../store/useApp'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { DataTable } from '../components/ui/DataTable'
import { SearchInput, Select } from '../components/ui/Field'
import { Avatar, ErrorState, PageHeader, StatCard } from '../components/ui/Feedback'
import { BloqueoBadge, SeguroBadge } from '../components/StatusPills'
import { NewPacienteModal } from '../components/NewPacienteModal'
import { PacienteDetalle } from '../components/PacienteDetalle'
import { formatDate } from '../lib/format'

export function Pacientes({ navigate }) {
  const { revision } = useApp()
  const [query, setQuery] = useState('')
  const busqueda = useDebounced(query)
  const [seguro, setSeguro] = useState('Todos')
  const [bloqueo, setBloqueo] = useState('Todos')
  const [nuevoOpen, setNuevoOpen] = useState(false)
  const [selectedId, setSelectedId] = useState(null)

  const { data, loading, error, refetch } = useAsync(
    () => api.getPacientes({ q: busqueda, tipo_seguro: seguro, bloqueado: bloqueo }),
    [busqueda, seguro, bloqueo, revision],
  )

  const pacientes = data ?? []
  const bloqueados = pacientes.filter((p) => p.esta_bloqueado).length
  const conHistoria = pacientes.filter((p) => p.codigo_nuhc !== '—').length

  return (
    <>
      <PageHeader
        eyebrow="Padrón de pacientes"
        title="Pacientes"
        description="Consulta el padrón, la historia clínica y el estado de habilitación de cada paciente."
        actions={
          <Button size="sm" icon={UserPlus} onClick={() => setNuevoOpen(true)}>
            Nuevo paciente
          </Button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Pacientes en padrón" value={pacientes.length} icon={Users} tone="brand" loading={loading} hint="Coinciden con los filtros actuales" />
        <StatCard label="Con historia clínica" value={conHistoria} icon={IdCard} tone="sky" loading={loading} hint="Código NUHC generado" />
        <StatCard label="Con bloqueo activo" value={bloqueados} icon={ShieldCheck} tone={bloqueados ? 'rose' : 'emerald'} loading={loading} hint="Restricción de reservas web (RN-13)" />
      </div>

      <Card className="mt-4 overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-ink-100 p-4 lg:flex-row lg:items-center">
          <div className="lg:w-96">
            <SearchInput
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar por nombre, DNI o código NUHC…"
            />
          </div>
          <div className="flex flex-1 flex-wrap items-center gap-2">
            <Select
              value={seguro}
              onChange={(event) => setSeguro(event.target.value)}
              className="w-full sm:w-[170px]"
              aria-label="Filtrar por seguro"
            >
              <option value="Todos">Todos los seguros</option>
              {['SIS', 'EsSalud', 'Particular', 'Ninguno'].map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </Select>
            <Select
              value={bloqueo}
              onChange={(event) => setBloqueo(event.target.value)}
              className="w-full sm:w-[170px]"
              aria-label="Filtrar por bloqueo"
            >
              <option value="Todos">Todos los estados</option>
              <option value="Habilitados">Habilitados</option>
              <option value="Bloqueados">Bloqueados</option>
            </Select>
            {(query || seguro !== 'Todos' || bloqueo !== 'Todos') && (
              <Button
                variant="ghost"
                size="sm"
                icon={FilterX}
                onClick={() => {
                  setQuery('')
                  setSeguro('Todos')
                  setBloqueo('Todos')
                }}
              >
                Limpiar
              </Button>
            )}
            <span className="ml-auto text-[11.5px] text-ink-400">
              <span className="font-semibold text-ink-700">{pacientes.length}</span> resultados
            </span>
          </div>
        </div>

        {error ? (
          <ErrorState error={error} onRetry={refetch} />
        ) : (
          <DataTable
            loading={loading}
            rows={pacientes}
            getRowId={(row) => row.id_paciente}
            onRowClick={(row) => setSelectedId(row.id_paciente)}
            emptyTitle="Sin pacientes"
            emptyDescription="No se encontraron pacientes con los filtros seleccionados."
            emptyAction={
              <Button size="sm" icon={UserPlus} onClick={() => setNuevoOpen(true)}>
                Registrar paciente
              </Button>
            }
            columns={[
              {
                key: 'paciente',
                header: 'Paciente',
                render: (row) => (
                  <div className="flex items-center gap-2.5">
                    <Avatar nombres={row.nombres} apellidos={row.apellidos} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-[12.5px] font-semibold text-ink-900">{row.paciente}</p>
                      <p className="mt-0.5 text-[10.5px] text-ink-400">
                        {row.tipo_documento} {row.numero_documento}
                      </p>
                    </div>
                  </div>
                ),
              },
              {
                key: 'edad',
                header: 'Edad',
                render: (row) => <span className="tabular-nums text-[12.5px] text-ink-600">{row.edad} años</span>,
              },
              {
                key: 'tipo_seguro',
                header: 'Seguro',
                render: (row) => <SeguroBadge tipo={row.tipo_seguro} />,
              },
              {
                key: 'codigo_nuhc',
                header: 'Historia clínica',
                render: (row) => (
                  <span className="font-mono text-[11px] text-ink-500">{row.codigo_nuhc}</span>
                ),
              },
              {
                key: 'ultima_cita',
                header: 'Última cita',
                render: (row) =>
                  row.ultima_cita ? (
                    <div>
                      <p className="text-[11.5px] font-medium text-ink-700">
                        {formatDate(row.ultima_cita.fecha_programacion)}
                      </p>
                      <p className="truncate text-[10.5px] text-ink-400">{row.ultima_cita.nombre_especialidad}</p>
                    </div>
                  ) : (
                    <span className="text-[11.5px] text-ink-300">Sin citas</span>
                  ),
              },
              {
                key: 'esta_bloqueado',
                header: 'Estado',
                render: (row) => (
                  <BloqueoBadge bloqueado={row.esta_bloqueado} hasta={row.bloqueado_hasta} compact />
                ),
              },
              {
                key: 'acciones',
                header: '',
                align: 'right',
                render: () => <ChevronRight className="ml-auto h-4 w-4 text-ink-300" />,
              },
            ]}
          />
        )}
      </Card>

      <NewPacienteModal
        open={nuevoOpen}
        onClose={() => setNuevoOpen(false)}
        onCreated={(paciente) => {
          refetch()
          setSelectedId(paciente.id_paciente)
        }}
      />

      <PacienteDetalle
        idPaciente={selectedId}
        onClose={() => setSelectedId(null)}
        onAgendar={() => {
          setSelectedId(null)
          navigate('citas')
        }}
      />
    </>
  )
}
