USE ProyectoI;
GO

-- Drop the procedure if it exists
IF EXISTS (SELECT * FROM sys.objects WHERE type = 'P' AND name = 'SP_CrearAdministrador')
    DROP PROCEDURE SP_CrearAdministrador;
GO

-- Create the stored procedure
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
            CreadoPor,
            Activo
        )
        VALUES (
            @NombreCompleto,
            @CorreoElectronico,
            @Telefono,
            @Direccion,
            @Contraseña,
            1, -- Es administrador
            @IdUsuarioCreador,
            1  -- Activo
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
        
        SET @Resultado = 1;
        SET @Mensaje = 'Administrador y usuario de SQL Server creados exitosamente. Usuario: ' + @NombreUsuario;
        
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

PRINT 'Stored procedure SP_CrearAdministrador created successfully';