const express = require('express');
const cors = require('cors');
require('dotenv').config();

// Crear aplicación Express
const app = express();
const PORT = process.env.PORT || 3000;

console.log('🔧 Iniciando servidor...');
console.log('📍 Puerto configurado:', PORT);

// Configuración de CORS más permisiva
app.use(cors({
    origin: [
        'http://localhost:4201',
        'http://localhost:8100',
        'http://localhost:8101',
        'http://127.0.0.1:4201',
        'http://127.0.0.1:8100',
        'http://127.0.0.1:8101',
        'http://localhost',
        'capacitor://localhost',
        'ionic://localhost',
        'http://192.168.1.13:8100',
        'http://frontend:80',
        'http://proyectoi-frontend:80',
        process.env.conexion
    ],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    optionsSuccessStatus: 200
}));

// Middlewares básicos
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Middleware de logging mejorado
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    console.log('Origin:', req.get('Origin'));
    console.log('Authorization:', req.get('Authorization') ? 'Present' : 'Not present');
    if (req.body && Object.keys(req.body).length > 0) {
        console.log('Body:', JSON.stringify(req.body, null, 2));
    }
    next();
});

// Ruta de health check (PRINCIPAL)
app.get('/api/health', (req, res) => {
    console.log('🏥 Health check solicitado');
    res.json({
        success: true,
        message: 'Backend funcionando correctamente',
        timestamp: new Date().toISOString(),
        version: '1.0.0',
        port: PORT
    });
});

// Cargar rutas de forma segura
const routes = [
    { path: '/api/auth', file: './routes/auth', name: 'auth' },
    { path: '/api/usuarios', file: './routes/usuarios', name: 'usuarios' },
    { path: '/api/servicios', file: './routes/servicios', name: 'servicios' },
    { path: '/api/reservas', file: './routes/reservas', name: 'reservas' },
    { path: '/api/pagos', file: './routes/pagos', name: 'pagos' },
    { path: '/api/vehiculos', file: './routes/vehiculos', name: 'vehiculos' },
    { path: '/api/catalogos', file: './routes/catalogos', name: 'catalogos' },
    { path: '/api/estadisticas', file: './routes/estadisticas', name: 'estadisticas' }
];

routes.forEach(route => {
    try {
        const routeModule = require(route.file);
        app.use(route.path, routeModule);
        console.log(`✅ Rutas de ${route.name} cargadas`);
    } catch (error) {
        console.error(`❌ Error cargando rutas de ${route.name}:`, error.message);
    }
});

// Ruta raíz
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'API ProyectoI - Sistema de Lavado de Vehículos',
        version: '1.0.0',
        port: PORT,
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
    console.log(`❓ Ruta no encontrada: ${req.method} ${req.originalUrl}`);
    res.status(404).json({
        success: false,
        error: 'Ruta no encontrada',
        path: req.originalUrl
    });
});

// Manejo de errores
app.use((error, req, res, next) => {
    console.error('💥 Error del servidor:', error);
    res.status(500).json({
        success: false,
        error: 'Error interno del servidor'
    });
});

// Función para iniciar servidor con reintentos
function startServer(port, retries = 3) {
    const server = app.listen(port, '0.0.0.0', (err) => {
        if (err) {
            console.error(`❌ Error iniciando servidor en puerto ${port}:`, err);
            if (retries > 0) {
                console.log(`🔄 Intentando puerto ${port + 1}...`);
                startServer(port + 1, retries - 1);
            } else {
                console.error('💀 No se pudo iniciar el servidor');
                process.exit(1);
            }
            return;
        }

        console.log('🎉 ¡SERVIDOR INICIADO EXITOSAMENTE!');
        console.log(`🚀 Servidor ejecutándose en http://localhost:${port}`);
        console.log(`📊 Health check: http://localhost:${port}/api/health`);
        console.log(`🌍 CORS configurado para: http://localhost:4201`);
        console.log(`📝 Logs de requests habilitados`);
        console.log('🔄 Para reiniciar: Ctrl+C y volver a ejecutar');
    });

    server.on('error', (err) => {
        if (err.code === 'EADDRINUSE') {
            console.error(`❌ Puerto ${port} ocupado`);
            if (retries > 0) {
                console.log(`🔄 Intentando puerto ${port + 1}...`);
                startServer(port + 1, retries - 1);
            } else {
                console.error('💀 No se encontró puerto disponible');
                process.exit(1);
            }
        } else {
            console.error('💥 Error del servidor:', err);
            process.exit(1);
        }
    });
}

// Iniciar servidor
startServer(parseInt(PORT));

// Manejo de cierre graceful
process.on('SIGTERM', () => {
    console.log('🛑 Cerrando servidor...');
    process.exit(0);
});

process.on('SIGINT', () => {
    console.log('🛑 Cerrando servidor...');
    process.exit(0);
});