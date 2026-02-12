const express = require('express');
const { body, validationResult } = require('express-validator');
const { executeQuery, executeStoredProcedure, sql } = require('../config/database');
const { verifyToken } = require('./auth');

const router = express.Router();

// Middleware de validación para crear usuario
const validateCreateUser = [
    body('NombreCompleto').isLength({ min: 2 }).withMessage('Nombre completo requerido'),
    body('CorreoElectronico').isLength({ min: 1 }).withMessage('Correo electrónico requerido'),
    body('Contraseña').isLength({ min: 6 }).withMessage('Contraseña debe tener al menos 6 caracteres')
];

// GET /api/usuarios - Obtener todos los usuarios (solo admins)
router.get('/', verifyToken, async (req, res) => {
    try {
        // Verificar que sea administrador
        if (req.user.role !== 1) {
            return res.status(403).json({
                success: false,
                error: 'Acceso denegado. Solo administradores.'
            });
        }

        const query = `
            SELECT u.IdUsuario, u.NombreCompleto, u.CorreoElectronico, u.Telefono, 
                   u.Direccion, u.EsAdministrador, u.FechaRegistro, u.Activo,
                   uc.NombreCompleto AS CreadoPor
            FROM Usuarios u
            LEFT JOIN Usuarios uc ON u.CreadoPor = uc.IdUsuario
            ORDER BY u.FechaRegistro DESC
        `;

        const result = await executeQuery(query);

        res.json({
            success: true,
            data: result.recordset
        });

    } catch (error) {
        console.error('Error obteniendo usuarios:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor'
        });
    }
});

// GET /api/usuarios/administradores - Obtener solo administradores
router.get('/administradores', verifyToken, async (req, res) => {
    try {
        // Verificar que sea administrador
        if (req.user.role !== 1) {
            return res.status(403).json({
                success: false,
                error: 'Acceso denegado. Solo administradores.'
            });
        }

        const query = `
            SELECT u.IdUsuario, u.NombreCompleto, u.CorreoElectronico, u.Telefono, 
                   u.Direccion, u.FechaRegistro, u.Activo,
                   uc.NombreCompleto AS CreadoPor
            FROM Usuarios u
            LEFT JOIN Usuarios uc ON u.CreadoPor = uc.IdUsuario
            WHERE u.EsAdministrador = 1
            ORDER BY u.FechaRegistro DESC
        `;

        const result = await executeQuery(query);

        res.json({
            success: true,
            data: result.recordset
        });

    } catch (error) {
        console.error('Error obteniendo administradores:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor'
        });
    }
});

// GET /api/usuarios/:id - Obtener usuario por ID
router.get('/:id', verifyToken, async (req, res) => {
    try {
        const { id } = req.params;

        // Los usuarios solo pueden ver su propia información, los admins pueden ver cualquiera
        if (req.user.role !== 1 && req.user.userId !== parseInt(id)) {
            return res.status(403).json({
                success: false,
                error: 'Acceso denegado'
            });
        }

        const query = `
            SELECT u.IdUsuario, u.NombreCompleto, u.CorreoElectronico, u.Telefono, 
                   u.Direccion, u.EsAdministrador, u.FechaRegistro, u.Activo
            FROM Usuarios u
            WHERE u.IdUsuario = @id
        `;

        const result = await executeQuery(query, { id });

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
        console.error('Error obteniendo usuario:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor'
        });
    }
});

// POST /api/usuarios/register - Registro público de usuarios (sin autenticación)
router.post('/register', validateCreateUser, async (req, res) => {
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

        const { NombreCompleto, CorreoElectronico, Telefono, Direccion, Contraseña } = req.body;

        console.log('📝 Registro público de usuario:', {
            NombreCompleto,
            CorreoElectronico,
            Telefono: Telefono || 'No proporcionado',
            Direccion: Direccion || 'No proporcionada'
        });

        // Verificar si el email ya existe
        const checkEmailQuery = 'SELECT IdUsuario FROM Usuarios WHERE CorreoElectronico = @email';
        const emailCheck = await executeQuery(checkEmailQuery, { email: CorreoElectronico });

        if (emailCheck.recordset.length > 0) {
            return res.status(400).json({
                success: false,
                error: 'El correo electrónico ya está registrado'
            });
        }

        // Crear usuario normal (cliente)
        const insertQuery = `
            INSERT INTO Usuarios (NombreCompleto, CorreoElectronico, Telefono, Direccion, Contraseña, EsAdministrador, Activo, FechaRegistro)
            OUTPUT INSERTED.IdUsuario, INSERTED.NombreCompleto, INSERTED.CorreoElectronico, INSERTED.FechaRegistro
            VALUES (@NombreCompleto, @CorreoElectronico, @Telefono, @Direccion, @Contraseña, 0, 1, GETDATE())
        `;

        const result = await executeQuery(insertQuery, {
            NombreCompleto,
            CorreoElectronico,
            Telefono: Telefono || null,
            Direccion: Direccion || null,
            Contraseña
        });

        console.log('✅ Usuario registrado exitosamente:', result.recordset[0]);

        res.status(201).json({
            success: true,
            data: result.recordset[0],
            message: 'Usuario registrado exitosamente'
        });

    } catch (error) {
        console.error('Error en registro público:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor'
        });
    }
});

// POST /api/usuarios - Crear nuevo usuario (requiere autenticación)
router.post('/', verifyToken, validateCreateUser, async (req, res) => {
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

        const { NombreCompleto, CorreoElectronico, Telefono, Direccion, Contraseña, IdRol } = req.body;

        // Si se está creando un administrador, verificar permisos
        if (req.body.EsAdministrador && req.user.role !== 1) {
            return res.status(403).json({
                success: false,
                error: 'Solo los administradores pueden crear otros administradores'
            });
        }

        // Verificar si el email ya existe
        const checkEmailQuery = 'SELECT IdUsuario FROM Usuarios WHERE CorreoElectronico = @email';
        const emailCheck = await executeQuery(checkEmailQuery, { email: CorreoElectronico });

        if (emailCheck.recordset.length > 0) {
            return res.status(400).json({
                success: false,
                error: 'El correo electrónico ya está registrado'
            });
        }

        // Si es un administrador creando otro administrador, crear directamente
        if (req.body.EsAdministrador) {
            const { RolBaseDatos } = req.body; // Obtener el rol de base de datos del request
            
            // Crear el administrador en la tabla Usuarios
            const insertQuery = `
                INSERT INTO Usuarios (NombreCompleto, CorreoElectronico, Telefono, Direccion, Contraseña, EsAdministrador, CreadoPor, Activo)
                OUTPUT INSERTED.IdUsuario, INSERTED.NombreCompleto, INSERTED.CorreoElectronico
                VALUES (@NombreCompleto, @CorreoElectronico, @Telefono, @Direccion, @Contraseña, 1, @CreadoPor, 1)
            `;

            const result = await executeQuery(insertQuery, {
                NombreCompleto,
                CorreoElectronico,
                Telefono: Telefono || null,
                Direccion: Direccion || null,
                Contraseña,
                CreadoPor: req.user.userId === 0 ? 1 : req.user.userId // Use existing user ID if SA
            });

            let sqlUserMessage = '';
            
            // Intentar crear usuario de SQL Server
            try {
                // Generar nombre de usuario válido para SQL Server
                let nombreUsuario = CorreoElectronico;
                
                // Si contiene @, tomar solo la parte antes del @
                if (nombreUsuario.includes('@')) {
                    nombreUsuario = nombreUsuario.split('@')[0];
                }
                
                // Limpiar caracteres especiales para SQL Server
                nombreUsuario = nombreUsuario.replace(/[^a-zA-Z0-9_]/g, '_');
                
                // Asegurar que no empiece con número
                if (/^[0-9]/.test(nombreUsuario)) {
                    nombreUsuario = 'user_' + nombreUsuario;
                }
                
                // Limitar longitud
                if (nombreUsuario.length > 50) {
                    nombreUsuario = nombreUsuario.substring(0, 50);
                }
                
                console.log(`Creando usuario SQL Server: ${nombreUsuario}`);
                
                // Crear login de SQL Server
                await executeQuery(`CREATE LOGIN [${nombreUsuario}] WITH PASSWORD = '${Contraseña}', DEFAULT_DATABASE = [ProyectoI]`);
                
                // Crear usuario en la base de datos
                await executeQuery(`CREATE USER [${nombreUsuario}] FOR LOGIN [${nombreUsuario}]`);
                
                // Asignar roles según la selección
                if (RolBaseDatos === 'db_owner') {
                    await executeQuery(`ALTER ROLE db_owner ADD MEMBER [${nombreUsuario}]`);
                } else if (RolBaseDatos === 'db_datareader') {
                    await executeQuery(`ALTER ROLE db_datareader ADD MEMBER [${nombreUsuario}]`);
                } else if (RolBaseDatos === 'db_datawriter') {
                    await executeQuery(`ALTER ROLE db_datawriter ADD MEMBER [${nombreUsuario}]`);
                } else if (RolBaseDatos === 'db_datareader_datawriter') {
                    await executeQuery(`ALTER ROLE db_datareader ADD MEMBER [${nombreUsuario}]`);
                    await executeQuery(`ALTER ROLE db_datawriter ADD MEMBER [${nombreUsuario}]`);
                }

                sqlUserMessage = ` Usuario SQL Server creado: ${nombreUsuario}`;
            } catch (sqlError) {
                console.error('Error creando usuario SQL Server:', sqlError);
                sqlUserMessage = ' (Nota: No se pudo crear el usuario de SQL Server: ' + sqlError.message + ')';
            }

            res.status(201).json({
                success: true,
                data: result.recordset[0],
                message: `Administrador creado exitosamente.${sqlUserMessage}`
            });
        } else {
            // Crear usuario normal
            const insertQuery = `
                INSERT INTO Usuarios (NombreCompleto, CorreoElectronico, Telefono, Direccion, Contraseña, EsAdministrador, CreadoPor, Activo)
                OUTPUT INSERTED.IdUsuario, INSERTED.NombreCompleto, INSERTED.CorreoElectronico
                VALUES (@NombreCompleto, @CorreoElectronico, @Telefono, @Direccion, @Contraseña, 0, @CreadoPor, 1)
            `;

            const result = await executeQuery(insertQuery, {
                NombreCompleto,
                CorreoElectronico,
                Telefono: Telefono || null,
                Direccion: Direccion || null,
                Contraseña,
                CreadoPor: req.user.userId
            });

            res.status(201).json({
                success: true,
                data: result.recordset[0],
                message: 'Usuario creado exitosamente'
            });
        }

    } catch (error) {
        console.error('Error creando usuario:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor'
        });
    }
});

// PUT /api/usuarios/:id - Actualizar usuario
router.put('/:id', verifyToken, async (req, res) => {
    try {
        const { id } = req.params;
        const { NombreCompleto, Telefono, Direccion, FotoPerfil } = req.body;

        // Los usuarios solo pueden actualizar su propia información, los admins pueden actualizar cualquiera
        if (req.user.role !== 1 && req.user.userId !== parseInt(id)) {
            return res.status(403).json({
                success: false,
                error: 'Acceso denegado'
            });
        }

        const updateQuery = `
            UPDATE Usuarios 
            SET NombreCompleto = @NombreCompleto,
                Telefono = @Telefono,
                Direccion = @Direccion,
                FotoPerfil = @FotoPerfil
            WHERE IdUsuario = @id
        `;

        await executeQuery(updateQuery, {
            id,
            NombreCompleto,
            Telefono: Telefono || null,
            Direccion: Direccion || null,
            FotoPerfil: FotoPerfil || null
        });

        res.json({
            success: true,
            message: 'Usuario actualizado exitosamente'
        });

    } catch (error) {
        console.error('Error actualizando usuario:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor'
        });
    }
});

// DELETE /api/usuarios/:id - Eliminar usuario (solo admins)
router.delete('/:id', verifyToken, async (req, res) => {
    try {
        const { id } = req.params;

        // Solo administradores pueden eliminar usuarios
        if (req.user.role !== 1) {
            return res.status(403).json({
                success: false,
                error: 'Acceso denegado. Solo administradores.'
            });
        }

        // No permitir eliminar al usuario SA o a sí mismo
        if (parseInt(id) === 0 || parseInt(id) === req.user.userId) {
            return res.status(400).json({
                success: false,
                error: 'No se puede eliminar este usuario'
            });
        }

        const deleteQuery = 'UPDATE Usuarios SET Activo = 0 WHERE IdUsuario = @id';
        await executeQuery(deleteQuery, { id });

        res.json({
            success: true,
            message: 'Usuario eliminado exitosamente'
        });

    } catch (error) {
        console.error('Error eliminando usuario:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor'
        });
    }
});

module.exports = router;