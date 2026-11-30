const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/saludController');

router.get('/health', ctrl.healthCheck);
router.get('/admin/tablas', ctrl.listarTablasAdmin);
router.get('/admin/tablas/:tabla', ctrl.obtenerTablaAdmin);
router.get('/admin/catalogos', ctrl.obtenerCatalogosAdmin);
router.post('/admin/catalogos/:recurso', ctrl.crearCatalogoAdmin);
router.get('/disponibilidad', ctrl.obtenerDisponibilidad);
router.post('/pacientes', ctrl.registrarPaciente);
router.post('/citas/reservar', ctrl.reservarCita);
router.post('/citas/estado', ctrl.gestionarEstadoCita);
router.get('/cola-triaje', ctrl.obtenerColaTriaje);
router.post('/atencion-integral', ctrl.registrarAtencionIntegral);
router.get('/historial/:nuhc', ctrl.obtenerHistorialPorNuhc);

module.exports = router;