-- =============================================
-- Script de Creación de Base de Datos: ProyectoI
-- Sistema de Gestión de Lavado de Vehículos - OPTIMIZADO
-- =============================================

-- Crear la base de datos
CREATE DATABASE ProyectoI;
GO

USE ProyectoI;
GO

-- =============================================
-- TABLA: Usuarios
-- Descripción: Información de usuarios del sistema
-- =============================================
CREATE TABLE Usuarios (
    IdUsuario INT IDENTITY(1,1) PRIMARY KEY,
    NombreCompleto NVARCHAR(100) NOT NULL,
    CorreoElectronico NVARCHAR(100) NOT NULL UNIQUE,
    Telefono NVARCHAR(20),
    Direccion NVARCHAR(200),
    Contraseña NVARCHAR(255) NOT NULL,
    EsAdministrador BIT DEFAULT 0,
    FotoPerfil NVARCHAR(MAX), -- Nueva columna
    FechaRegistro DATETIME2 DEFAULT GETDATE(),
    Activo BIT DEFAULT 1,
    CreadoPor INT, -- ID del usuario que creó este registro
    
    CONSTRAINT FK_Usuarios_CreadoPor FOREIGN KEY (CreadoPor) REFERENCES Usuarios(IdUsuario)
);
GO

-- =============================================
-- TABLA: Servicios
-- Descripción: Servicios disponibles (Lavado Básico, Premium, Lubricación, Encerado)
-- =============================================
CREATE TABLE Servicios (
    IdServicio INT IDENTITY(1,1) PRIMARY KEY,
    CodigoServicio NVARCHAR(20) NOT NULL UNIQUE, -- 'basic', 'premium', 'lubrication', 'waxing'
    NombreServicio NVARCHAR(100) NOT NULL,
    Descripcion NVARCHAR(300),
    Precio DECIMAL(10,2) NOT NULL,
    Activo BIT DEFAULT 1
);
GO

-- =============================================
-- TABLA: Vehiculos
-- Descripción: Lista de vehículos disponibles para seleccionar
-- =============================================
CREATE TABLE Vehiculos (
    IdVehiculo INT IDENTITY(1,1) PRIMARY KEY,
    CodigoVehiculo NVARCHAR(50) NOT NULL UNIQUE, -- 'toyota-corolla', 'chevrolet-onix', etc.
    NombreVehiculo NVARCHAR(100) NOT NULL, -- 'Toyota Corolla', 'Chevrolet Onix', etc.
    Marca NVARCHAR(50), -- Nueva columna
    Modelo NVARCHAR(50), -- Nueva columna
    Placa NVARCHAR(20), -- Nueva columna
    Activo BIT DEFAULT 1
);
GO

-- =============================================
-- TABLA: Reservas
-- Descripción: Reservas de servicios realizadas por los usuarios
-- =============================================
CREATE TABLE Reservas (
    IdReserva INT IDENTITY(1,1) PRIMARY KEY,
    IdUsuario INT NOT NULL,
    IdServicio INT NOT NULL,
    IdVehiculo INT NOT NULL,
    FechaReserva DATE NOT NULL,
    HoraReserva TIME NOT NULL,
    Observaciones NVARCHAR(500),
    Estado NVARCHAR(20) DEFAULT 'confirmada', -- 'confirmada', 'pendiente', 'cancelada'
    FechaCreacion DATETIME2 DEFAULT GETDATE(),
    
    CONSTRAINT FK_Reservas_Usuarios FOREIGN KEY (IdUsuario) REFERENCES Usuarios(IdUsuario),
    CONSTRAINT FK_Reservas_Servicios FOREIGN KEY (IdServicio) REFERENCES Servicios(IdServicio),
    CONSTRAINT FK_Reservas_Vehiculos FOREIGN KEY (IdVehiculo) REFERENCES Vehiculos(IdVehiculo)
);
GO

-- =============================================
-- TABLA: Pagos
-- Descripción: Pagos realizados por los usuarios
-- =============================================
CREATE TABLE Pagos (
    IdPago INT IDENTITY(1,1) PRIMARY KEY,
    IdReserva INT NOT NULL,
    IdUsuario INT NOT NULL,
    Monto DECIMAL(10,2) NOT NULL,
    MetodoPago NVARCHAR(50) DEFAULT 'Pendiente',
    Estado NVARCHAR(20) DEFAULT 'pendiente', -- 'pendiente', 'pagado', 'rechazado'
    FechaPago DATETIME2 DEFAULT GETDATE(),
    FechaAprobacion DATETIME2,
    UsuarioAprobacion INT, -- ID del admin que aprobó
    
    CONSTRAINT FK_Pagos_Reservas FOREIGN KEY (IdReserva) REFERENCES Reservas(IdReserva),
    CONSTRAINT FK_Pagos_Usuarios FOREIGN KEY (IdUsuario) REFERENCES Usuarios(IdUsuario),
    CONSTRAINT FK_Pagos_UsuarioAprobacion FOREIGN KEY (UsuarioAprobacion) REFERENCES Usuarios(IdUsuario)
);
GO

-- =============================================
-- INSERCIÓN DE DATOS INICIALES
-- =============================================

-- Insertar Servicios
INSERT INTO Servicios (CodigoServicio, NombreServicio, Descripcion, Precio) VALUES 
('basic', 'Lavado Básico', 'Limpieza exterior completa', 25000.00),
('premium', 'Lavado Premium', 'Limpieza interior y exterior', 50000.00),
('lubrication', 'Lubricación', 'Cambio de aceite y filtros', 80000.00),
('waxing', 'Encerado', 'Protección y brillo profesional', 35000.00);
GO

-- Insertar Vehículos
INSERT INTO Vehiculos (CodigoVehiculo, NombreVehiculo) VALUES 
('toyota-corolla', 'Toyota Corolla'),
('toyota-yaris', 'Toyota Yaris'),
('toyota-hilux', 'Toyota Hilux'),
('toyota-fortuner', 'Toyota Fortuner'),
('chevrolet-aveo', 'Chevrolet Aveo'),
('chevrolet-onix', 'Chevrolet Onix'),
('chevrolet-tracker', 'Chevrolet Tracker'),
('chevrolet-d-max', 'Chevrolet D-Max'),
('hyundai-i10', 'Hyundai i10'),
('hyundai-elantra', 'Hyundai Elantra'),
('hyundai-creta', 'Hyundai Creta'),
('hyundai-santa-fe', 'Hyundai Santa Fe'),
('kia-picanto', 'Kia Picanto'),
('kia-rio', 'Kia Rio'),
('kia-sportage', 'Kia Sportage'),
('kia-sorento', 'Kia Sorento'),
('nissan-versa', 'Nissan Versa'),
('nissan-qashqai', 'Nissan Qashqai'),
('nissan-navara', 'Nissan Navara'),
('ford-fiesta', 'Ford Fiesta'),
('ford-ecosport', 'Ford EcoSport'),
('ford-ranger', 'Ford Ranger'),
('honda-civic', 'Honda Civic'),
('honda-crv', 'Honda CR-V'),
('volkswagen-polo', 'Volkswagen Polo'),
('volkswagen-golf', 'Volkswagen Golf'),
('volkswagen-tiguan', 'Volkswagen Tiguan'),
('otro', 'Otro vehículo');
GO

-- Insertar Usuario Cliente de ejemplo
INSERT INTO Usuarios (NombreCompleto, CorreoElectronico, Telefono, Direccion, Contraseña, EsAdministrador) VALUES 
('Carlos Mendoza', 'carlos@email.com', '+57 300 123 4567', 'Calle 123 #45-67, Bogotá', 'carlos123', 0);
GO

-- =============================================
-- TABLA: HorariosDisponibles
-- Descripción: Horarios de atención y disponibilidad
-- =============================================
CREATE TABLE HorariosDisponibles (
    IdHorario INT IDENTITY(1,1) PRIMARY KEY,
    DiaSemana INT NOT NULL, -- 1-7
    HoraInicio TIME NOT NULL,
    HoraFin TIME NOT NULL,
    Activo BIT DEFAULT 1
);
GO

-- =============================================
-- TABLA: LogActividades
-- Descripción: Registro de acciones realizadas en el sistema
-- =============================================
CREATE TABLE LogActividades (
    IdLog INT IDENTITY(1,1) PRIMARY KEY,
    IdUsuario INT,
    Accion NVARCHAR(50),
    Descripcion NVARCHAR(500),
    TablaAfectada NVARCHAR(50),
    IdRegistroAfectado INT,
    FechaRegistro DATETIME2 DEFAULT GETDATE(),
    
    CONSTRAINT FK_LogActividades_Usuarios FOREIGN KEY (IdUsuario) REFERENCES Usuarios(IdUsuario)
);
GO

-- =============================================
-- ÍNDICES PARA OPTIMIZACIÓN
-- =============================================

-- Índices en tablas principales
CREATE INDEX IX_Usuarios_CorreoElectronico ON Usuarios(CorreoElectronico);
CREATE INDEX IX_Usuarios_EsAdministrador ON Usuarios(EsAdministrador);
CREATE INDEX IX_Reservas_IdUsuario ON Reservas(IdUsuario);
CREATE INDEX IX_Reservas_FechaReserva ON Reservas(FechaReserva);
CREATE INDEX IX_Reservas_Estado ON Reservas(Estado);
CREATE INDEX IX_Pagos_IdReserva ON Pagos(IdReserva);
CREATE INDEX IX_Pagos_IdUsuario ON Pagos(IdUsuario);
CREATE INDEX IX_Pagos_Estado ON Pagos(Estado);
CREATE INDEX IX_Servicios_CodigoServicio ON Servicios(CodigoServicio);
CREATE INDEX IX_Vehiculos_CodigoVehiculo ON Vehiculos(CodigoVehiculo);
GO

PRINT 'Base de datos ProyectoI creada exitosamente';
PRINT 'Tablas creadas: 5 (optimizadas)';
PRINT 'Servicios insertados: 4';
PRINT 'Vehículos insertados: 28';
PRINT 'Usuario de ejemplo creado';
PRINT 'Índices creados para optimización';
GO