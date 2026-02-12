const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Ruta de la base de datos SQLite
const dbPath = path.join(__dirname, '..', 'lubricadora.db');

// Crear conexión a SQLite
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('❌ Error conectando a SQLite:', err.message);
    } else {
        console.log('✅ Conectado a SQLite');
        initializeDatabase();
    }
});

// Función para inicializar las tablas
const initializeDatabase = () => {
    // Crear tabla de usuarios
    db.run(`
        CREATE TABLE IF NOT EXISTS usuarios (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nombre_completo TEXT NOT NULL,
            correo_electronico TEXT UNIQUE NOT NULL,
            telefono TEXT,
            direccion TEXT,
            contrasena TEXT NOT NULL,
            rol INTEGER DEFAULT 2,
            activo BOOLEAN DEFAULT 1,
            fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    // Crear tabla de servicios
    db.run(`
        CREATE TABLE IF NOT EXISTS servicios (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nombre_servicio TEXT NOT NULL,
            descripcion TEXT,
            precio DECIMAL(10,2) NOT NULL,
            duracion_minutos INTEGER,
            activo BOOLEAN DEFAULT 1
        )
    `);

    // Crear tabla de vehículos
    db.run(`
        CREATE TABLE IF NOT EXISTS vehiculos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nombre_vehiculo TEXT NOT NULL,
            tipo_vehiculo TEXT,
            descripcion TEXT,
            activo BOOLEAN DEFAULT 1
        )
    `);

    // Crear tabla de reservas
    db.run(`
        CREATE TABLE IF NOT EXISTS reservas (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            id_usuario INTEGER NOT NULL,
            id_servicio INTEGER NOT NULL,
            id_vehiculo INTEGER NOT NULL,
            fecha_reserva DATE NOT NULL,
            hora_reserva TIME NOT NULL,
            observaciones TEXT,
            estado TEXT DEFAULT 'pendiente',
            fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (id_usuario) REFERENCES usuarios(id),
            FOREIGN KEY (id_servicio) REFERENCES servicios(id),
            FOREIGN KEY (id_vehiculo) REFERENCES vehiculos(id)
        )
    `);

    // Crear tabla de pagos
    db.run(`
        CREATE TABLE IF NOT EXISTS pagos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            id_reserva INTEGER NOT NULL,
            id_usuario INTEGER NOT NULL,
            monto DECIMAL(10,2) NOT NULL,
            metodo_pago TEXT DEFAULT 'Pendiente de Pago',
            estado TEXT DEFAULT 'pendiente',
            fecha_pago DATETIME,
            fecha_aprobacion DATETIME,
            usuario_aprobacion INTEGER,
            FOREIGN KEY (id_reserva) REFERENCES reservas(id),
            FOREIGN KEY (id_usuario) REFERENCES usuarios(id)
        )
    `);

    // Insertar datos de prueba
    insertTestData();
};

// Función para insertar datos de prueba
const insertTestData = () => {
    // Verificar si ya hay datos
    db.get("SELECT COUNT(*) as count FROM usuarios", (err, row) => {
        if (err) {
            console.error('Error verificando usuarios:', err);
            return;
        }

        if (row.count === 0) {
            console.log('📝 Insertando datos de prueba...');

            // Insertar usuarios
            const bcrypt = require('bcryptjs');
            const adminPassword = bcrypt.hashSync('admin123', 10);
            const userPassword = bcrypt.hashSync('juan123', 10);

            db.run(`
                INSERT INTO usuarios (nombre_completo, correo_electronico, telefono, direccion, contrasena, rol)
                VALUES 
                ('Administrador Sistema', 'admin@lubricadora.com', '123456789', 'Oficina Principal', ?, 1),
                ('Juan Pérez', 'juan@email.com', '987654321', 'Calle 123 #45-67', ?, 2),
                ('María García', 'maria@email.com', '456789123', 'Carrera 89 #12-34', ?, 2)
            `, [adminPassword, userPassword, userPassword]);

            // Insertar servicios
            db.run(`
                INSERT INTO servicios (nombre_servicio, descripcion, precio, duracion_minutos)
                VALUES 
                ('Lavado Básico', 'Lavado exterior del vehículo', 25000, 30),
                ('Lavado Completo', 'Lavado exterior e interior', 45000, 60),
                ('Encerado', 'Lavado completo más encerado', 65000, 90),
                ('Lubricación', 'Cambio de aceite y filtros', 80000, 45),
                ('Detallado Premium', 'Servicio completo de detallado', 120000, 120)
            `);

            // Insertar vehículos
            db.run(`
                INSERT INTO vehiculos (nombre_vehiculo, tipo_vehiculo, descripcion)
                VALUES 
                ('Sedán', 'Automóvil', 'Vehículo sedán estándar'),
                ('SUV', 'Camioneta', 'Vehículo utilitario deportivo'),
                ('Pickup', 'Camioneta', 'Camioneta pickup'),
                ('Hatchback', 'Automóvil', 'Automóvil compacto'),
                ('Motocicleta', 'Motocicleta', 'Motocicleta estándar'),
                ('Camión', 'Camión', 'Vehículo de carga')
            `);

            console.log('✅ Datos de prueba insertados');
        }
    });
};

// Función para ejecutar consultas
const executeQuery = (query, params = []) => {
    return new Promise((resolve, reject) => {
        if (query.trim().toUpperCase().startsWith('SELECT')) {
            db.all(query, params, (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    resolve({ rows });
                }
            });
        } else {
            db.run(query, params, function(err) {
                if (err) {
                    reject(err);
                } else {
                    resolve({ 
                        rows: [], 
                        lastID: this.lastID, 
                        changes: this.changes 
                    });
                }
            });
        }
    });
};

// Función para cerrar la base de datos
const closeDatabase = () => {
    return new Promise((resolve) => {
        db.close((err) => {
            if (err) {
                console.error('Error cerrando SQLite:', err.message);
            } else {
                console.log('🔌 Conexión SQLite cerrada');
            }
            resolve();
        });
    });
};

// Manejo de eventos de cierre
process.on('SIGINT', async () => {
    await closeDatabase();
    process.exit(0);
});

process.on('SIGTERM', async () => {
    await closeDatabase();
    process.exit(0);
});

module.exports = {
    db,
    executeQuery,
    closeDatabase
};