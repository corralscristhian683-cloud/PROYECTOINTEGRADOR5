const { executeQuery, getPool } = require('./config/database');

async function testConnection() {
    try {
        console.log('🔄 Probando conexión a SQL Server...');
        console.log('📍 Servidor:', process.env.DB_SERVER);
        console.log('📍 Base de datos:', process.env.DB_DATABASE);
        console.log('📍 Usuario:', process.env.DB_USER);

        // Probar conexión básica
        const pool = await getPool();
        console.log('✅ Pool de conexión creado exitosamente');

        // Probar consulta simple
        const result = await executeQuery('SELECT 1 as test');
        console.log('✅ Consulta de prueba exitosa:', result.recordset);

        // Probar consulta a tabla de usuarios
        const usuarios = await executeQuery('SELECT TOP 5 IdUsuario, NombreCompleto, CorreoElectronico FROM Usuarios');
        console.log('✅ Consulta a tabla Usuarios exitosa:');
        console.log(usuarios.recordset);

        // Probar consulta a tabla de servicios
        const servicios = await executeQuery('SELECT TOP 5 IdServicio, NombreServicio, Precio FROM Servicios');
        console.log('✅ Consulta a tabla Servicios exitosa:');
        console.log(servicios.recordset);

        console.log('🎉 Todas las pruebas de conexión exitosas!');

    } catch (error) {
        console.error('❌ Error en prueba de conexión:', error);
    }
}

testConnection();