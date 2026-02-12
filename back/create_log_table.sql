-- Crear tabla LogActividades que falta
USE ProyectoI;
GO

-- Tabla para log de actividades
CREATE TABLE LogActividades (
    IdLog INT IDENTITY(1,1) PRIMARY KEY,
    IdUsuario INT NULL,
    Accion NVARCHAR(50) NOT NULL,
    Descripcion NVARCHAR(500) NOT NULL,
    TablaAfectada NVARCHAR(50) NOT NULL,
    IdRegistroAfectado INT NULL,
    FechaHora DATETIME2 DEFAULT GETDATE(),
    DireccionIP NVARCHAR(45) NULL,
    UserAgent NVARCHAR(500) NULL
);

-- Índices para mejorar rendimiento
CREATE INDEX IX_LogActividades_IdUsuario ON LogActividades(IdUsuario);
CREATE INDEX IX_LogActividades_FechaHora ON LogActividades(FechaHora);
CREATE INDEX IX_LogActividades_TablaAfectada ON LogActividades(TablaAfectada);

PRINT '✅ Tabla LogActividades creada exitosamente';