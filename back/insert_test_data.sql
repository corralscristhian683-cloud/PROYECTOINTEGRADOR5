-- Script para insertar datos de prueba en la base de datos lubricadora

-- Insertar servicios
INSERT INTO "Servicios" ("NombreServicio", "Descripcion", "Precio", "DuracionMinutos", "Activo") VALUES
('Lavado Básico', 'Lavado exterior del vehículo', 25000, 30, true),
('Lavado Completo', 'Lavado exterior e interior', 45000, 60, true),
('Encerado', 'Lavado completo más encerado', 65000, 90, true),
('Lubricación', 'Cambio de aceite y filtros', 80000, 45, true),
('Detallado Premium', 'Servicio completo de detallado', 120000, 120, true);

-- Insertar tipos de vehículos
INSERT INTO "Vehiculos" ("NombreVehiculo", "TipoVehiculo", "Descripcion", "Activo") VALUES
('Sedán', 'Automóvil', 'Vehículo sedán estándar', true),
('SUV', 'Camioneta', 'Vehículo utilitario deportivo', true),
('Pickup', 'Camioneta', 'Camioneta pickup', true),
('Hatchback', 'Automóvil', 'Automóvil compacto', true),
('Motocicleta', 'Motocicleta', 'Motocicleta estándar', true),
('Camión', 'Camión', 'Vehículo de carga', true);

-- Insertar usuario administrador
INSERT INTO "Usuarios" ("NombreCompleto", "CorreoElectronico", "Telefono", "Direccion", "Contrasena", "IdRol", "Activo") VALUES
('Administrador Sistema', 'admin@lubricadora.com', '123456789', 'Oficina Principal', '$2b$10$example_hash_for_admin123', 1, true);

-- Insertar usuarios de prueba
INSERT INTO "Usuarios" ("NombreCompleto", "CorreoElectronico", "Telefono", "Direccion", "Contrasena", "IdRol", "Activo") VALUES
('Juan Pérez', 'juan@email.com', '987654321', 'Calle 123 #45-67', '$2b$10$example_hash_for_juan123', 2, true),
('María García', 'maria@email.com', '456789123', 'Carrera 89 #12-34', '$2b$10$example_hash_for_maria123', 2, true),
('Carlos López', 'carlos@email.com', '321654987', 'Avenida 56 #78-90', '$2b$10$example_hash_for_carlos123', 2, true);

-- Insertar algunas reservas de prueba
INSERT INTO "Reservas" ("IdUsuario", "IdServicio", "IdVehiculo", "FechaReserva", "HoraReserva", "Observaciones", "Estado") VALUES
(2, 1, 1, '2025-01-29', '09:00:00', 'Primera reserva de prueba', 'pendiente'),
(3, 2, 2, '2025-01-29', '10:30:00', 'Reserva para SUV', 'pendiente'),
(4, 3, 1, '2025-01-30', '14:00:00', 'Encerado completo', 'pendiente'),
(2, 4, 3, '2025-01-31', '11:00:00', 'Cambio de aceite', 'confirmada');

-- Insertar algunos pagos de prueba
INSERT INTO "Pagos" ("IdReserva", "IdUsuario", "Monto", "MetodoPago", "Estado") VALUES
(4, 2, 80000, 'Efectivo', 'pendiente');

-- Verificar los datos insertados
SELECT 'Servicios' as tabla, COUNT(*) as cantidad FROM "Servicios"
UNION ALL
SELECT 'Vehiculos' as tabla, COUNT(*) as cantidad FROM "Vehiculos"
UNION ALL
SELECT 'Usuarios' as tabla, COUNT(*) as cantidad FROM "Usuarios"
UNION ALL
SELECT 'Reservas' as tabla, COUNT(*) as cantidad FROM "Reservas"
UNION ALL
SELECT 'Pagos' as tabla, COUNT(*) as cantidad FROM "Pagos";