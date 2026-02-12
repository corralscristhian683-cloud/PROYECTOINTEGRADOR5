const express = require('express');
const { executeQuery } = require('../config/database');
const { verifyToken } = require('./auth');

const router = express.Router();

// GET /api/servicios - Obtener todos los servicios (público)
router.get('/', async (req, res) => {
    try {
        const query = `
            SELECT IdServicio, NombreServicio, Descripcion, Precio
            FROM dbo.Servicios
            WHERE Activo = 1
            ORDER BY NombreServicio
        `;

        const result = await executeQuery(query);

        res.json({
            success: true,
            data: result.recordset
        });

    } catch (error) {
        console.error('Error obteniendo servicios:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor'
        });
    }
});

// GET /api/servicios/:id - Obtener servicio por ID (público)
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const query = `
            SELECT IdServicio, NombreServicio, Descripcion, Precio
            FROM dbo.Servicios
            WHERE IdServicio = @id AND Activo = 1
        `;

        const result = await executeQuery(query, { id });

        if (result.recordset.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Servicio no encontrado'
            });
        }

        res.json({
            success: true,
            data: result.recordset[0]
        });

    } catch (error) {
        console.error('Error obteniendo servicio:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor'
        });
    }
});

module.exports = router;