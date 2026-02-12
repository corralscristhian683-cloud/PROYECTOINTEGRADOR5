const axios = require('axios');

const BASE_URL = 'http://localhost:3000/api';

async function testLogin() {
    try {
        console.log('🔄 Probando Login SA...');
        
        const response = await axios.post(`${BASE_URL}/auth/login`, {
            email: 'sa',
            password: '12345678'
        });
        
        console.log('✅ Login SA exitoso:');
        console.log('- Usuario:', response.data.data.NombreCompleto);
        console.log('- Email:', response.data.data.CorreoElectronico);
        console.log('- Token:', response.data.token ? 'Generado correctamente' : 'ERROR');
        console.log('- Mensaje:', response.data.message);
        
        return response.data.token;
        
    } catch (error) {
        console.error('❌ Error en login:', error.response?.data || error.message);
        return null;
    }
}

testLogin();