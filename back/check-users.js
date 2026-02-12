const { executeQuery } = require('./config/database');

async function checkUsers() {
    try {
        console.log('🔄 Verificando usuarios...');
        
        const result = await executeQuery('SELECT IdUsuario, NombreCompleto, CorreoElectronico, Contraseña FROM Usuarios WHERE Activo = 1');
        
        console.log('Usuarios en la base de datos:');
        result.recordset.forEach(user => {
            console.log(`- ID: ${user.IdUsuario}, Nombre: ${user.NombreCompleto}, Email: ${user.CorreoElectronico}, Contraseña: ${user.Contraseña}`);
        });
        
    } catch (error) {
        console.error('❌ Error:', error);
    }
}

checkUsers();