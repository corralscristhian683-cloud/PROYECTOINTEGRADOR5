const express = require('express');
const { body, validationResult } = require('express-validator');
const { executeQuery } = require('../config/database');
const { verifyToken } = require('./auth');

const router = express.Router();

// GET /api/pagos - Obtener pagos (admins ven todos, usuarios solo los suyos)
router.get('/', verifyToken, async (req, res) => {
    try {
        let query = `
            SELECT p.IdPago, p.IdReserva, p.IdUsuario, p.Monto, p.MetodoPago, 
                   p.Estado, p.FechaPago, p.FechaAprobacion, p.UsuarioAprobacion,
                   u.NombreCompleto as NombreUsuario, u.CorreoElectronico,
                   r.FechaReserva, r.HoraReserva,
                   s.NombreServicio,
                   v.NombreVehiculo
            FROM dbo.Pagos p
            INNER JOIN dbo.Usuarios u ON p.IdUsuario = u.IdUsuario
            INNER JOIN dbo.Reservas r ON p.IdReserva = r.IdReserva
            INNER JOIN dbo.Servicios s ON r.IdServicio = s.IdServicio
            INNER JOIN dbo.Vehiculos v ON r.IdVehiculo = v.IdVehiculo
        `;

        let params = {};

        // Si no es admin, solo mostrar sus pagos
        if (req.user.role !== 1) {
            query += ' WHERE p.IdUsuario = @userId';
            params.userId = req.user.userId;
        }

        query += ' ORDER BY p.FechaPago DESC, p.IdPago DESC';

        const result = await executeQuery(query, params);

        res.json({
            success: true,
            data: result.recordset
        });

    } catch (error) {
        console.error('Error obteniendo pagos:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor'
        });
    }
});

// PUT /api/pagos/:id/aprobar - Aprobar pago (solo admins)
router.put('/:id/aprobar', verifyToken, async (req, res) => {
    try {
        // Solo administradores
        if (req.user.role !== 1) {
            return res.status(403).json({
                success: false,
                error: 'Acceso denegado. Solo administradores.'
            });
        }

        const { id } = req.params;

        // Verificar que el pago existe
        const checkQuery = `SELECT IdPago, Estado FROM dbo.Pagos WHERE IdPago = @idPago`;
        const checkResult = await executeQuery(checkQuery, { idPago: id });

        if (checkResult.recordset.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Pago no encontrado'
            });
        }

        if (checkResult.recordset[0].Estado === 'pagado') {
            return res.status(400).json({
                success: false,
                error: 'El pago ya está aprobado'
            });
        }

        // Aprobar el pago
        const updateQuery = `
            UPDATE dbo.Pagos 
            SET Estado = 'pagado',
                FechaAprobacion = GETDATE()
            WHERE IdPago = @idPago
        `;

        await executeQuery(updateQuery, { 
            idPago: id
        });

        res.json({
            success: true,
            message: 'Pago aprobado exitosamente'
        });

    } catch (error) {
        console.error('Error aprobando pago:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor'
        });
    }
});

// PUT /api/pagos/:id/rechazar - Rechazar pago (solo admins)
router.put('/:id/rechazar', verifyToken, async (req, res) => {
    try {
        // Solo administradores
        if (req.user.role !== 1) {
            return res.status(403).json({
                success: false,
                error: 'Acceso denegado. Solo administradores.'
            });
        }

        const { id } = req.params;
        const { motivo } = req.body;

        if (!motivo) {
            return res.status(400).json({
                success: false,
                error: 'Motivo de rechazo requerido'
            });
        }

        // Verificar que el pago existe
        const checkQuery = `SELECT IdPago FROM dbo.Pagos WHERE IdPago = @idPago`;
        const checkResult = await executeQuery(checkQuery, { idPago: id });

        if (checkResult.recordset.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Pago no encontrado'
            });
        }

        // Rechazar el pago
        const updateQuery = `
            UPDATE dbo.Pagos 
            SET Estado = 'rechazado',
                FechaAprobacion = GETDATE()
            WHERE IdPago = @idPago
        `;

        await executeQuery(updateQuery, { 
            idPago: id
        });

        res.json({
            success: true,
            message: 'Pago rechazado exitosamente'
        });

    } catch (error) {
        console.error('Error rechazando pago:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor'
        });
    }
});

module.exports = router;