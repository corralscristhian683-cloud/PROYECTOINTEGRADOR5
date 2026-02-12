const sql = require('mssql');
require('dotenv').config();

// Configuración de la conexión a SQL Server
const serverValue = process.env.DB_SERVER || '127.0.0.1';
const [host, instance] = serverValue.includes('\\') ? serverValue.split('\\') : [serverValue, undefined];

const dbConfig = {
    server: host,
    port: parseInt(process.env.DB_PORT) || 1433,
    database: process.env.DB_DATABASE || 'ProyectoI',
    user: process.env.DB_USER || 'sa',
    password: process.env.DB_PASSWORD || 'ProyectoI123!',
    options: {
        encrypt: process.env.DB_ENCRYPT === 'true',
        trustServerCertificate: process.env.DB_TRUST_SERVER_CERTIFICATE === 'true',
        instanceName: instance, // Agregar soporte para instancias nombradas
        enableArithAbort: true,
        connectionTimeout: 30000,
        requestTimeout: 30000
    },
    pool: {
        max: 10,
        min: 0,
        idleTimeoutMillis: 30000
    }
};

// Pool de conexiones
let poolPromise;

const getPool = () => {
    if (!poolPromise) {
        poolPromise = new sql.ConnectionPool(dbConfig)
            .connect()
            .then(pool => {
                console.log('✅ Conectado a SQL Server');
                return pool;
            })
            .catch(err => {
                console.error('❌ Error conectando a SQL Server:', err);
                poolPromise = null;
                throw err;
            });
    }
    return poolPromise;
};

// Función para ejecutar consultas con tipos específicos
const executeQueryWithTypes = async (query, params = {}) => {
    try {
        const pool = await getPool();
        const request = pool.request();

        // Agregar parámetros con tipos específicos
        Object.keys(params).forEach(key => {
            const value = params[key];

            // Determinar el tipo de dato basado en el nombre del parámetro y valor
            if (key.includes('Id') && typeof value === 'number') {
                request.input(key, sql.Int, value);
            } else if (key.includes('Fecha') && typeof value === 'string') {
                request.input(key, sql.Date, value);
            } else if (key.includes('Hora') && typeof value === 'string') {
                request.input(key, sql.VarChar(8), value);
            } else if (typeof value === 'string') {
                request.input(key, sql.NVarChar, value);
            } else if (typeof value === 'number') {
                request.input(key, sql.Int, value);
            } else {
                request.input(key, value);
            }
        });

        const result = await request.query(query);
        return result;
    } catch (error) {
        console.error('Error ejecutando consulta con tipos:', error);
        throw error;
    }
};

// Función para ejecutar consultas
const executeQuery = async (query, params = {}) => {
    try {
        const pool = await getPool();
        const request = pool.request();

        // Agregar parámetros si existen
        Object.keys(params).forEach(key => {
            request.input(key, params[key]);
        });

        const result = await request.query(query);
        return result;
    } catch (error) {
        console.error('Error ejecutando consulta:', error);
        throw error;
    }
};

// Función para ejecutar procedimientos almacenados
const executeStoredProcedure = async (procedureName, params = {}) => {
    try {
        const pool = await getPool();
        const request = pool.request();

        // Agregar parámetros de entrada
        Object.keys(params.input || {}).forEach(key => {
            request.input(key, params.input[key]);
        });

        // Agregar parámetros de salida
        Object.keys(params.output || {}).forEach(key => {
            request.output(key, params.output[key]);
        });

        const result = await request.execute(procedureName);
        return result;
    } catch (error) {
        console.error('Error ejecutando procedimiento almacenado:', error);
        throw error;
    }
};

// Función para cerrar la conexión
const closePool = async () => {
    try {
        if (poolPromise) {
            const pool = await poolPromise;
            await pool.close();
            poolPromise = null;
            console.log('🔌 Conexión a SQL Server cerrada');
        }
    } catch (error) {
        console.error('Error cerrando conexión:', error);
    }
};

// Manejo de eventos de cierre de la aplicación
process.on('SIGINT', async () => {
    await closePool();
    process.exit(0);
});

process.on('SIGTERM', async () => {
    await closePool();
    process.exit(0);
});

module.exports = {
    sql,
    getPool,
    executeQuery,
    executeQueryWithTypes,
    executeStoredProcedure,
    closePool
};