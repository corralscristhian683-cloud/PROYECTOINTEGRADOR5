const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

// Crear aplicación Express
const app = express();
const PORT = process.env.PORT || 3000;

// Configuración de Rate Limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 100, // límite de 100 requests por ventana
    message: {
        success: false,
        error: 'Demasiadas solicitudes desde esta IP, intente de nuevo más tarde.'
    },
    standardHeaders: true,
    legacyHeaders: false,
});

// Middlewares de seguridad
app.use(helmet());
app.use(limiter);

// Configuración de CORS
app.use(cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:4201',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

// Middlewares de parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging
if (process.env.NODE_ENV !== 'production') {
    app.use(morgan('dev'));
}

// Middleware para logging de requests
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
});

// Importar y usar rutas una por una para evitar errores
try {
    const authRoutes = require('./routes/auth');
    app.use('/api/auth', authRoutes);
    console.log('✅ Rutas de auth cargadas');
} catch (error) {
    console.error('❌ Error cargando rutas de auth:', error.message);
}

try {
    const usuariosRoutes = require('./routes/usuarios');
    app.use('/api/usuarios', usuariosRoutes);
    console.log('✅ Rutas de usuarios cargadas');
} catch (error) {
    console.error('❌ Error cargando rutas de usuarios:', error.message);
}

try {
    const serviciosRoutes = require('./routes/servicios');
    app.use('/api/servicios', serviciosRoutes);
    console.log('✅ Rutas de servicios cargadas');
} catch (error) {
    console.error('❌ Error cargando rutas de servicios:', error.message);
}

try {
    const reservasRoutes = require('./routes/reservas');
    app.use('/api/reservas', reservasRoutes);
    console.log('✅ Rutas de reservas cargadas');
} catch (error) {
    console.error('❌ Error cargando rutas de reservas:', error.message);
}

try {
    const pagosRoutes = require('./routes/pagos');
    app.use('/api/pagos', pagosRoutes);
    console.log('✅ Rutas de pagos cargadas');
} catch (error) {
    console.error('❌ Error cargando rutas de pagos:', error.message);
}

// Ruta de health check
app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: 'API ProyectoI funcionando correctamente',
        timestamp: new Date().toISOString(),
        version: '1.0.0'
    });
});

// Ruta raíz
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'API ProyectoI - Sistema de Lavado de Vehículos',
        version: '1.0.0',
        endpoints: {
            health: '/api/health',
            auth: '/api/auth',
            usuarios: '/api/usuarios',
            servicios: '/api/servicios',
            reservas: '/api/reservas',
            pagos: '/api/pagos'
        }
    });
});

// Middleware para rutas no encontradas
app.use('*', (req, res) => {
    res.status(404).json({
        success: false,
        error: 'Ruta no encontrada'
    });
});

// Manejo de errores
app.use((error, req, res, next) => {
    console.error('Error del servidor:', error);
    res.status(500).json({
        success: false,
        error: 'Error interno del servidor'
    });
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`🚀 Servidor iniciado en http://localhost:${PORT}`);
    console.log(`📊 Health check disponible en http://localhost:${PORT}/api/health`);
    console.log(`🌍 CORS configurado para: http://localhost:4201`);
    console.log(`📝 Logs de requests habilitados`);
});

// Manejo de cierre graceful
process.on('SIGTERM', () => {
    console.log('🛑 Cerrando servidor...');
    process.exit(0);
});

process.on('SIGINT', () => {
    console.log('🛑 Cerrando servidor...');
    process.exit(0);
});