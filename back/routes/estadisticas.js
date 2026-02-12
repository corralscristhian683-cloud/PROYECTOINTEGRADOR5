const express = require('express');
const { executeStoredProcedure } = require('../config/database');
const { verifyToken } = require('./auth');

const router = express.Router();

// GET /api/estadisticas/dashboard - Obtener estadísticas del dashboard (solo admins)
router.get('/dashboard', verifyToken, async (req, res) => {
    try {
        // Solo administradores
        if (req.user.role !== 1) {
            return res.status(403).json({
                success: false,
                error: 'Acceso denegado. Solo administradores.'
            });
        }

        const { fechaInicio, fechaFin } = req.query;

        const params = {
            input: {}
        };

        if (fechaInicio) params.input.FechaInicio = fechaInicio;
        if (fechaFin) params.input.FechaFin = fechaFin;

        const result = await executeStoredProcedure('SP_ObtenerEstadisticasDashboard', params);

        // Convertir el resultado a un objeto más fácil de usar
        const estadisticas = {};
        result.recordset.forEach(row => {
            estadisticas[row.Metrica] = row.Valor;
        });

        res.json({
            success: true,
            data: estadisticas
        });

    } catch (error) {
        console.error('Error obteniendo estadísticas:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor'
        });
    }
});

module.exports = router;