-- =============================================
-- EXTENSIONES DE BASE DE DATOS: ProyectoI
-- Vistas, Procedimientos y Funcionalidades Adicionales
-- =============================================

USE ProyectoI;
GO

-- =============================================
-- VISTAS ÚTILES
-- =============================================

-- Vista: Reservas con información completa
CREATE VIEW VW_ReservasCompletas AS
SELECT 
    r.IdReserva,
    r.IdUsuario,
    u.NombreCompleto AS NombreCliente,
    u.CorreoElectronico,
    u.Telefono,
    r.IdServicio,
    s.NombreServicio,
    s.Precio,
    r.IdVehiculo,
    v.NombreVehiculo AS Vehiculo,
    v.Placa,
    r.FechaReserva,
    r.HoraReserva,
    r.Observaciones,
    r.Estado AS EstadoReserva,
    r.FechaCreacion
FROM Reservas r
INNER JOIN Usuarios u ON r.IdUsuario = u.IdUsuario
INNER JOIN Servicios s ON r.IdServicio = s.IdServicio
INNER JOIN Vehiculos v ON r.IdVehiculo = v.IdVehiculo;
GO

-- Vista: Pagos con información completa
CREATE VIEW VW_PagosCompletos AS
SELECT 
    p.IdPago,
    p.IdReserva,
    u.NombreCompleto AS NombreCliente,
    s.NombreServicio,
    p.Monto,
    p.MetodoPago,
    p.Estado AS EstadoPago,
    p.FechaPago,
    p.FechaAprobacion
FROM Pagos p
INNER JOIN Reservas r ON p.IdReserva = r.IdReserva
INNER JOIN Usuarios u ON p.IdUsuario = u.IdUsuario
INNER JOIN Servicios s ON r.IdServicio = s.IdServicio;
GO

-- Vista: Administradores del sistema
CREATE VIEW VW_Administradores AS
SELECT 
    u.IdUsuario,
    u.NombreCompleto,
    u.CorreoElectronico,
    u.Telefono,
    u.Direccion,
    u.FechaRegistro,
    u.Activo,
    uc.NombreCompleto AS CreadoPor
FROM Usuarios u
LEFT JOIN Usuarios uc ON u.CreadoPor = uc.IdUsuario
WHERE u.EsAdministrador = 1;
GO

-- =============================================
-- PROCEDIMIENTOS ALMACENADOS
-- =============================================

-- Procedimiento: Obtener reservas por fecha
CREATE PROCEDURE SP_ObtenerReservasPorFecha
    @Fecha DATE
AS
BEGIN
    SELECT * FROM VW_ReservasCompletas 
    WHERE FechaReserva = @Fecha
    ORDER BY HoraReserva;
END;
GO

-- Procedimiento: Obtener pagos pendientes
CREATE PROCEDURE SP_ObtenerPagosPendientes
AS
BEGIN
    SELECT * FROM VW_PagosCompletos 
    WHERE EstadoPago = 'Pendiente'
    ORDER BY FechaPago DESC;
END;
GO

-- Procedimiento: Crear nuevo administrador con usuario de SQL Server
CREATE PROCEDURE SP_CrearAdministrador
    @NombreCompleto NVARCHAR(100),
    @CorreoElectronico NVARCHAR(100),
    @Telefono NVARCHAR(20),
    @Direccion NVARCHAR(200),
    @Contraseña NVARCHAR(255),
    @RolBaseDatos NVARCHAR(50),
    @IdUsuarioCreador INT,
    @Resultado INT OUTPUT,
    @Mensaje NVARCHAR(500) OUTPUT
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        -- Verificar que el usuario creador sea administrador
        IF NOT EXISTS (
            SELECT 1 FROM Usuarios u 
            INNER JOIN Roles r ON u.IdRol = r.IdRol 
            WHERE u.IdUsuario = @IdUsuarioCreador AND r.NombreRol = 'Administrador'
        )
        BEGIN
            SET @Resultado = 0;
            SET @Mensaje = 'Solo los administradores pueden crear nuevos administradores';
            RETURN;
        END
        
        -- Verificar que el correo no exista
        IF EXISTS (SELECT 1 FROM Usuarios WHERE CorreoElectronico = @CorreoElectronico)
        BEGIN
            SET @Resultado = 0;
            SET @Mensaje = 'El correo electrónico ya está registrado';
            RETURN;
        END
        
        -- Crear el nuevo administrador en la tabla Usuarios
        INSERT INTO Usuarios (
            NombreCompleto, 
            CorreoElectronico, 
            Telefono, 
            Direccion, 
            Contraseña, 
            EsAdministrador, 
            CreadoPor
        )
        VALUES (
            @NombreCompleto,
            @CorreoElectronico,
            @Telefono,
            @Direccion,
            @Contraseña,
            1,
            @IdUsuarioCreador
        );
        
        -- Crear usuario de SQL Server
        DECLARE @SqlCommand NVARCHAR(MAX);
        DECLARE @NombreUsuario NVARCHAR(100);
        
        -- Generar nombre de usuario basado en el email (sin @dominio)
        SET @NombreUsuario = LEFT(@CorreoElectronico, CHARINDEX('@', @CorreoElectronico) - 1);
        SET @NombreUsuario = REPLACE(@NombreUsuario, '.', '_');
        SET @NombreUsuario = REPLACE(@NombreUsuario, '-', '_');
        
        -- Crear login de SQL Server
        SET @SqlCommand = 'CREATE LOGIN [' + @NombreUsuario + '] WITH PASSWORD = ''' + @Contraseña + ''', DEFAULT_DATABASE = [ProyectoI]';
        EXEC sp_executesql @SqlCommand;
        
        -- Crear usuario en la base de datos
        SET @SqlCommand = 'CREATE USER [' + @NombreUsuario + '] FOR LOGIN [' + @NombreUsuario + ']';
        EXEC sp_executesql @SqlCommand;
        
        -- Asignar roles según la selección
        IF @RolBaseDatos = 'db_owner'
        BEGIN
            SET @SqlCommand = 'ALTER ROLE db_owner ADD MEMBER [' + @NombreUsuario + ']';
            EXEC sp_executesql @SqlCommand;
        END
        ELSE IF @RolBaseDatos = 'db_datareader'
        BEGIN
            SET @SqlCommand = 'ALTER ROLE db_datareader ADD MEMBER [' + @NombreUsuario + ']';
            EXEC sp_executesql @SqlCommand;
        END
        ELSE IF @RolBaseDatos = 'db_datawriter'
        BEGIN
            SET @SqlCommand = 'ALTER ROLE db_datawriter ADD MEMBER [' + @NombreUsuario + ']';
            EXEC sp_executesql @SqlCommand;
        END
        ELSE IF @RolBaseDatos = 'db_datareader_datawriter'
        BEGIN
            SET @SqlCommand = 'ALTER ROLE db_datareader ADD MEMBER [' + @NombreUsuario + ']';
            EXEC sp_executesql @SqlCommand;
            SET @SqlCommand = 'ALTER ROLE db_datawriter ADD MEMBER [' + @NombreUsuario + ']';
            EXEC sp_executesql @SqlCommand;
        END
        
        -- Asignar al rol personalizado AppAdministradores
        SET @SqlCommand = 'ALTER ROLE AppAdministradores ADD MEMBER [' + @NombreUsuario + ']';
        EXEC sp_executesql @SqlCommand;
        
        SET @Resultado = 1;
        SET @Mensaje = 'Administrador y usuario de SQL Server creados exitosamente. Usuario: ' + @NombreUsuario;
        
        -- Log de la actividad
        INSERT INTO LogActividades (IdUsuario, Accion, Descripcion, TablaAfectada)
        VALUES (@IdUsuarioCreador, 'CREATE_ADMIN_USER', 'Creación de administrador y usuario SQL: ' + @CorreoElectronico + ' (' + @NombreUsuario + ')', 'Usuarios');
        
    END TRY
    BEGIN CATCH
        SET @Resultado = 0;
        SET @Mensaje = 'Error al crear administrador: ' + ERROR_MESSAGE();
        
        -- Intentar limpiar si algo falló
        BEGIN TRY
            DECLARE @CleanupUser NVARCHAR(100) = LEFT(@CorreoElectronico, CHARINDEX('@', @CorreoElectronico) - 1);
            SET @CleanupUser = REPLACE(@CleanupUser, '.', '_');
            SET @CleanupUser = REPLACE(@CleanupUser, '-', '_');
            
            -- Eliminar usuario si existe
            IF EXISTS (SELECT 1 FROM sys.database_principals WHERE name = @CleanupUser)
            BEGIN
                SET @SqlCommand = 'DROP USER [' + @CleanupUser + ']';
                EXEC sp_executesql @SqlCommand;
            END
            
            -- Eliminar login si existe
            IF EXISTS (SELECT 1 FROM sys.server_principals WHERE name = @CleanupUser)
            BEGIN
                SET @SqlCommand = 'DROP LOGIN [' + @CleanupUser + ']';
                EXEC sp_executesql @SqlCommand;
            END
        END TRY
        BEGIN CATCH
            -- Si la limpieza falla, no hacer nada
        END CATCH
    END CATCH
END;
GO

-- Procedimiento: Aprobar pago
CREATE PROCEDURE SP_AprobarPago
    @IdPago INT,
    @IdUsuarioAprobador INT,
    @Resultado INT OUTPUT,
    @Mensaje NVARCHAR(500) OUTPUT
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        -- Verificar que el usuario aprobador sea administrador
        IF NOT EXISTS (
            SELECT 1 FROM Usuarios u 
            WHERE u.IdUsuario = @IdUsuarioAprobador AND u.EsAdministrador = 1
        )
        BEGIN
            SET @Resultado = 0;
            SET @Mensaje = 'Solo los administradores pueden aprobar pagos';
            RETURN;
        END
        
        -- Verificar que el pago existe y está pendiente
        IF NOT EXISTS (
            SELECT 1 FROM Pagos p
            WHERE p.IdPago = @IdPago AND p.Estado = 'pendiente'
        )
        BEGIN
            SET @Resultado = 0;
            SET @Mensaje = 'El pago no existe o no está pendiente';
            RETURN;
        END
        
        -- Aprobar el pago
        UPDATE Pagos 
        SET Estado = 'pagado',
            FechaAprobacion = GETDATE(),
            UsuarioAprobacion = @IdUsuarioAprobador
        WHERE IdPago = @IdPago;
        
        SET @Resultado = 1;
        SET @Mensaje = 'Pago aprobado exitosamente';
        
        -- Log de la actividad
        INSERT INTO LogActividades (IdUsuario, Accion, Descripcion, TablaAfectada, IdRegistroAfectado)
        VALUES (@IdUsuarioAprobador, 'APPROVE_PAYMENT', 'Aprobación de pago', 'Pagos', @IdPago);
        
    END TRY
    BEGIN CATCH
        SET @Resultado = 0;
        SET @Mensaje = 'Error al aprobar pago: ' + ERROR_MESSAGE();
    END CATCH
END;
GO

-- Procedimiento: Rechazar pago
CREATE PROCEDURE SP_RechazarPago
    @IdPago INT,
    @IdUsuarioAprobador INT,
    @Motivo NVARCHAR(500),
    @Resultado INT OUTPUT,
    @Mensaje NVARCHAR(500) OUTPUT
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        -- Verificar que el usuario aprobador sea administrador
        IF NOT EXISTS (
            SELECT 1 FROM Usuarios u 
            WHERE u.IdUsuario = @IdUsuarioAprobador AND u.EsAdministrador = 1
        )
        BEGIN
            SET @Resultado = 0;
            SET @Mensaje = 'Solo los administradores pueden rechazar pagos';
            RETURN;
        END
        
        -- Verificar que el pago existe y está pendiente
        IF NOT EXISTS (
            SELECT 1 FROM Pagos p
            WHERE p.IdPago = @IdPago AND p.Estado = 'pendiente'
        )
        BEGIN
            SET @Resultado = 0;
            SET @Mensaje = 'El pago no existe o no está pendiente';
            RETURN;
        END
        
        -- Rechazar el pago
        UPDATE Pagos 
        SET Estado = 'rechazado',
            FechaAprobacion = GETDATE(),
            UsuarioAprobacion = @IdUsuarioAprobador
        WHERE IdPago = @IdPago;
        
        SET @Resultado = 1;
        SET @Mensaje = 'Pago rechazado exitosamente';
        
        -- Log de la actividad
        INSERT INTO LogActividades (IdUsuario, Accion, Descripcion, TablaAfectada, IdRegistroAfectado)
        VALUES (@IdUsuarioAprobador, 'REJECT_PAYMENT', 'Rechazo de pago: ' + @Motivo, 'Pagos', @IdPago);
        
    END TRY
    BEGIN CATCH
        SET @Resultado = 0;
        SET @Mensaje = 'Error al rechazar pago: ' + ERROR_MESSAGE();
    END CATCH
END;
GO

-- Procedimiento: Obtener estadísticas del dashboard
CREATE PROCEDURE SP_ObtenerEstadisticasDashboard
    @FechaInicio DATE = NULL,
    @FechaFin DATE = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    -- Si no se proporcionan fechas, usar el mes actual
    IF @FechaInicio IS NULL
        SET @FechaInicio = DATEFROMPARTS(YEAR(GETDATE()), MONTH(GETDATE()), 1);
    
    IF @FechaFin IS NULL
        SET @FechaFin = EOMONTH(GETDATE());
    
    -- Estadísticas generales
    SELECT 
        'RESERVAS_TOTALES' AS Metrica,
        COUNT(*) AS Valor
    FROM Reservas 
    WHERE FechaReserva BETWEEN @FechaInicio AND @FechaFin
    
    UNION ALL
    
    SELECT 
        'RESERVAS_HOY' AS Metrica,
        COUNT(*) AS Valor
    FROM Reservas 
    WHERE FechaReserva = CAST(GETDATE() AS DATE)
    
    UNION ALL
    
    SELECT 
        'PAGOS_PENDIENTES' AS Metrica,
        COUNT(*) AS Valor
    FROM Pagos p
    WHERE p.Estado = 'pendiente'
    
    UNION ALL
    
    SELECT 
        'INGRESOS_MES' AS Metrica,
        COALESCE(SUM(p.Monto), 0) AS Valor
    FROM Pagos p
    WHERE p.Estado = 'pagado'
    AND CAST(p.FechaPago AS DATE) BETWEEN @FechaInicio AND @FechaFin;
END;
GO

-- =============================================
-- TRIGGERS PARA AUDITORÍA
-- =============================================

-- Trigger: Log de actividades en Reservas
CREATE TRIGGER TR_Reservas_Log
ON Reservas
AFTER INSERT, UPDATE, DELETE
AS
BEGIN
    DECLARE @Accion NVARCHAR(50);
    
    IF EXISTS(SELECT * FROM inserted) AND EXISTS(SELECT * FROM deleted)
        SET @Accion = 'UPDATE';
    ELSE IF EXISTS(SELECT * FROM inserted)
        SET @Accion = 'INSERT';
    ELSE
        SET @Accion = 'DELETE';
    
    INSERT INTO LogActividades (IdUsuario, Accion, Descripcion, TablaAfectada, IdRegistroAfectado)
    SELECT 
        COALESCE(i.IdUsuario, d.IdUsuario),
        @Accion,
        'Operación ' + @Accion + ' en tabla Reservas',
        'Reservas',
        COALESCE(i.IdReserva, d.IdReserva)
    FROM inserted i
    FULL OUTER JOIN deleted d ON i.IdReserva = d.IdReserva;
END;
GO

-- Trigger: Log de actividades en Pagos
CREATE TRIGGER TR_Pagos_Log
ON Pagos
AFTER INSERT, UPDATE, DELETE
AS
BEGIN
    DECLARE @Accion NVARCHAR(50);
    
    IF EXISTS(SELECT * FROM inserted) AND EXISTS(SELECT * FROM deleted)
        SET @Accion = 'UPDATE';
    ELSE IF EXISTS(SELECT * FROM inserted)
        SET @Accion = 'INSERT';
    ELSE
        SET @Accion = 'DELETE';
    
    INSERT INTO LogActividades (IdUsuario, Accion, Descripcion, TablaAfectada, IdRegistroAfectado)
    SELECT 
        COALESCE(i.IdUsuario, d.IdUsuario),
        @Accion,
        'Operación ' + @Accion + ' en tabla Pagos',
        'Pagos',
        COALESCE(i.IdPago, d.IdPago)
    FROM inserted i
    FULL OUTER JOIN deleted d ON i.IdPago = d.IdPago;
END;
GO

-- =============================================
-- FUNCIONES ÚTILES
-- =============================================

-- Función: Validar formato de email
CREATE FUNCTION FN_ValidarEmail(@Email NVARCHAR(100))
RETURNS BIT
AS
BEGIN
    DECLARE @Resultado BIT = 0;
    
    IF @Email LIKE '%_@_%._%' 
        AND @Email NOT LIKE '%@%@%'
        AND @Email NOT LIKE '%.@%'
        AND @Email NOT LIKE '%@.%'
        AND LEN(@Email) > 5
        SET @Resultado = 1;
    
    RETURN @Resultado;
END;
GO

-- Función: Obtener próximo horario disponible
CREATE FUNCTION FN_ProximoHorarioDisponible(@Fecha DATE)
RETURNS TABLE
AS
RETURN
(
    SELECT TOP 1
        h.HoraInicio,
        h.HoraFin
    FROM HorariosDisponibles h
    WHERE h.DiaSemana = DATEPART(WEEKDAY, @Fecha)
    AND h.Activo = 1
    AND NOT EXISTS (
        SELECT 1 FROM Reservas r
        WHERE r.FechaReserva = @Fecha
        AND r.HoraReserva = h.HoraInicio
        AND r.Estado IN ('confirmada', 'pendiente')
    )
    ORDER BY h.HoraInicio
);
GO

-- =============================================
-- ROLES FIJOS DE BASE DE DATOS SQL SERVER
-- =============================================

-- IMPLEMENTACIÓN DE ROLES FIJOS DE SQL SERVER
-- Estos roles están predefinidos en SQL Server y existen en cada base de datos

PRINT 'Configurando Roles Fijos de Base de Datos SQL Server...';

-- =============================================
-- ROLES FIJOS PRINCIPALES
-- =============================================

-- 1. db_owner: Permite realizar cualquier actividad en la base de datos
-- Este rol tiene todos los permisos en la base de datos
PRINT 'Configurando rol db_owner...';

-- 2. db_datareader: Permite ver todos los datos de las tablas de usuario en la base de datos
-- Este rol puede ejecutar SELECT en todas las tablas de usuario
PRINT 'Configurando rol db_datareader...';

-- 3. db_datawriter: Permite agregar, modificar o eliminar datos en todas las tablas de usuario
-- Este rol puede ejecutar INSERT, UPDATE y DELETE en todas las tablas de usuario
PRINT 'Configurando rol db_datawriter...';

-- =============================================
-- ROLES FIJOS ADICIONALES DISPONIBLES
-- =============================================

-- db_ddladmin: Puede ejecutar comandos DDL (CREATE, ALTER, DROP)
-- db_securityadmin: Puede administrar permisos y roles
-- db_accessadmin: Puede agregar o quitar usuarios de la base de datos
-- db_backupoperator: Puede hacer backup de la base de datos
-- db_denydatareader: No puede leer datos de las tablas de usuario
-- db_denydatawriter: No puede modificar datos en las tablas de usuario

-- =============================================
-- USUARIOS Y ASIGNACIÓN DE ROLES
-- =============================================

-- Crear usuario administrador principal con rol db_owner
IF NOT EXISTS (SELECT * FROM sys.database_principals WHERE name = 'AdminPrincipal')
BEGIN
    CREATE USER AdminPrincipal WITHOUT LOGIN;
    ALTER ROLE db_owner ADD MEMBER AdminPrincipal;
    PRINT 'Usuario AdminPrincipal creado y asignado al rol db_owner';
END
ELSE
BEGIN
    ALTER ROLE db_owner ADD MEMBER AdminPrincipal;
    PRINT 'Usuario AdminPrincipal asignado al rol db_owner';
END;

-- Crear usuario para operaciones de solo lectura con rol db_datareader
IF NOT EXISTS (SELECT * FROM sys.database_principals WHERE name = 'LectorDatos')
BEGIN
    CREATE USER LectorDatos WITHOUT LOGIN;
    ALTER ROLE db_datareader ADD MEMBER LectorDatos;
    PRINT 'Usuario LectorDatos creado y asignado al rol db_datareader';
END
ELSE
BEGIN
    ALTER ROLE db_datareader ADD MEMBER LectorDatos;
    PRINT 'Usuario LectorDatos asignado al rol db_datareader';
END;

-- Crear usuario para operaciones de escritura con rol db_datawriter
IF NOT EXISTS (SELECT * FROM sys.database_principals WHERE name = 'EscritorDatos')
BEGIN
    CREATE USER EscritorDatos WITHOUT LOGIN;
    ALTER ROLE db_datawriter ADD MEMBER EscritorDatos;
    PRINT 'Usuario EscritorDatos creado y asignado al rol db_datawriter';
END
ELSE
BEGIN
    ALTER ROLE db_datawriter ADD MEMBER EscritorDatos;
    PRINT 'Usuario EscritorDatos asignado al rol db_datawriter';
END;

-- Crear usuario con permisos combinados de lectura y escritura
IF NOT EXISTS (SELECT * FROM sys.database_principals WHERE name = 'UsuarioCompleto')
BEGIN
    CREATE USER UsuarioCompleto WITHOUT LOGIN;
    ALTER ROLE db_datareader ADD MEMBER UsuarioCompleto;
    ALTER ROLE db_datawriter ADD MEMBER UsuarioCompleto;
    PRINT 'Usuario UsuarioCompleto creado y asignado a roles db_datareader y db_datawriter';
END
ELSE
BEGIN
    ALTER ROLE db_datareader ADD MEMBER UsuarioCompleto;
    ALTER ROLE db_datawriter ADD MEMBER UsuarioCompleto;
    PRINT 'Usuario UsuarioCompleto asignado a roles db_datareader y db_datawriter';
END;

-- =============================================
-- ROLES PERSONALIZADOS PARA LA APLICACIÓN
-- =============================================

-- Crear rol personalizado para administradores de la aplicación
IF NOT EXISTS (SELECT * FROM sys.database_principals WHERE name = 'AppAdministradores')
BEGIN
    CREATE ROLE AppAdministradores;
    PRINT 'Rol personalizado AppAdministradores creado';
END;

-- Crear rol personalizado para clientes de la aplicación
IF NOT EXISTS (SELECT * FROM sys.database_principals WHERE name = 'AppClientes')
BEGIN
    CREATE ROLE AppClientes;
    PRINT 'Rol personalizado AppClientes creado';
END;

-- Asignar roles fijos a roles personalizados
-- Los administradores de la aplicación tendrán permisos completos (db_owner)
ALTER ROLE db_owner ADD MEMBER AppAdministradores;
ALTER ROLE db_datareader ADD MEMBER AppAdministradores;
ALTER ROLE db_datawriter ADD MEMBER AppAdministradores;
ALTER ROLE db_ddladmin ADD MEMBER AppAdministradores;
ALTER ROLE db_securityadmin ADD MEMBER AppAdministradores;

-- Los clientes tendrán permisos limitados (solo lectura y escritura de datos)
ALTER ROLE db_datareader ADD MEMBER AppClientes;

-- =============================================
-- PERMISOS ESPECÍFICOS PARA ROLES PERSONALIZADOS
-- =============================================

-- Permisos específicos para AppAdministradores (acceso completo)
GRANT SELECT, INSERT, UPDATE, DELETE ON Usuarios TO AppAdministradores;
GRANT SELECT, INSERT, UPDATE, DELETE ON Reservas TO AppAdministradores;
GRANT SELECT, INSERT, UPDATE, DELETE ON Pagos TO AppAdministradores;
GRANT SELECT, INSERT, UPDATE, DELETE ON Vehiculos TO AppAdministradores;
GRANT SELECT, INSERT, UPDATE, DELETE ON Servicios TO AppAdministradores;
GRANT SELECT, INSERT, UPDATE, DELETE ON TiposVehiculo TO AppAdministradores;
GRANT SELECT, INSERT, UPDATE, DELETE ON CategoriaServicios TO AppAdministradores;
GRANT SELECT, INSERT, UPDATE, DELETE ON MetodosPago TO AppAdministradores;
GRANT SELECT, INSERT, UPDATE, DELETE ON EstadosPago TO AppAdministradores;
GRANT SELECT, INSERT, UPDATE, DELETE ON EstadosReserva TO AppAdministradores;
GRANT SELECT, INSERT, UPDATE, DELETE ON HorariosDisponibles TO AppAdministradores;
GRANT SELECT, INSERT, UPDATE, DELETE ON ConfiguracionSistema TO AppAdministradores;
GRANT SELECT ON LogActividades TO AppAdministradores;

-- Permisos para AppClientes (acceso limitado)
GRANT SELECT ON Usuarios TO AppClientes;
GRANT SELECT, INSERT, UPDATE ON Reservas TO AppClientes;
GRANT SELECT, INSERT ON Pagos TO AppClientes;
GRANT SELECT, INSERT, UPDATE ON Vehiculos TO AppClientes;
GRANT SELECT ON Servicios TO AppClientes;
GRANT SELECT ON TiposVehiculo TO AppClientes;
GRANT SELECT ON CategoriaServicios TO AppClientes;
GRANT SELECT ON MetodosPago TO AppClientes;
GRANT SELECT ON EstadosPago TO AppClientes;
GRANT SELECT ON EstadosReserva TO AppClientes;
GRANT SELECT ON HorariosDisponibles TO AppClientes;

-- Permisos en vistas para AppAdministradores
GRANT SELECT ON VW_ReservasCompletas TO AppAdministradores;
GRANT SELECT ON VW_PagosCompletos TO AppAdministradores;
GRANT SELECT ON VW_Administradores TO AppAdministradores;

-- Permisos en vistas para AppClientes
GRANT SELECT ON VW_ReservasCompletas TO AppClientes;
GRANT SELECT ON VW_PagosCompletos TO AppClientes;

-- Permisos en procedimientos para AppAdministradores
GRANT EXECUTE ON SP_ObtenerReservasPorFecha TO AppAdministradores;
GRANT EXECUTE ON SP_ObtenerPagosPendientes TO AppAdministradores;
GRANT EXECUTE ON SP_CrearAdministrador TO AppAdministradores;
GRANT EXECUTE ON SP_AprobarPago TO AppAdministradores;
GRANT EXECUTE ON SP_RechazarPago TO AppAdministradores;
GRANT EXECUTE ON SP_ObtenerEstadisticasDashboard TO AppAdministradores;

-- Permisos en funciones
GRANT SELECT ON FN_ProximoHorarioDisponible TO AppAdministradores;
GRANT SELECT ON FN_ProximoHorarioDisponible TO AppClientes;

-- =============================================
-- USUARIOS DE APLICACIÓN
-- =============================================

-- Usuario administrador de la aplicación
IF NOT EXISTS (SELECT * FROM sys.database_principals WHERE name = 'AppAdminUser')
BEGIN
    CREATE USER AppAdminUser WITHOUT LOGIN;
    ALTER ROLE AppAdministradores ADD MEMBER AppAdminUser;
    PRINT 'Usuario AppAdminUser creado y asignado al rol AppAdministradores';
END
ELSE
BEGIN
    ALTER ROLE AppAdministradores ADD MEMBER AppAdminUser;
    PRINT 'Usuario AppAdminUser asignado al rol AppAdministradores';
END;

-- Usuario cliente de la aplicación
IF NOT EXISTS (SELECT * FROM sys.database_principals WHERE name = 'AppClientUser')
BEGIN
    CREATE USER AppClientUser WITHOUT LOGIN;
    ALTER ROLE AppClientes ADD MEMBER AppClientUser;
    PRINT 'Usuario AppClientUser creado y asignado al rol AppClientes';
END
ELSE
BEGIN
    ALTER ROLE AppClientes ADD MEMBER AppClientUser;
    PRINT 'Usuario AppClientUser asignado al rol AppClientes';
END;

-- =============================================
-- VERIFICACIÓN DE ROLES Y PERMISOS
-- =============================================

-- Consulta para verificar los roles fijos de la base de datos
PRINT 'Verificando roles fijos de base de datos...';
SELECT 
    r.name AS NombreRol,
    r.type_desc AS TipoRol,
    CASE 
        WHEN r.name = 'db_owner' THEN 'Permite realizar cualquier actividad en la base de datos'
        WHEN r.name = 'db_datareader' THEN 'Permite ver todos los datos de las tablas de usuario'
        WHEN r.name = 'db_datawriter' THEN 'Permite agregar, modificar o eliminar datos en todas las tablas de usuario'
        WHEN r.name = 'db_ddladmin' THEN 'Puede ejecutar comandos DDL (CREATE, ALTER, DROP)'
        WHEN r.name = 'db_securityadmin' THEN 'Puede administrar permisos y roles'
        WHEN r.name = 'db_accessadmin' THEN 'Puede agregar o quitar usuarios de la base de datos'
        WHEN r.name = 'db_backupoperator' THEN 'Puede hacer backup de la base de datos'
        WHEN r.name = 'db_denydatareader' THEN 'No puede leer datos de las tablas de usuario'
        WHEN r.name = 'db_denydatawriter' THEN 'No puede modificar datos en las tablas de usuario'
        ELSE 'Rol personalizado'
    END AS Descripcion
FROM sys.database_principals r
WHERE r.type = 'R' 
AND r.name LIKE 'db_%'
ORDER BY r.name;

-- Consulta para verificar usuarios y sus roles
PRINT 'Verificando usuarios y sus roles asignados...';
SELECT 
    u.name AS NombreUsuario,
    r.name AS RolAsignado,
    u.type_desc AS TipoUsuario
FROM sys.database_principals u
INNER JOIN sys.database_role_members rm ON u.principal_id = rm.member_principal_id
INNER JOIN sys.database_principals r ON rm.role_principal_id = r.principal_id
WHERE u.type IN ('S', 'U')
ORDER BY u.name, r.name;

PRINT 'Extensiones de base de datos creadas exitosamente';
PRINT 'Vistas creadas: 3';
PRINT 'Procedimientos almacenados: 6';
PRINT 'Triggers de auditoría: 2';
PRINT 'Funciones: 2';
PRINT 'Roles de base de datos: 2';
PRINT 'Permisos asignados correctamente';
GO