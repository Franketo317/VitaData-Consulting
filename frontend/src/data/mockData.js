/**
 * Datos ficticios alineados 1:1 con el esquema `db_citas_triaje_minsa`.
 * Los nombres de propiedades respetan exactamente las columnas SQL.
 * este archivo no realiza ninguna conexión a base de datos.
 * Sirve como contrato de referencia para el backend real.
 */
import { addDaysISO, pad2 } from '../lib/format'

const D = (offset) => addDaysISO(offset)
const DT = (offset, time) => `${addDaysISO(offset)} ${time}`

/* -------------------------------------------------------------------------- */
/* A. Estructura prestacional e infraestructura                               */
/* -------------------------------------------------------------------------- */

export const red_prestacional = [
  { id_red: 1, nombre_red: 'Red Lima Centro', region: 'Lima Metropolitana' },
  { id_red: 2, nombre_red: 'Red Lima Este', region: 'Lima Metropolitana' },
  { id_red: 3, nombre_red: 'Red Callao', region: 'Callao' },
]

export const establecimiento_salud = [
  {
    id_establecimiento: 1,
    id_red: 1,
    codigo_renaes: '00000123',
    nombre_establecimiento: 'Hospital Nacional Dos de Mayo',
    nivel_atencion: 'III-2',
    direccion: 'Av. Miguel Grau 13, Cercado de Lima',
  },
  {
    id_establecimiento: 2,
    id_red: 1,
    codigo_renaes: '00000456',
    nombre_establecimiento: 'Hospital Nacional San Bartolomé',
    nivel_atencion: 'III-1',
    direccion: 'Av. Alfonso Ugarte 825, Cercado de Lima',
  },
  {
    id_establecimiento: 3,
    id_red: 2,
    codigo_renaes: '00000789',
    nombre_establecimiento: 'C.S. San Juan de Lurigancho',
    nivel_atencion: 'I-3',
    direccion: 'Av. Próceres de la Independencia 1200, SJL',
  },
  {
    id_establecimiento: 4,
    id_red: 2,
    codigo_renaes: '00001012',
    nombre_establecimiento: 'P.S. Santa Anita',
    nivel_atencion: 'I-2',
    direccion: 'Av. Los Álamos 340, Santa Anita',
  },
  {
    id_establecimiento: 5,
    id_red: 3,
    codigo_renaes: '00001345',
    nombre_establecimiento: 'Hospital Daniel Alcides Carrión',
    nivel_atencion: 'II-2',
    direccion: 'Av. Guardia Chalaca 2176, Callao',
  },
]

export const consultorio = [
  { id_consultorio: 1, id_establecimiento: 1, numero_consultorio: '101', piso_sector: 'Piso 1 · Ala A' },
  { id_consultorio: 2, id_establecimiento: 1, numero_consultorio: '102', piso_sector: 'Piso 1 · Ala A' },
  { id_consultorio: 3, id_establecimiento: 1, numero_consultorio: '203', piso_sector: 'Piso 2 · Ala B' },
  { id_consultorio: 4, id_establecimiento: 1, numero_consultorio: '305', piso_sector: 'Piso 3 · Ala C' },
  { id_consultorio: 5, id_establecimiento: 2, numero_consultorio: '104', piso_sector: 'Piso 1 · Pediatría' },
  { id_consultorio: 6, id_establecimiento: 2, numero_consultorio: '210', piso_sector: 'Piso 2 · Ginecología' },
  { id_consultorio: 7, id_establecimiento: 3, numero_consultorio: '01', piso_sector: 'Piso 1 · Consultorios externos' },
  { id_consultorio: 8, id_establecimiento: 4, numero_consultorio: '02', piso_sector: 'Piso 1 · Medicina general' },
  { id_consultorio: 9, id_establecimiento: 5, numero_consultorio: '401', piso_sector: 'Piso 4 · Cardiología' },
]

/* -------------------------------------------------------------------------- */
/* B. Padrón de pacientes e historia clínica                                  */
/* -------------------------------------------------------------------------- */

export const paciente = [
  { id_paciente: 1, tipo_documento: 'DNI', numero_documento: '45781203', nombres: 'Rosa Elvira', apellidos: 'Mamani Quispe', tipo_seguro: 'SIS', direccion: 'Av. Aviación 2456, San Borja', fecha_nacimiento: '1968-03-14', esta_bloqueado: false, bloqueado_hasta: null },
  { id_paciente: 2, tipo_documento: 'DNI', numero_documento: '09876543', nombres: 'Carlos Alberto', apellidos: 'Sánchez Ruiz', tipo_seguro: 'EsSalud', direccion: 'Jr. Puno 512, Cercado de Lima', fecha_nacimiento: '1955-11-02', esta_bloqueado: false, bloqueado_hasta: null },
  { id_paciente: 3, tipo_documento: 'DNI', numero_documento: '73456789', nombres: 'María Fernanda', apellidos: 'López García', tipo_seguro: 'SIS', direccion: 'Av. Los Jardines 120, SJL', fecha_nacimiento: '1992-07-21', esta_bloqueado: false, bloqueado_hasta: null },
  { id_paciente: 4, tipo_documento: 'DNI', numero_documento: '10293847', nombres: 'José Antonio', apellidos: 'Ramírez Flores', tipo_seguro: 'Particular', direccion: 'Calle Las Begonias 89, Surco', fecha_nacimiento: '1980-01-30', esta_bloqueado: true, bloqueado_hasta: DT(8, '10:15:00') },
  { id_paciente: 5, tipo_documento: 'DNI', numero_documento: '46781234', nombres: 'Ana Lucía', apellidos: 'Torres Campos', tipo_seguro: 'EsSalud', direccion: 'Av. Universitaria 3400, Los Olivos', fecha_nacimiento: '1988-05-09', esta_bloqueado: false, bloqueado_hasta: null },
  { id_paciente: 6, tipo_documento: 'DNI', numero_documento: '08123456', nombres: 'Luis Miguel', apellidos: 'Herrera Ponce', tipo_seguro: 'SIS', direccion: 'Jr. Ayacucho 780, Cercado de Lima', fecha_nacimiento: '1949-09-17', esta_bloqueado: false, bloqueado_hasta: null },
  { id_paciente: 7, tipo_documento: 'DNI', numero_documento: '75123489', nombres: 'Sofía Isabel', apellidos: 'Núñez Rojas', tipo_seguro: 'SIS', direccion: 'Av. Grau 1120, La Victoria', fecha_nacimiento: '1995-12-05', esta_bloqueado: false, bloqueado_hasta: null },
  { id_paciente: 8, tipo_documento: 'DNI', numero_documento: '45123987', nombres: 'Pedro Pablo', apellidos: 'Ccahuana Loayza', tipo_seguro: 'SIS', direccion: 'Av. Pachacútec 890, Villa El Salvador', fecha_nacimiento: '1972-02-28', esta_bloqueado: false, bloqueado_hasta: null },
  { id_paciente: 9, tipo_documento: 'DNI', numero_documento: '70987654', nombres: 'Lucía Beatriz', apellidos: 'Fernández Soto', tipo_seguro: 'EsSalud', direccion: 'Av. Brasil 2100, Jesús María', fecha_nacimiento: '1990-08-11', esta_bloqueado: false, bloqueado_hasta: null },
  { id_paciente: 10, tipo_documento: 'DNI', numero_documento: '81234567', nombres: 'Mateo Sebastián', apellidos: 'Vargas Ríos', tipo_seguro: 'SIS', direccion: 'Jr. Amazonas 450, Breña', fecha_nacimiento: '2018-04-19', esta_bloqueado: false, bloqueado_hasta: null },
  { id_paciente: 11, tipo_documento: 'DNI', numero_documento: '06789012', nombres: 'Elena Victoria', apellidos: 'Rojas Medina', tipo_seguro: 'EsSalud', direccion: 'Av. Salaverry 3400, San Isidro', fecha_nacimiento: '1961-06-23', esta_bloqueado: true, bloqueado_hasta: DT(5, '15:20:00') },
  { id_paciente: 12, tipo_documento: 'DNI', numero_documento: '76543210', nombres: 'Diego Alonso', apellidos: 'Paredes Chávez', tipo_seguro: 'Particular', direccion: 'Calle San Martín 234, Miraflores', fecha_nacimiento: '1993-10-14', esta_bloqueado: false, bloqueado_hasta: null },
  { id_paciente: 13, tipo_documento: 'DNI', numero_documento: '42345678', nombres: 'Carmen Julia', apellidos: 'Huamán Ticona', tipo_seguro: 'SIS', direccion: 'Av. Canto Grande 1560, SJL', fecha_nacimiento: '1975-03-08', esta_bloqueado: false, bloqueado_hasta: null },
  { id_paciente: 14, tipo_documento: 'CE', numero_documento: '001234567', nombres: 'Roberto Carlos', apellidos: 'Salazar Peña', tipo_seguro: 'Particular', direccion: 'Av. Javier Prado 4100, La Molina', fecha_nacimiento: '1983-12-01', esta_bloqueado: false, bloqueado_hasta: null },
  { id_paciente: 15, tipo_documento: 'DNI', numero_documento: '78901234', nombres: 'Valeria Nicole', apellidos: 'Campos Espinoza', tipo_seguro: 'SIS', direccion: 'Av. Metropolitana 780, Santa Anita', fecha_nacimiento: '2001-09-26', esta_bloqueado: false, bloqueado_hasta: null },
  { id_paciente: 16, tipo_documento: 'DNI', numero_documento: '07567890', nombres: 'Jorge Enrique', apellidos: 'Salinas Vega', tipo_seguro: 'EsSalud', direccion: 'Jr. Cusco 920, Cercado de Lima', fecha_nacimiento: '1958-07-07', esta_bloqueado: false, bloqueado_hasta: null },
  { id_paciente: 17, tipo_documento: 'DNI', numero_documento: '72345678', nombres: 'Daniela Alejandra', apellidos: 'Ruiz Torres', tipo_seguro: 'EsSalud', direccion: 'Av. Arequipa 3850, San Isidro', fecha_nacimiento: '1997-01-18', esta_bloqueado: false, bloqueado_hasta: null },
  { id_paciente: 18, tipo_documento: 'DNI', numero_documento: '43890123', nombres: 'Miguel Ángel', apellidos: 'Quispe Huanca', tipo_seguro: 'SIS', direccion: 'Av. Miguel Grau 340, Callao', fecha_nacimiento: '1969-11-29', esta_bloqueado: false, bloqueado_hasta: null },
  { id_paciente: 19, tipo_documento: 'DNI', numero_documento: '09871234', nombres: 'Patricia Roxana', apellidos: 'León Díaz', tipo_seguro: 'SIS', direccion: 'Av. Los Héroes 1200, SJL', fecha_nacimiento: '1984-02-15', esta_bloqueado: true, bloqueado_hasta: DT(11, '09:40:00') },
  { id_paciente: 20, tipo_documento: 'DNI', numero_documento: '74567890', nombres: 'Andrés Felipe', apellidos: 'Castro Molina', tipo_seguro: 'Particular', direccion: 'Calle Cantuarias 180, Miraflores', fecha_nacimiento: '1991-06-03', esta_bloqueado: false, bloqueado_hasta: null },
  { id_paciente: 21, tipo_documento: 'DNI', numero_documento: '40123456', nombres: 'Rosa María', apellidos: 'Espinoza Flores', tipo_seguro: 'SIS', direccion: 'Av. Santa Rosa 560, Ate', fecha_nacimiento: '1978-04-12', esta_bloqueado: false, bloqueado_hasta: null },
  { id_paciente: 22, tipo_documento: 'DNI', numero_documento: '79876543', nombres: 'Gabriel Alejandro', apellidos: 'Mendoza Ríos', tipo_seguro: 'SIS', direccion: 'Jr. Huallaga 340, Cercado de Lima', fecha_nacimiento: '2004-08-30', esta_bloqueado: false, bloqueado_hasta: null },
  { id_paciente: 23, tipo_documento: 'DNI', numero_documento: '71234567', nombres: 'Katherine Paola', apellidos: 'Vargas Luna', tipo_seguro: 'EsSalud', direccion: 'Av. Colonial 2200, Callao', fecha_nacimiento: '1994-03-22', esta_bloqueado: false, bloqueado_hasta: null },
  { id_paciente: 24, tipo_documento: 'DNI', numero_documento: '06543210', nombres: 'Hugo Enrique', apellidos: 'Delgado Prado', tipo_seguro: 'EsSalud', direccion: 'Av. Guardia Civil 1200, San Borja', fecha_nacimiento: '1952-10-09', esta_bloqueado: false, bloqueado_hasta: null },
  { id_paciente: 25, tipo_documento: 'DNI', numero_documento: '77654321', nombres: 'Camila Fernanda', apellidos: 'Rojas Aguirre', tipo_seguro: 'Particular', direccion: 'Av. Benavides 2450, Surco', fecha_nacimiento: '1999-12-17', esta_bloqueado: false, bloqueado_hasta: null },
  { id_paciente: 26, tipo_documento: 'DNI', numero_documento: '82345678', nombres: 'Sebastián Ignacio', apellidos: 'Ponce Valdivia', tipo_seguro: 'SIS', direccion: 'Av. Próceres 3400, SJL', fecha_nacimiento: '2016-05-25', esta_bloqueado: false, bloqueado_hasta: null },
]

const aperturas = [
  '2019-04-12', '2017-08-03', '2021-01-19', '2022-06-27', '2020-11-05',
  '2016-02-14', '2023-03-08', '2018-09-21', '2021-07-30', '2024-01-11',
  '2015-05-06', '2022-12-02', '2019-10-17', '2023-08-24', '2024-03-13',
  '2014-11-28', '2022-04-05', '2020-06-16', '2021-09-09', '2023-01-26',
  '2018-03-30', '2024-05-20', '2022-10-07', '2013-07-15', '2023-11-02',
  '2024-02-29',
]

export const historia_clinica = paciente.map((p, i) => ({
  id_historia: i + 1,
  id_paciente: p.id_paciente,
  codigo_nuhc: `HC-${aperturas[i].replaceAll('-', '')}-${pad2(p.id_paciente).padStart(5, '0')}`,
  fecha_apertura: aperturas[i],
  estado: p.id_paciente === 14 ? 'Transferida' : p.id_paciente === 24 ? 'Archivada' : 'Activa',
}))

/* -------------------------------------------------------------------------- */
/* C. Personal médico y especialidades                                        */
/* -------------------------------------------------------------------------- */

export const medico = [
  { id_medico: 1, colegiatura_cmp: '45621', nombres: 'Juan Carlos', apellidos: 'Quispe Rojas', estado_activo: true },
  { id_medico: 2, colegiatura_cmp: '38902', nombres: 'María Elena', apellidos: 'Torres Vega', estado_activo: true },
  { id_medico: 3, colegiatura_cmp: '51234', nombres: 'Luis Alberto', apellidos: 'Mendoza Paredes', estado_activo: true },
  { id_medico: 4, colegiatura_cmp: '29876', nombres: 'Ana Cecilia', apellidos: 'Ríos Salazar', estado_activo: true },
  { id_medico: 5, colegiatura_cmp: '44120', nombres: 'Jorge Antonio', apellidos: 'Huamán Lazo', estado_activo: true },
  { id_medico: 6, colegiatura_cmp: '33456', nombres: 'Patricia Isabel', apellidos: 'Chávez Núñez', estado_activo: true },
  { id_medico: 7, colegiatura_cmp: '47890', nombres: 'Ricardo Manuel', apellidos: 'Salinas Castro', estado_activo: true },
  { id_medico: 8, colegiatura_cmp: '36112', nombres: 'Silvia Roxana', apellidos: 'Paredes León', estado_activo: true },
  { id_medico: 9, colegiatura_cmp: '40021', nombres: 'Fernando José', apellidos: 'Aguilar Ramos', estado_activo: true },
  { id_medico: 10, colegiatura_cmp: '28765', nombres: 'Carmen Rosa', apellidos: 'Villanueva Díaz', estado_activo: false },
]

export const especialidad = [
  { id_especialidad: 1, nombre_especialidad: 'Medicina General' },
  { id_especialidad: 2, nombre_especialidad: 'Pediatría' },
  { id_especialidad: 3, nombre_especialidad: 'Ginecología y Obstetricia' },
  { id_especialidad: 4, nombre_especialidad: 'Cardiología' },
  { id_especialidad: 5, nombre_especialidad: 'Dermatología' },
  { id_especialidad: 6, nombre_especialidad: 'Traumatología' },
  { id_especialidad: 7, nombre_especialidad: 'Oftalmología' },
  { id_especialidad: 8, nombre_especialidad: 'Odontología' },
  { id_especialidad: 9, nombre_especialidad: 'Neurología' },
  { id_especialidad: 10, nombre_especialidad: 'Endocrinología' },
]

export const medico_especialidad = [
  { id_medico: 1, id_especialidad: 1, registro_rne: 'RNE-10021' },
  { id_medico: 2, id_especialidad: 2, registro_rne: 'RNE-10022' },
  { id_medico: 3, id_especialidad: 1, registro_rne: 'RNE-10023' },
  { id_medico: 4, id_especialidad: 3, registro_rne: 'RNE-10024' },
  { id_medico: 5, id_especialidad: 6, registro_rne: 'RNE-10025' },
  { id_medico: 6, id_especialidad: 5, registro_rne: 'RNE-10026' },
  { id_medico: 7, id_especialidad: 4, registro_rne: 'RNE-10027' },
  { id_medico: 8, id_especialidad: 7, registro_rne: 'RNE-10028' },
  { id_medico: 9, id_especialidad: 9, registro_rne: 'RNE-10029' },
  { id_medico: 10, id_especialidad: 10, registro_rne: 'RNE-10030' },
  { id_medico: 6, id_especialidad: 8, registro_rne: 'RNE-10031' },
  { id_medico: 4, id_especialidad: 10, registro_rne: 'RNE-10032' },
]

/* -------------------------------------------------------------------------- */
/* D. Oferta médica, reserva de citas y penalizaciones                        */
/* -------------------------------------------------------------------------- */

export const programacion_medica = [
  { id_programacion: 1, id_medico: 1, id_especialidad: 1, id_consultorio: 1, fecha_programacion: D(0), turno: 'Mañana', hora_inicio: '08:00', hora_fin: '12:00', duracion_bloque_min: 20 },
  { id_programacion: 2, id_medico: 2, id_especialidad: 2, id_consultorio: 5, fecha_programacion: D(0), turno: 'Mañana', hora_inicio: '08:00', hora_fin: '11:00', duracion_bloque_min: 15 },
  { id_programacion: 3, id_medico: 4, id_especialidad: 3, id_consultorio: 6, fecha_programacion: D(0), turno: 'Mañana', hora_inicio: '09:00', hora_fin: '12:00', duracion_bloque_min: 30 },
  { id_programacion: 4, id_medico: 5, id_especialidad: 6, id_consultorio: 4, fecha_programacion: D(0), turno: 'Mañana', hora_inicio: '08:00', hora_fin: '12:00', duracion_bloque_min: 20 },
  { id_programacion: 5, id_medico: 6, id_especialidad: 5, id_consultorio: 3, fecha_programacion: D(0), turno: 'Tarde', hora_inicio: '14:00', hora_fin: '18:00', duracion_bloque_min: 20 },
  { id_programacion: 6, id_medico: 7, id_especialidad: 4, id_consultorio: 9, fecha_programacion: D(0), turno: 'Tarde', hora_inicio: '14:00', hora_fin: '17:00', duracion_bloque_min: 30 },
  { id_programacion: 7, id_medico: 8, id_especialidad: 7, id_consultorio: 2, fecha_programacion: D(0), turno: 'Mañana', hora_inicio: '08:00', hora_fin: '11:00', duracion_bloque_min: 30 },
  { id_programacion: 8, id_medico: 3, id_especialidad: 1, id_consultorio: 7, fecha_programacion: D(0), turno: 'Tarde', hora_inicio: '14:00', hora_fin: '18:00', duracion_bloque_min: 20 },
  { id_programacion: 9, id_medico: 9, id_especialidad: 9, id_consultorio: 9, fecha_programacion: D(1), turno: 'Mañana', hora_inicio: '08:00', hora_fin: '12:00', duracion_bloque_min: 30 },
  { id_programacion: 10, id_medico: 4, id_especialidad: 3, id_consultorio: 6, fecha_programacion: D(1), turno: 'Mañana', hora_inicio: '09:00', hora_fin: '13:00', duracion_bloque_min: 20 },
  { id_programacion: 11, id_medico: 1, id_especialidad: 1, id_consultorio: 1, fecha_programacion: D(1), turno: 'Tarde', hora_inicio: '14:00', hora_fin: '18:00', duracion_bloque_min: 20 },
  { id_programacion: 12, id_medico: 2, id_especialidad: 2, id_consultorio: 5, fecha_programacion: D(2), turno: 'Mañana', hora_inicio: '08:00', hora_fin: '12:00', duracion_bloque_min: 15 },
  { id_programacion: 13, id_medico: 5, id_especialidad: 6, id_consultorio: 4, fecha_programacion: D(2), turno: 'Tarde', hora_inicio: '14:00', hora_fin: '18:00', duracion_bloque_min: 20 },
  { id_programacion: 14, id_medico: 6, id_especialidad: 5, id_consultorio: 3, fecha_programacion: D(2), turno: 'Tarde', hora_inicio: '15:00', hora_fin: '18:00', duracion_bloque_min: 20 },
  { id_programacion: 15, id_medico: 7, id_especialidad: 4, id_consultorio: 9, fecha_programacion: D(3), turno: 'Mañana', hora_inicio: '08:00', hora_fin: '12:00', duracion_bloque_min: 30 },
  { id_programacion: 16, id_medico: 8, id_especialidad: 7, id_consultorio: 2, fecha_programacion: D(3), turno: 'Mañana', hora_inicio: '08:00', hora_fin: '12:00', duracion_bloque_min: 30 },
  { id_programacion: 17, id_medico: 9, id_especialidad: 9, id_consultorio: 9, fecha_programacion: D(4), turno: 'Mañana', hora_inicio: '08:00', hora_fin: '12:00', duracion_bloque_min: 30 },
  { id_programacion: 18, id_medico: 3, id_especialidad: 1, id_consultorio: 7, fecha_programacion: D(5), turno: 'Mañana', hora_inicio: '08:00', hora_fin: '12:00', duracion_bloque_min: 20 },
  { id_programacion: 19, id_medico: 1, id_especialidad: 1, id_consultorio: 1, fecha_programacion: D(6), turno: 'Mañana', hora_inicio: '08:00', hora_fin: '12:00', duracion_bloque_min: 20 },
  // Programaciones históricas (alimentan el historial y los indicadores)
  { id_programacion: 20, id_medico: 1, id_especialidad: 1, id_consultorio: 1, fecha_programacion: D(-1), turno: 'Mañana', hora_inicio: '08:00', hora_fin: '12:00', duracion_bloque_min: 20 },
  { id_programacion: 21, id_medico: 2, id_especialidad: 2, id_consultorio: 5, fecha_programacion: D(-1), turno: 'Mañana', hora_inicio: '08:00', hora_fin: '11:00', duracion_bloque_min: 15 },
  { id_programacion: 22, id_medico: 4, id_especialidad: 3, id_consultorio: 6, fecha_programacion: D(-2), turno: 'Mañana', hora_inicio: '09:00', hora_fin: '12:00', duracion_bloque_min: 30 },
  { id_programacion: 23, id_medico: 5, id_especialidad: 6, id_consultorio: 4, fecha_programacion: D(-2), turno: 'Mañana', hora_inicio: '08:00', hora_fin: '12:00', duracion_bloque_min: 20 },
  { id_programacion: 24, id_medico: 6, id_especialidad: 5, id_consultorio: 3, fecha_programacion: D(-3), turno: 'Tarde', hora_inicio: '14:00', hora_fin: '18:00', duracion_bloque_min: 20 },
  { id_programacion: 25, id_medico: 7, id_especialidad: 4, id_consultorio: 9, fecha_programacion: D(-4), turno: 'Tarde', hora_inicio: '14:00', hora_fin: '17:00', duracion_bloque_min: 30 },
  { id_programacion: 26, id_medico: 8, id_especialidad: 7, id_consultorio: 2, fecha_programacion: D(-5), turno: 'Mañana', hora_inicio: '08:00', hora_fin: '11:00', duracion_bloque_min: 30 },
  { id_programacion: 27, id_medico: 1, id_especialidad: 1, id_consultorio: 1, fecha_programacion: D(-2), turno: 'Mañana', hora_inicio: '08:00', hora_fin: '12:00', duracion_bloque_min: 20 },
]

/** [id_cita, id_programacion, id_paciente, hora_cita, estado, canal, díasAntesReserva] */
const citasSeed = [
  [1, 1, 1, '08:00', 'Atendida', 'Web', 3],
  [2, 1, 2, '08:20', 'Atendida', 'Ventanilla', 0],
  [3, 1, 3, '08:40', 'En Triaje', 'Web', 2],
  [4, 1, 4, '09:00', 'En Triaje', 'Call Center', 1],
  [5, 1, 5, '09:20', 'Confirmada', 'Web', 2],
  [6, 1, 6, '09:40', 'Confirmada', 'Web', 4],
  [7, 1, 7, '10:00', 'Reservada', 'Web', 0],
  [8, 1, 8, '10:20', 'Cancelada', 'Web', 2],
  [9, 1, 9, '10:40', 'Inasistencia', 'Ventanilla', 1],
  [10, 2, 10, '08:00', 'Atendida', 'Web', 5],
  [11, 2, 11, '08:15', 'Atendida', 'Ventanilla', 1],
  [12, 2, 12, '08:30', 'En Triaje', 'Web', 3],
  [13, 2, 13, '09:00', 'Confirmada', 'Call Center', 2],
  [14, 2, 14, '09:30', 'Reservada', 'Web', 0],
  [15, 3, 18, '09:00', 'Atendida', 'Web', 6],
  [16, 3, 19, '09:30', 'Atendida', 'Ventanilla', 2],
  [17, 3, 20, '10:00', 'Confirmada', 'Web', 1],
  [18, 4, 21, '08:20', 'Confirmada', 'Web', 2],
  [19, 4, 22, '09:00', 'En Triaje', 'Web', 1],
  [20, 4, 23, '09:40', 'Reservada', 'Call Center', 0],
  [21, 5, 24, '15:20', 'Confirmada', 'Web', 3],
  [22, 5, 25, '16:00', 'Reservada', 'Web', 0],
  [23, 6, 16, '14:00', 'Confirmada', 'Web', 4],
  [24, 6, 15, '14:30', 'En Triaje', 'Web', 1],
  [25, 6, 17, '15:00', 'Reservada', 'Ventanilla', 0],
  [26, 7, 26, '08:00', 'Atendida', 'Web', 2],
  [27, 7, 1, '09:00', 'Confirmada', 'Web', 1],
  [28, 8, 12, '14:00', 'Confirmada', 'Call Center', 3],
  [29, 8, 21, '15:00', 'Reservada', 'Web', 0],
  [30, 9, 1, '08:00', 'Reservada', 'Web', 1],
  [31, 9, 5, '08:30', 'Confirmada', 'Web', 2],
  [32, 10, 16, '09:00', 'Reservada', 'Call Center', 1],
  [33, 11, 15, '14:00', 'Reservada', 'Web', 0],
  [34, 12, 10, '08:00', 'Reservada', 'Web', 2],
  [35, 12, 26, '08:15', 'Confirmada', 'Ventanilla', 1],
  [36, 13, 15, '14:00', 'Reservada', 'Web', 2],
  [37, 14, 20, '15:00', 'Reservada', 'Web', 1],
  [38, 15, 6, '08:00', 'Reservada', 'Web', 3],
  [39, 16, 24, '08:30', 'Reservada', 'Web', 2],
  [40, 17, 23, '08:00', 'Reservada', 'Web', 1],
  [41, 18, 8, '08:30', 'Reservada', 'Web', 1],
  [42, 19, 9, '09:00', 'Reservada', 'Web', 0],
  [43, 1, 11, '11:00', 'Reservada', 'Web', 0],
  [44, 20, 13, '08:00', 'Atendida', 'Web', 5],
  [45, 21, 26, '09:00', 'Atendida', 'Ventanilla', 2],
  [46, 22, 23, '09:30', 'Atendida', 'Web', 4],
  [47, 23, 25, '10:00', 'Cancelada', 'Web', 3],
  [48, 24, 11, '15:00', 'Inasistencia', 'Web', 2],
  [49, 25, 20, '14:30', 'Atendida', 'Web', 3],
  [50, 26, 24, '08:30', 'Atendida', 'Ventanilla', 2],
  [51, 27, 4, '08:20', 'Cancelada', 'Web', 2],
]

const pastOffset = { 44: -1, 45: -1, 46: -2, 47: -2, 48: -3, 49: -4, 50: -5, 51: -2 }

export const cita_medica = citasSeed.map(([id_cita, id_programacion, id_paciente, hora_cita, estado_cita, canal_origen, diasAntes]) => {
  const programacion = programacion_medica.find((p) => p.id_programacion === id_programacion)
  const baseOffset = pastOffset[id_cita] ?? 0
  const reservaOffset = Math.min(baseOffset - Math.max(diasAntes, 0), 0)
  return {
    id_cita,
    id_programacion,
    id_paciente,
    hora_cita,
    fecha_reserva: `${D(reservaOffset)} ${pad2(8 + (id_cita % 9))}:${pad2((id_cita * 7) % 60)}:00`,
    estado_cita,
    canal_origen,
    _fecha_programacion: programacion?.fecha_programacion,
  }
})

export const registro_infraccion = [
  { id_infraccion: 1, id_paciente: 8, id_cita: 8, tipo_infraccion: 'Cancelación Tardía', fecha_infraccion: DT(0, '10:05:00'), dias_bloqueo: 15 },
  { id_infraccion: 2, id_paciente: 9, id_cita: 9, tipo_infraccion: 'Inasistencia', fecha_infraccion: DT(0, '11:10:00'), dias_bloqueo: 15 },
  { id_infraccion: 3, id_paciente: 25, id_cita: 47, tipo_infraccion: 'Cancelación Tardía', fecha_infraccion: DT(-2, '09:40:00'), dias_bloqueo: 15 },
  { id_infraccion: 4, id_paciente: 11, id_cita: 48, tipo_infraccion: 'Inasistencia', fecha_infraccion: DT(-3, '15:20:00'), dias_bloqueo: 15 },
  { id_infraccion: 5, id_paciente: 4, id_cita: 51, tipo_infraccion: 'Cancelación Tardía', fecha_infraccion: DT(-2, '08:10:00'), dias_bloqueo: 15 },
]

/* -------------------------------------------------------------------------- */
/* E. Triaje, consulta, diagnósticos y referencias                            */
/* -------------------------------------------------------------------------- */

export const triaje = [
  { id_triaje: 1, id_cita: 3, presion_sistolica: 78, presion_diastolica: 52, frecuencia_cardiaca: 132, temperatura: 36.8, frecuencia_respiratoria: 28, saturacion_oxigeno: 92, nivel_glucosa: 110, nivel_prioridad: 'P1', orden_cola: 1, fecha_hora_triaje: DT(0, '08:48:00') },
  { id_triaje: 2, id_cita: 12, presion_sistolica: 96, presion_diastolica: 64, frecuencia_cardiaca: 118, temperatura: 39.2, frecuencia_respiratoria: 26, saturacion_oxigeno: 94, nivel_glucosa: null, nivel_prioridad: 'P2', orden_cola: 2, fecha_hora_triaje: DT(0, '08:42:00') },
  { id_triaje: 3, id_cita: 24, presion_sistolica: 92, presion_diastolica: 58, frecuencia_cardiaca: 124, temperatura: 38.8, frecuencia_respiratoria: 24, saturacion_oxigeno: 95, nivel_glucosa: 88, nivel_prioridad: 'P2', orden_cola: 3, fecha_hora_triaje: DT(0, '14:38:00') },
  { id_triaje: 4, id_cita: 4, presion_sistolica: 148, presion_diastolica: 94, frecuencia_cardiaca: 104, temperatura: 38.4, frecuencia_respiratoria: 22, saturacion_oxigeno: 96, nivel_glucosa: 210, nivel_prioridad: 'P3', orden_cola: 4, fecha_hora_triaje: DT(0, '09:06:00') },
  { id_triaje: 5, id_cita: 19, presion_sistolica: 118, presion_diastolica: 76, frecuencia_cardiaca: 88, temperatura: 37.8, frecuencia_respiratoria: 18, saturacion_oxigeno: 97, nivel_glucosa: 92, nivel_prioridad: 'P4', orden_cola: 5, fecha_hora_triaje: DT(0, '09:12:00') },
]

const consultasSeed = [
  { id_consulta: 1, id_historia: 1, id_cita: 1, fecha_consulta: DT(0, '08:25:00'), plan_tratamiento: 'Continuar con losartán 50 mg cada 12 h. Control de presión arterial en 30 días. Dieta hiposódica y actividad física moderada.', receta_medica: 'Losartán 50 mg — 1 tableta cada 12 horas por 30 días.' },
  { id_consulta: 2, id_historia: 2, id_cita: 2, fecha_consulta: DT(0, '08:45:00'), plan_tratamiento: 'Reposo relativo, hidratación oral y antitérmico condicional. Reevaluar en 48 h si persiste la fiebre.', receta_medica: 'Paracetamol 500 mg — 1 tableta cada 8 horas por 3 días.' },
  { id_consulta: 3, id_historia: 10, id_cita: 10, fecha_consulta: DT(0, '08:20:00'), plan_tratamiento: 'Broncodilatador de rescate, control de temperatura y nebulizaciones en casa. Signos de alarma explicados a la madre.', receta_medica: 'Salbutamol jarabe 2 mg/5 mL — 5 mL cada 8 horas por 5 días.' },
  { id_consulta: 4, id_historia: 11, id_cita: 11, fecha_consulta: DT(0, '08:35:00'), plan_tratamiento: 'Tratamiento sintomático, evitar irritantes gástricos. Solicitar endoscopía digestiva alta por sospecha de gastritis crónica.', receta_medica: 'Omeprazol 20 mg — 1 cápsula en ayunas por 14 días.' },
  { id_consulta: 5, id_historia: 18, id_cita: 15, fecha_consulta: DT(0, '09:25:00'), plan_tratamiento: 'Hidratación abundante, control de signos de alarma. Urocultivo solicitado. Reevaluar en 72 h.', receta_medica: 'Nitrofurantoína 100 mg — 1 cápsula cada 12 horas por 5 días.' },
  { id_consulta: 6, id_historia: 19, id_cita: 16, fecha_consulta: DT(0, '09:55:00'), plan_tratamiento: 'Analgesia y reposo. Terapia física por 4 semanas. Referencia a traumatología por persistencia del dolor.', receta_medica: 'Ibuprofeno 400 mg — 1 tableta cada 8 horas por 5 días.' },
  { id_consulta: 7, id_historia: 26, id_cita: 26, fecha_consulta: DT(0, '08:25:00'), plan_tratamiento: 'Restauración con resina compuesta en pieza 46. Educación en higiene bucal. Control en 15 días.', receta_medica: 'Ibuprofeno 200 mg — 1 tableta cada 8 horas por 2 días si hay dolor.' },
  { id_consulta: 8, id_historia: 13, id_cita: 44, fecha_consulta: DT(-1, '08:25:00'), plan_tratamiento: 'Ajuste de tratamiento hipoglucemiante. Solicitar HbA1c. Referencia a endocrinología por descompensación.', receta_medica: 'Metformina 850 mg — 1 tableta cada 12 horas por 30 días.' },
  { id_consulta: 9, id_historia: 23, id_cita: 46, fecha_consulta: DT(-2, '09:55:00'), plan_tratamiento: 'Manejo de cefalea tensional. Higiene del sueño y manejo del estrés. Reevaluar en 2 semanas.', receta_medica: 'Paracetamol 500 mg — 1 tableta cada 8 horas por 3 días.' },
  { id_consulta: 10, id_historia: 20, id_cita: 49, fecha_consulta: DT(-4, '14:55:00'), plan_tratamiento: 'Inmovilización funcional y crioterapia. Referencia a medicina física y rehabilitación.', receta_medica: 'Diclofenaco 50 mg — 1 tableta cada 8 horas por 4 días.' },
]

export const consulta_medica = consultasSeed

export const diagnostico = [
  { id_diagnostico: 1, id_consulta: 1, codigo_cie: 'I10', descripcion_cie: 'Hipertensión esencial (primaria)', tipo_diagnostico: 'Definitivo' },
  { id_diagnostico: 2, id_consulta: 1, codigo_cie: 'E78.5', descripcion_cie: 'Hiperlipidemia no especificada', tipo_diagnostico: 'Presuntivo' },
  { id_diagnostico: 3, id_consulta: 2, codigo_cie: 'J06.9', descripcion_cie: 'Infección aguda de las vías respiratorias superiores', tipo_diagnostico: 'Definitivo' },
  { id_diagnostico: 4, id_consulta: 3, codigo_cie: 'J20.9', descripcion_cie: 'Bronquitis aguda no especificada', tipo_diagnostico: 'Definitivo' },
  { id_diagnostico: 5, id_consulta: 4, codigo_cie: 'K29.7', descripcion_cie: 'Gastritis no especificada', tipo_diagnostico: 'Presuntivo' },
  { id_diagnostico: 6, id_consulta: 5, codigo_cie: 'N39.0', descripcion_cie: 'Infección de las vías urinarias, sitio no especificado', tipo_diagnostico: 'Definitivo' },
  { id_diagnostico: 7, id_consulta: 6, codigo_cie: 'M54.5', descripcion_cie: 'Dolor lumbar', tipo_diagnostico: 'Presuntivo' },
  { id_diagnostico: 8, id_consulta: 7, codigo_cie: 'K02.9', descripcion_cie: 'Caries dental no especificada', tipo_diagnostico: 'Definitivo' },
  { id_diagnostico: 9, id_consulta: 8, codigo_cie: 'E11.9', descripcion_cie: 'Diabetes mellitus tipo 2 sin complicaciones', tipo_diagnostico: 'Definitivo' },
  { id_diagnostico: 10, id_consulta: 8, codigo_cie: 'I10', descripcion_cie: 'Hipertensión esencial (primaria)', tipo_diagnostico: 'Definitivo' },
  { id_diagnostico: 11, id_consulta: 9, codigo_cie: 'R51', descripcion_cie: 'Cefalea', tipo_diagnostico: 'Presuntivo' },
  { id_diagnostico: 12, id_consulta: 10, codigo_cie: 'S93.4', descripcion_cie: 'Esguince de tobillo', tipo_diagnostico: 'Definitivo' },
]

export const referencia_medica = [
  { id_referencia: 1, id_consulta: 8, id_establecimiento_origen: 3, id_establecimiento_destino: 1, justificacion_clinica: 'Paciente con diabetes mellitus tipo 2 descompensada (glucosa 310 mg/dL) y HbA1c pendiente. Requiere evaluación por endocrinología y ajuste de esquema terapéutico.', estado_referencia: 'Solicitada', fecha_emision: DT(-1, '09:20:00') },
  { id_referencia: 2, id_consulta: 2, id_establecimiento_origen: 1, id_establecimiento_destino: 5, justificacion_clinica: 'Sospecha de enfermedad pulmonar obstructiva crónica. Se solicita espirometría y evaluación especializada.', estado_referencia: 'Aceptada', fecha_emision: DT(0, '09:10:00') },
  { id_referencia: 3, id_consulta: 6, id_establecimiento_origen: 1, id_establecimiento_destino: 2, justificacion_clinica: 'Dolor lumbar persistente con irradiación a miembro inferior. Requiere evaluación por traumatología.', estado_referencia: 'Rechazada', fecha_emision: DT(0, '10:20:00') },
  { id_referencia: 4, id_consulta: 10, id_establecimiento_origen: 1, id_establecimiento_destino: 4, justificacion_clinica: 'Esguince de tobillo grado II. Requiere terapia física y rehabilitación ambulatoria.', estado_referencia: 'Completada', fecha_emision: DT(-4, '15:30:00') },
  { id_referencia: 5, id_consulta: 4, id_establecimiento_origen: 1, id_establecimiento_destino: 3, justificacion_clinica: 'Dispepsia persistente de 3 meses de evolución. Se solicita endoscopía digestiva alta.', estado_referencia: 'Solicitada', fecha_emision: DT(0, '09:05:00') },
]

/* -------------------------------------------------------------------------- */
/* Export agrupado (útil para reset / inspección)                             */
/* -------------------------------------------------------------------------- */

export const seed = {
  red_prestacional,
  establecimiento_salud,
  consultorio,
  paciente,
  historia_clinica,
  medico,
  especialidad,
  medico_especialidad,
  programacion_medica,
  cita_medica: cita_medica.map(({ _fecha_programacion, ...c }) => c),
  registro_infraccion,
  triaje,
  consulta_medica,
  diagnostico,
  referencia_medica,
}
