const { executeQuery } = require('./config/database');

async function checkTables() {
    try {
        console.log('🔄 Verificando estructura de tablas...');
        
        // Verificar columnas de Servicios
        console.log('\n📋 Columnas de tabla Servicios:');
        const serviciosColumns = await executeQuery("SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Servicios'");
        serviciosColumns.recordset.forEach(col => console.log(`- ${col.COLUMN_NAME}`));
        
        // Verificar columnas de Vehiculos
        console.log('\n📋 Columnas de tabla Vehiculos:');
        const vehiculosColumns = await executeQuery("SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Vehiculos'");
        vehiculosColumns.recordset.forEach(col => console.log(`- ${col.COLUMN_NAME}`));
        
        // Verificar columnas de Reservas
        console.log('\n📋 Columnas de tabla Reservas:');
        const reservasColumns = await executeQuery("SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Reservas'");
        reservasColumns.recordset.forEach(col => console.log(`- ${col.COLUMN_NAME}`));
        
        // Verificar columnas de Pagos
        console.log('\n📋 Columnas de tabla Pagos:');
        const pagosColumns = await executeQuery("SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Pagos'");
        pagosColumns.recordset.forEach(col => console.log(`- ${col.COLUMN_NAME}`));
        
        // Mostrar datos de ejemplo
        console.log('\n📊 Datos de ejemplo de Servicios:');
        const serviciosData = await executeQuery("SELECT TOP 3 * FROM Servicios");
        console.log(serviciosData.recordset);
        
    } catch (error) {
        console.error('❌ Error:', error);
    }
}

checkTables();