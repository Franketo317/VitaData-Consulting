const pool = require('../config/db');

// Helper para distinguir errores de Reglas de Negocio (SQLSTATE 45000) de fallos de servidor
function manejarErrorSQL(res, err) {
  console.error('[MySQL Error]:', err.code, err.sqlState, err.sqlMessage || err.message);
  if (err.sqlState === '45000' || err.errno === 1644 || err.errno === 3819) {
    return res.status(400).json({
      ok: false,
      error: err.sqlMessage || 'Restricción de regla de negocio incumplida'
    });
  }
  return res.status(500).json({
    ok: false,
    error: err.sqlMessage || err.message
  });
}

// 0. Healthcheck de conexión
exports.healthCheck = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT DATABASE() AS bd, VERSION() AS version');
    res.json({ ok: true, status: 'Conectado a MySQL', detalle: rows[0] });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
};

// 1. Listar disponibilidad de cupos (Vista)
exports.obtenerDisponibilidad = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM vista_disponibilidad_cupos');
    res.json({ ok: true, data: rows });
  } catch (err) {
    manejarErrorSQL(res, err);
  }
};

// 2. Registrar paciente con generación automática de NUHC (SP)
exports.registrarPaciente = async (req, res) => {
  const { tipoDoc, numDoc, nombres, apellidos, fechaNac, sexo, tipoSeguro, telefono, direccion } = req.body;
  try {
    await pool.query(
      'CALL sp_registrar_paciente_nuhc(?, ?, ?, ?, ?, ?, ?, ?, ?, @p_nuhc)',
      [tipoDoc, numDoc, nombres, apellidos, fechaNac, sexo, tipoSeguro, telefono || null, direccion || null]
    );
    const [[out]] = await pool.query('SELECT @p_nuhc AS nuhc');
    res.status(201).json({
      ok: true,
      message: 'Paciente registrado correctamente',
      nuhc: out.nuhc
    });
  } catch (err) {
    manejarErrorSQL(res, err);
  }
};

// 3. Reservar cita médica con control de concurrencia y antiduplicidad (SP)
exports.reservarCita = async (req, res) => {
  const { pacienteID, programacionID, canalReserva } = req.body;
  try {
    await pool.query(
      'CALL sp_reservar_cita(?, ?, ?, @p_citaID)',
      [Number(pacienteID), Number(programacionID), canalReserva || 'WEB']
    );
    const [[out]] = await pool.query('SELECT @p_citaID AS citaID');
    res.status(201).json({
      ok: true,
      message: 'Cita reservada con éxito',
      citaID: out.citaID
    });
  } catch (err) {
    manejarErrorSQL(res, err);
  }
};

// 4. Cancelar cita o registrar inasistencia con evaluación de sanción (SP)
exports.gestionarEstadoCita = async (req, res) => {
  const { citaID, nuevoEstado, motivo } = req.body;
  try {
    await pool.query(
      'CALL sp_gestionar_cancelacion_inasistencia(?, ?, ?)',
      [Number(citaID), nuevoEstado, motivo || 'Gestión desde portal web']
    );
    res.json({
      ok: true,
      message: `Estado de cita actualizado a ${nuevoEstado}`
    });
  } catch (err) {
    manejarErrorSQL(res, err);
  }
};

// 5. Cola de espera repriorizada dinámicamente por triaje (Vista)
exports.obtenerColaTriaje = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM vista_cola_triaje');
    res.json({ ok: true, data: rows });
  } catch (err) {
    manejarErrorSQL(res, err);
  }
};

// 6. Registrar Triaje + Consulta Médica + Diagnóstico CIE + Referencia (SP)
exports.registrarAtencionIntegral = async (req, res) => {
  const {
    citaID, presionSistolica, presionDiastolica, frecCardiaca,
    temperatura, frecRespiratoria, saturacionO2, glucosa,
    motivoConsulta, anamnesis, planTratamiento, receta,
    codigoCie, descDiagnostico, tipoDiagnostico,
    requiereReferencia, estabDestinoID, motivoReferencia
  } = req.body;

  try {
    await pool.query(
      'CALL sp_registrar_triaje_y_atencion(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [
        Number(citaID),
        Number(presionSistolica),
        Number(presionDiastolica),
        Number(frecCardiaca),
        Number(temperatura),
        Number(frecRespiratoria || 16),
        Number(saturacionO2),
        Number(glucosa),
        motivoConsulta,
        anamnesis || 'Evaluación ambulatoria registrada en sistema',
        planTratamiento || receta,
        receta,
        codigoCie,
        descDiagnostico,
        tipoDiagnostico || 'DEFINITIVO',
        requiereReferencia ? 1 : 0,
        requiereReferencia && estabDestinoID ? Number(estabDestinoID) : null,
        requiereReferencia ? motivoReferencia : null
      ]
    );
    res.status(201).json({
      ok: true,
      message: 'Triaje y atención médica registrados exitosamente'
    });
  } catch (err) {
    manejarErrorSQL(res, err);
  }
};

// 7. Consultar historial clínico trazable por NUHC (Vista)
exports.obtenerHistorialPorNuhc = async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM vista_historial_paciente WHERE codigoNuhc = ?',
      [req.params.nuhc]
    );
    res.json({ ok: true, data: rows });
  } catch (err) {
    manejarErrorSQL(res, err);
  }
};