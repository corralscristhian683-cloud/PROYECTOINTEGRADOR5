const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const { executeQuery } = require('../config/database');

const router = express.Router();

// Middleware de validación
const validateLogin = [
    body('email').isLength({ min: 1 }).withMessage('Email requerido'),
    body('password').isLength({ min: 1 }).withMessage('Contraseña requerida')
];

// POST /api/auth/login
router.post('/login', validateLogin, async (req, res) => {
    try {
        // Validar entrada
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                error: 'Datos de entrada inválidos',
                details: errors.array()
            });
        }

        const { email, password } = req.body;

        // Verificar si es el usuario SA
        if (email.toLowerCase() === 'sa' && (password === '12345678' || password === 'ProyectoI123!')) {
            const saUser = {
                IdUsuario: 0, // Usar ID 0 para SA
                NombreCompleto: 'Administrador SA',
                CorreoElectronico: 'sa',
                role: 1, // Cambiar IdRol por role para consistencia
                EsAdministrador: true,
                Activo: true
            };

            const token = jwt.sign(
                {
                    userId: saUser.IdUsuario,
                    email: saUser.CorreoElectronico,
                    role: saUser.role
                },
                process.env.JWT_SECRET,
                { expiresIn: '24h' }
            );

            return res.json({
                success: true,
                data: saUser,
                token: token,
                message: 'Login exitoso como Administrador SA'
            });
        }

        // Buscar usuario en la base de datos
        const query = `
            SELECT u.IdUsuario, u.NombreCompleto, u.CorreoElectronico, u.Telefono, 
                   u.Direccion, u.Contraseña, u.EsAdministrador, u.Activo
            FROM Usuarios u
            WHERE u.CorreoElectronico = @email AND u.Activo = 1
        `;

        const result = await executeQuery(query, { email });

        if (result.recordset.length === 0) {
            return res.status(401).json({
                success: false,
                error: 'Credenciales inválidas'
            });
        }

        const user = result.recordset[0];

        // Verificar contraseña
        // Nota: En un sistema real, las contraseñas deberían estar hasheadas
        // Por ahora comparamos directamente para simplicidad
        if (password !== user.Contraseña) {
            return res.status(401).json({
                success: false,
                error: 'Credenciales inválidas'
            });
        }

        // Generar JWT
        const token = jwt.sign(
            {
                userId: user.IdUsuario,
                email: user.CorreoElectronico,
                role: user.EsAdministrador ? 1 : 2 // 1 para admin, 2 para usuario normal
            },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        // Remover contraseña de la respuesta y agregar role
        delete user.Contraseña;
        user.role = user.EsAdministrador ? 1 : 2; // Agregar role para consistencia

        res.json({
            success: true,
            data: user,
            token: token,
            message: 'Login exitoso'
        });

    } catch (error) {
        console.error('Error en login:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor'
        });
    }
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
    // En un sistema con tokens JWT, el logout se maneja en el cliente
    // Aquí podríamos implementar una blacklist de tokens si fuera necesario
    res.json({
        success: true,
        message: 'Logout exitoso'
    });
});

// Middleware para verificar JWT
const verifyToken = (req, res, next) => {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
        return res.status(401).json({
            success: false,
            error: 'Token de acceso requerido'
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        res.status(401).json({
            success: false,
            error: 'Token inválido'
        });
    }
};

// GET /api/auth/verify - Verificar token
router.get('/verify', verifyToken, async (req, res) => {
    try {
        // Si es SA, devolver datos del SA
        if (req.user.userId === 0) {
            return res.json({
                success: true,
                data: {
                    IdUsuario: 0,
                    NombreCompleto: 'Administrador SA',
                    CorreoElectronico: 'sa',
                    EsAdministrador: true,
                    Activo: true
                }
            });
        }

        // Buscar usuario en la base de datos
        const query = `
            SELECT u.IdUsuario, u.NombreCompleto, u.CorreoElectronico, u.Telefono, 
                   u.Direccion, u.EsAdministrador, u.Activo
            FROM Usuarios u
            WHERE u.IdUsuario = @userId AND u.Activo = 1
        `;

        const result = await executeQuery(query, { userId: req.user.userId });

        if (result.recordset.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Usuario no encontrado'
            });
        }

        res.json({
            success: true,
            data: result.recordset[0]
        });

    } catch (error) {
        console.error('Error verificando token:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor'
        });
    }
});

module.exports = router;
module.exports.verifyToken = verifyToken;