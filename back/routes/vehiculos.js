const express = require('express');
const { executeQuery } = require('../config/database');
const { verifyToken } = require('./auth');

const router = express.Router();

// GET /api/vehiculos - Obtener todos los vehículos (público)
router.get('/', async (req, res) => {
    try {
        const query = `
            SELECT IdVehiculo, NombreVehiculo
            FROM dbo.Vehiculos
            WHERE Activo = 1
            ORDER BY NombreVehiculo
        `;

        const result = await executeQuery(query);

        res.json({
            success: true,
            data: result.recordset
        });

    } catch (error) {
        console.error('Error obteniendo vehículos:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor'
        });
    }
});

// GET /api/vehiculos/:id - Obtener vehículo por ID (público)
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const query = `
            SELECT IdVehiculo, NombreVehiculo
            FROM dbo.Vehiculos
            WHERE IdVehiculo = @id AND Activo = 1
        `;

        const result = await executeQuery(query, { id });

        if (result.recordset.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Vehículo no encontrado'
            });
        }

        res.json({
            success: true,
            data: result.recordset[0]
        });

    } catch (error) {
        console.error('Error obteniendo vehículo:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor'
        });
    }
});

module.exports = router;