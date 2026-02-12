const express = require('express');
const { body, validationResult } = require('express-validator');
const { executeQuery, executeStoredProcedure, executeQueryWithTypes } = require('../config/database');
const { verifyToken } = require('./auth');

const router = express.Router();

// Middleware de validación para crear reserva
const validateCreateReserva = [
    body('IdServicio').isInt({ min: 1 }).withMessage('Servicio requerido'),
    body('IdVehiculo').isInt({ min: 1 }).withMessage('Vehículo requerido'),
    body('FechaReserva').isLength({ min: 1 }).withMessage('Fecha de reserva requerida'),
    body('HoraReserva').isLength({ min: 1 }).withMessage('Hora de reserva requerida')
];

// GET /api/reservas/pendientes - Obtener reservas pendientes (solo admins)
router.get('/pendientes', verifyToken, async (req, res) => {
    try {
        // Solo administradores
        if (req.user.role !== 1) {
            return res.status(403).json({
                success: false,
                error: 'Acceso denegado. Solo administradores.'
            });
        }

        const query = `
            SELECT r.IdReserva, r.IdUsuario, r.IdServicio, r.IdVehiculo, 
                   r.FechaReserva, r.HoraReserva, r.Observaciones, r.Estado, r.FechaCreacion,
                   u.NombreCompleto as NombreUsuario, u.CorreoElectronico,
                   s.NombreServicio, s.Precio,
                   v.NombreVehiculo
            FROM dbo.Reservas r
            INNER JOIN dbo.Usuarios u ON r.IdUsuario = u.IdUsuario
            INNER JOIN dbo.Servicios s ON r.IdServicio = s.IdServicio
            INNER JOIN dbo.Vehiculos v ON r.IdVehiculo = v.IdVehiculo
            WHERE r.Estado = 'pendiente'
            ORDER BY r.FechaCreacion DESC
        `;

        const result = await executeQuery(query);

        res.json({
            success: true,
            data: result.recordset
        });

    } catch (error) {
        console.error('Error obteniendo reservas pendientes:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor'
        });
    }
});

// GET /api/reservas/fecha/:fecha - Obtener reservas por fecha (solo admins)
router.get('/fecha/:fecha', verifyToken, async (req, res) => {
    try {
        // Solo administradores
        if (req.user.role !== 1) {
            return res.status(403).json({
                success: false,
                error: 'Acceso denegado. Solo administradores.'
            });
        }

        const { fecha } = req.params;

        const result = await executeStoredProcedure('SP_ObtenerReservasPorFecha', {
            input: { Fecha: fecha }
        });

        res.json({
            success: true,
            data: result.recordset
        });

    } catch (error) {
        console.error('Error obteniendo reservas por fecha:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor'
        });
    }
});

// GET /api/reservas/usuario/:id - Obtener reservas por usuario
router.get('/usuario/:id', verifyToken, async (req, res) => {
    try {
        const { id } = req.params;

        // Los usuarios solo pueden ver sus propias reservas, los admins pueden ver cualquiera
        if (req.user.role !== 1 && req.user.userId !== parseInt(id)) {
            return res.status(403).json({
                success: false,
                error: 'Acceso denegado'
            });
        }

        const query = `
            SELECT * FROM VW_ReservasCompletas
            WHERE IdUsuario = @userId
            ORDER BY FechaReserva DESC, HoraReserva DESC
        `;

        const result = await executeQuery(query, { userId: id });

        res.json({
            success: true,
            data: result.recordset
        });

    } catch (error) {
        console.error('Error obteniendo reservas del usuario:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor'
        });
    }
});

// POST /api/reservas - Crear nueva reserva
router.post('/', verifyToken, validateCreateReserva, async (req, res) => {
    try {
        console.log('📥 Datos recibidos para crear reserva:', req.body);
        console.log('👤 Usuario del token:', req.user);
        
        // Validar entrada
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            console.log('❌ Errores de validación:', errors.array());
            return res.status(400).json({
                success: false,
                error: 'Datos de entrada inválidos',
                details: errors.array(),
                receivedData: req.body
            });
        }

        const { IdUsuario, IdServicio, IdVehiculo, FechaReserva, HoraReserva, Observaciones } = req.body;

        console.log('📝 Creando reserva:', {
            IdUsuario: req.user.userId,
            IdServicio,
            IdVehiculo,
            FechaReserva,
            HoraReserva,
            Observaciones
        });

        // Use the IdUsuario from request body, not from token (for admin creating reservations)
        // For normal users, use their own ID from token
        let userIdToUse;
        if (req.user.role === 1) {
          // Admin can create reservations for any user
          userIdToUse = IdUsuario || req.user.userId;
        } else {
          // Normal users can only create reservations for themselves
          userIdToUse = req.user.userId;
        }

        console.log('👤 Usuario para reserva:', {
          tokenUserId: req.user.userId,
          requestUserId: IdUsuario,
          finalUserId: userIdToUse,
          userRole: req.user.role
        });

        // Crear la reserva con estado "pendiente" por defecto
        const insertQuery = `
            INSERT INTO dbo.Reservas (IdUsuario, IdServicio, IdVehiculo, FechaReserva, HoraReserva, Observaciones, Estado)
            VALUES (@IdUsuario, @IdServicio, @IdVehiculo, @FechaReserva, @HoraReserva, @Observaciones, 'pendiente')
        `;

        console.log('📝 Datos para insertar:', {
            IdUsuario: userIdToUse,
            IdServicio,
            IdVehiculo,
            FechaReserva,
            HoraReserva,
            Observaciones: Observaciones || null
        });

        await executeQueryWithTypes(insertQuery, {
            IdUsuario: userIdToUse,
            IdServicio: parseInt(IdServicio),
            IdVehiculo: parseInt(IdVehiculo),
            FechaReserva,
            HoraReserva,
            Observaciones: Observaciones || null
        });

        // Obtener la reserva recién creada usando la información única
        const selectQuery = `
            SELECT TOP 1 r.IdReserva, r.IdUsuario, r.IdServicio, r.IdVehiculo, 
                   r.FechaReserva, r.HoraReserva, r.Observaciones, r.Estado, r.FechaCreacion,
                   u.NombreCompleto as NombreUsuario, u.CorreoElectronico,
                   s.NombreServicio, s.Precio,
                   v.NombreVehiculo
            FROM dbo.Reservas r
            INNER JOIN dbo.Usuarios u ON r.IdUsuario = u.IdUsuario
            INNER JOIN dbo.Servicios s ON r.IdServicio = s.IdServicio
            INNER JOIN dbo.Vehiculos v ON r.IdVehiculo = v.IdVehiculo
            WHERE r.IdUsuario = @IdUsuario 
              AND r.IdServicio = @IdServicio 
              AND r.IdVehiculo = @IdVehiculo
              AND r.FechaReserva = @FechaReserva
              AND r.HoraReserva = @HoraReserva
              AND r.Estado = 'pendiente'
            ORDER BY r.FechaCreacion DESC
        `;

        const result = await executeQueryWithTypes(selectQuery, {
            IdUsuario: userIdToUse,
            IdServicio: parseInt(IdServicio),
            IdVehiculo: parseInt(IdVehiculo),
            FechaReserva,
            HoraReserva
        });
        const reservaCreada = result.recordset[0];

        if (!reservaCreada) {
            return res.status(500).json({
                success: false,
                error: 'Error: No se pudo recuperar la reserva creada'
            });
        }

        console.log('✅ Reserva creada exitosamente:', reservaCreada);

        res.status(201).json({
            success: true,
            data: reservaCreada,
            message: 'Reserva creada exitosamente. Pendiente de confirmación por el administrador.'
        });

    } catch (error) {
        console.error('Error creando reserva:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor'
        });
    }
});

// PUT /api/reservas/:id/confirmar - Confirmar reserva (solo admins)
router.put('/:id/confirmar', verifyToken, async (req, res) => {
    try {
        // Solo administradores pueden confirmar reservas
        if (req.user.role !== 1) {
            return res.status(403).json({
                success: false,
                error: 'Acceso denegado. Solo administradores pueden confirmar reservas.'
            });
        }

        const { id } = req.params;

        console.log('✅ Administrador confirmando reserva:', id);

        // Verificar que la reserva existe y obtener datos completos
        const checkQuery = `
            SELECT r.IdReserva, r.IdUsuario, r.Estado, s.Precio 
            FROM dbo.Reservas r
            INNER JOIN dbo.Servicios s ON r.IdServicio = s.IdServicio
            WHERE r.IdReserva = @idReserva
        `;
        const checkResult = await executeQuery(checkQuery, { idReserva: id });

        if (checkResult.recordset.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Reserva no encontrada'
            });
        }

        const reserva = checkResult.recordset[0];

        // Actualizar estado a confirmada
        const updateQuery = `
            UPDATE dbo.Reservas 
            SET Estado = 'confirmada'
            WHERE IdReserva = @idReserva
        `;

        await executeQuery(updateQuery, { idReserva: id });

        // Crear pago automáticamente
        const pagoQuery = `
            INSERT INTO dbo.Pagos (IdReserva, IdUsuario, Monto, MetodoPago, Estado)
            VALUES (@idReserva, @idUsuario, @monto, 'Pendiente de Pago', 'pendiente')
        `;

        await executeQuery(pagoQuery, {
            idReserva: id,
            idUsuario: reserva.IdUsuario,
            monto: reserva.Precio
        });

        console.log('✅ Reserva confirmada y pago creado exitosamente');

        res.json({
            success: true,
            message: 'Reserva confirmada exitosamente. Se ha creado un pago pendiente.'
        });

    } catch (error) {
        console.error('Error confirmando reserva:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor'
        });
    }
});

// PUT /api/reservas/:id/rechazar - Rechazar reserva (solo admins)
router.put('/:id/rechazar', verifyToken, async (req, res) => {
    try {
        // Solo administradores pueden rechazar reservas
        if (req.user.role !== 1) {
            return res.status(403).json({
                success: false,
                error: 'Acceso denegado. Solo administradores pueden rechazar reservas.'
            });
        }

        const { id } = req.params;
        const { motivo } = req.body;

        console.log('❌ Administrador rechazando reserva:', id, 'Motivo:', motivo);

        // Verificar que la reserva existe
        const checkQuery = `SELECT IdReserva FROM dbo.Reservas WHERE IdReserva = @idReserva`;
        const checkResult = await executeQuery(checkQuery, { idReserva: id });

        if (checkResult.recordset.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Reserva no encontrada'
            });
        }

        // Actualizar estado a cancelada
        const updateQuery = `
            UPDATE dbo.Reservas 
            SET Estado = 'cancelada',
                Observaciones = CASE 
                    WHEN Observaciones IS NOT NULL THEN Observaciones + ' | Motivo rechazo: ' + @motivo
                    ELSE 'Motivo rechazo: ' + @motivo
                END
            WHERE IdReserva = @idReserva
        `;

        await executeQuery(updateQuery, {
            idReserva: id,
            motivo: motivo || 'Sin motivo especificado'
        });

        console.log('❌ Reserva rechazada exitosamente');

        res.json({
            success: true,
            message: 'Reserva rechazada exitosamente'
        });

    } catch (error) {
        console.error('Error rechazando reserva:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor'
        });
    }
});

// GET /api/reservas - Obtener reservas según el rol del usuario
router.get('/', verifyToken, async (req, res) => {
    try {
        let query;
        let params = {};

        if (req.user.role === 1) {
            // Administradores pueden ver todas las reservas
            query = `
                SELECT r.IdReserva, r.IdUsuario, r.IdServicio, r.IdVehiculo, 
                       r.FechaReserva, r.HoraReserva, r.Observaciones, r.Estado, r.FechaCreacion,
                       u.NombreCompleto as NombreUsuario, u.CorreoElectronico,
                       s.NombreServicio, s.Precio,
                       v.NombreVehiculo
                FROM dbo.Reservas r
                INNER JOIN dbo.Usuarios u ON r.IdUsuario = u.IdUsuario
                INNER JOIN dbo.Servicios s ON r.IdServicio = s.IdServicio
                INNER JOIN dbo.Vehiculos v ON r.IdVehiculo = v.IdVehiculo
                ORDER BY r.FechaCreacion DESC
            `;
        } else {
            // Usuarios normales solo ven sus propias reservas
            query = `
                SELECT r.IdReserva, r.IdUsuario, r.IdServicio, r.IdVehiculo, 
                       r.FechaReserva, r.HoraReserva, r.Observaciones, r.Estado, r.FechaCreacion,
                       u.NombreCompleto as NombreUsuario, u.CorreoElectronico,
                       s.NombreServicio, s.Precio,
                       v.NombreVehiculo
                FROM dbo.Reservas r
                INNER JOIN dbo.Usuarios u ON r.IdUsuario = u.IdUsuario
                INNER JOIN dbo.Servicios s ON r.IdServicio = s.IdServicio
                INNER JOIN dbo.Vehiculos v ON r.IdVehiculo = v.IdVehiculo
                WHERE r.IdUsuario = @userId
                ORDER BY r.FechaCreacion DESC
            `;
            params.userId = req.user.userId;
        }

        const result = await executeQuery(query, params);

        res.json({
            success: true,
            data: result.recordset
        });

    } catch (error) {
        console.error('Error obteniendo reservas:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor'
        });
    }
});

// GET /api/reservas/calendario - Obtener reservas para el calendario del admin
router.get('/calendario', verifyToken, async (req, res) => {
    try {
        // Solo administradores pueden ver el calendario completo
        if (req.user.role !== 1) {
            return res.status(403).json({
                success: false,
                error: 'Acceso denegado. Solo administradores.'
            });
        }

        const query = `
            SELECT r.IdReserva, r.IdUsuario, r.IdServicio, r.IdVehiculo, 
                   r.FechaReserva, r.HoraReserva, r.Observaciones, r.Estado, r.FechaCreacion,
                   u.NombreCompleto as NombreUsuario, u.CorreoElectronico,
                   s.NombreServicio, s.Precio,
                   v.NombreVehiculo,
                   p.IdPago, p.Estado as EstadoPago, p.Monto as MontoPago
            FROM dbo.Reservas r
            INNER JOIN dbo.Usuarios u ON r.IdUsuario = u.IdUsuario
            INNER JOIN dbo.Servicios s ON r.IdServicio = s.IdServicio
            INNER JOIN dbo.Vehiculos v ON r.IdVehiculo = v.IdVehiculo
            LEFT JOIN dbo.Pagos p ON r.IdReserva = p.IdReserva
            WHERE r.Estado IN ('confirmada', 'pendiente')
            ORDER BY r.FechaReserva DESC, r.HoraReserva ASC
        `;

        const result = await executeQuery(query);

        // Agrupar por fecha para el calendario
        const reservasPorFecha = {};
        result.recordset.forEach(reserva => {
            const fecha = reserva.FechaReserva;
            if (!reservasPorFecha[fecha]) {
                reservasPorFecha[fecha] = [];
            }
            reservasPorFecha[fecha].push({
                ...reserva,
                pagado: reserva.EstadoPago === 'aprobado' || reserva.EstadoPago === 'pagado'
            });
        });

        res.json({
            success: true,
            data: result.recordset,
            calendario: reservasPorFecha
        });

    } catch (error) {
        console.error('Error obteniendo reservas para calendario:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor'
        });
    }
});

module.exports = router;