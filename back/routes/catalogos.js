const express = require('express');
const { executeQuery } = require('../config/database');

const router = express.Router();

// GET /api/roles - Obtener todos los roles
router.get('/roles', async (req, res) => {
    try {
        const query = `
            SELECT IdRol, NombreRol, Descripcion
            FROM Roles
            WHERE Activo = 1
            ORDER BY NombreRol
        `;
        const result = await executeQuery(query);
        res.json({ success: true, data: result.recordset });
    } catch (error) {
        console.warn('⚠️ Usando roles por defecto');
        res.json({
            success: true,
            data: [
                { IdRol: 1, NombreRol: 'Administrador' },
                { IdRol: 2, NombreRol: 'Cliente' }
            ]
        });
    }
});

// GET /api/estados-reserva - Obtener estados de reserva
router.get('/estados-reserva', async (req, res) => {
    try {
        const query = `
            SELECT IdEstadoReserva, NombreEstado, ColorEstado
            FROM EstadosReserva
            WHERE Activo = 1
        `;
        const result = await executeQuery(query);
        res.json({ success: true, data: result.recordset });
    } catch (error) {
        console.warn('⚠️ Usando estados de reserva por defecto');
        res.json({
            success: true,
            data: [
                { IdEstadoReserva: 1, NombreEstado: 'pendiente', ColorEstado: '#ff9800' },
                { IdEstadoReserva: 2, NombreEstado: 'confirmada', ColorEstado: '#4caf50' },
                { IdEstadoReserva: 3, NombreEstado: 'rechazada', ColorEstado: '#f44336' }
            ]
        });
    }
});

// GET /api/estados-pago - Obtener estados de pago
router.get('/estados-pago', async (req, res) => {
    try {
        const query = `
            SELECT IdEstadoPago, NombreEstado, ColorEstado
            FROM EstadosPago
        `;
        const result = await executeQuery(query);
        res.json({ success: true, data: result.recordset });
    } catch (error) {
        res.json({
            success: true,
            data: [
                { IdEstadoPago: 1, NombreEstado: 'pendiente', ColorEstado: '#ff9800' },
                { IdEstadoPago: 2, NombreEstado: 'pagado', ColorEstado: '#4caf50' },
                { IdEstadoPago: 3, NombreEstado: 'rechazado', ColorEstado: '#f44336' }
            ]
        });
    }
});

// GET /api/metodos-pago - Obtener métodos de pago
router.get('/metodos-pago', async (req, res) => {
    try {
        const query = `SELECT IdMetodoPago, NombreMetodo FROM MetodosPago`;
        const result = await executeQuery(query);
        res.json({ success: true, data: result.recordset });
    } catch (error) {
        res.json({
            success: true,
            data: [
                { IdMetodoPago: 1, NombreMetodo: 'Efectivo' },
                { IdMetodoPago: 2, NombreMetodo: 'Transferencia' }
            ]
        });
    }
});

// GET /api/tipos-vehiculo - Obtener tipos de vehículo
router.get('/tipos-vehiculo', async (req, res) => {
    try {
        const query = `
            SELECT IdTipoVehiculo, NombreTipo, Descripcion
            FROM TiposVehiculo
            WHERE Activo = 1
            ORDER BY NombreTipo
        `;

        const result = await executeQuery(query);

        res.json({
            success: true,
            data: result.recordset
        });

    } catch (error) {
        console.error('Error obteniendo tipos de vehículo:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor'
        });
    }
});

module.exports = router;