import { BadgeCheck, IdCard, UserRoundPlus } from 'lucide-react';
import {
  Button,
  Card,
  CardHeader,
  Field,
  InfoNote,
} from '../ui';
import { inputClass, selectClass } from '../styles';

export default function PatientsModule({
  paciente,
  setPaciente,
  onRegistrar,
  enviando,
}) {
  const update = (campo) => (event) =>
    setPaciente({ ...paciente, [campo]: event.target.value });

  return (
    <div className="mx-auto max-w-3xl">
      <Card>
        <CardHeader
          icon={UserRoundPlus}
          title="Alta de paciente y generación de NUHC"
          description="Reglas RN-01 / RN-02 · identificación única en la red."
        />
        <form onSubmit={onRegistrar} className="space-y-6 p-5 sm:p-6">
          <InfoNote icon={IdCard}>
            Al registrar al paciente se genera automáticamente su Número Único de
            Historia Clínica con formato{' '}
            <span className="font-mono font-semibold">HC-AAAA-000000</span>. No se
            permiten documentos duplicados.
          </InfoNote>

          <fieldset className="space-y-4">
            <legend className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-muted">
              Identificación
            </legend>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Tipo de documento" htmlFor="pac-tipo">
                <select
                  id="pac-tipo"
                  value={paciente.tipoDoc}
                  onChange={update('tipoDoc')}
                  className={selectClass}
                >
                  <option value="DNI">DNI (8 dígitos)</option>
                  <option value="CE">Carnet de extranjería</option>
                </select>
              </Field>
              <Field
                label="Número de documento"
                htmlFor="pac-doc"
                className="sm:col-span-2"
              >
                <input
                  id="pac-doc"
                  type="text"
                  required
                  maxLength={12}
                  placeholder="Ej. 48215673"
                  value={paciente.numDoc}
                  onChange={update('numDoc')}
                  className={inputClass}
                />
              </Field>
            </div>
          </fieldset>

          <div className="h-px bg-line" aria-hidden="true" />

          <fieldset className="space-y-4">
            <legend className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-muted">
              Datos personales
            </legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Nombres" htmlFor="pac-nombres">
                <input
                  id="pac-nombres"
                  type="text"
                  required
                  placeholder="Ej. María Fernanda"
                  value={paciente.nombres}
                  onChange={update('nombres')}
                  className={inputClass}
                />
              </Field>
              <Field label="Apellidos" htmlFor="pac-apellidos">
                <input
                  id="pac-apellidos"
                  type="text"
                  required
                  placeholder="Ej. Quispe Huamán"
                  value={paciente.apellidos}
                  onChange={update('apellidos')}
                  className={inputClass}
                />
              </Field>
              <Field label="Fecha de nacimiento" htmlFor="pac-fecha">
                <input
                  id="pac-fecha"
                  type="date"
                  required
                  value={paciente.fechaNac}
                  onChange={update('fechaNac')}
                  className={inputClass}
                />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Sexo" htmlFor="pac-sexo">
                  <select
                    id="pac-sexo"
                    value={paciente.sexo}
                    onChange={update('sexo')}
                    className={selectClass}
                  >
                    <option value="F">Femenino</option>
                    <option value="M">Masculino</option>
                  </select>
                </Field>
                <Field label="Seguro" htmlFor="pac-seguro">
                  <select
                    id="pac-seguro"
                    value={paciente.tipoSeguro}
                    onChange={update('tipoSeguro')}
                    className={selectClass}
                  >
                    <option value="SIS">SIS</option>
                    <option value="ESSALUD">EsSalud</option>
                    <option value="PARTICULAR">Particular</option>
                  </select>
                </Field>
              </div>
            </div>
          </fieldset>

          <div className="h-px bg-line" aria-hidden="true" />

          <fieldset className="space-y-4">
            <legend className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-muted">
              Contacto
            </legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Teléfono" htmlFor="pac-tel" hint="Opcional. Para recordatorios de cita.">
                <input
                  id="pac-tel"
                  type="tel"
                  placeholder="Ej. 987 654 321"
                  value={paciente.telefono}
                  onChange={update('telefono')}
                  className={inputClass}
                />
              </Field>
              <Field label="Dirección" htmlFor="pac-dir" hint="Opcional. Distrito y referencia.">
                <input
                  id="pac-dir"
                  type="text"
                  placeholder="Ej. Jr. Los Álamos 245, Surco"
                  value={paciente.direccion}
                  onChange={update('direccion')}
                  className={inputClass}
                />
              </Field>
            </div>
          </fieldset>

          <div className="flex flex-col gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-center gap-2 text-[0.7rem] text-muted">
              <BadgeCheck className="size-4 text-brand-600" aria-hidden="true" />
              Los datos se validan contra el padrón de la red.
            </p>
            <Button
              type="submit"
              disabled={enviando === 'paciente'}
              className="w-full sm:w-auto"
            >
              {enviando === 'paciente' ? (
                <>
                  <span className="size-1.5 animate-pulse rounded-full bg-current" aria-hidden="true" />
                  Registrando…
                </>
              ) : (
                'Registrar paciente y asignar NUHC'
              )}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
