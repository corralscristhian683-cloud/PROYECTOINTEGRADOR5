const axios = require('axios');

const BASE_URL = 'http://localhost:3000/api';

async function testAPI() {
    try {
        console.log('🔄 Probando API...');
        
        // Test 1: Health check
        console.log('\n1. Health Check:');
        const health = await axios.get(`${BASE_URL}/health`);
        console.log('✅', health.data);
        
        // Test 2: Login con SA
        console.log('\n2. Login SA:');
        const loginSA = await axios.post(`${BASE_URL}/auth/login`, {
            email: 'sa',
            password: '12345678'
        });
        console.log('✅ Login SA exitoso:', loginSA.data);
        const tokenSA = loginSA.data.token;
        
        // Test 3: Login con usuario normal
        console.log('\n3. Login Usuario Normal:');
        const loginUser = await axios.post(`${BASE_URL}/auth/login`, {
            email: 'carlos@email.com',
            password: 'carlos123'
        });
        console.log('✅ Login Usuario exitoso:', loginUser.data);
        const tokenUser = loginUser.data.token;
        
        // Test 4: Obtener servicios
        console.log('\n4. Obtener Servicios:');
        const servicios = await axios.get(`${BASE_URL}/servicios`, {
            headers: { Authorization: `Bearer ${tokenSA}` }
        });
        console.log('✅ Servicios:', servicios.data);
        
        // Test 5: Obtener vehículos
        console.log('\n5. Obtener Vehículos:');
        const vehiculos = await axios.get(`${BASE_URL}/vehiculos`, {
            headers: { Authorization: `Bearer ${tokenSA}` }
        });
        console.log('✅ Vehículos:', vehiculos.data);
        
        // Test 6: Crear reserva
        console.log('\n6. Crear Reserva:');
        const reserva = await axios.post(`${BASE_URL}/reservas`, {
            IdServicio: 1,
            IdVehiculo: 1,
            FechaReserva: '2026-02-01',
            HoraReserva: '10:00',
            Observaciones: 'Reserva de prueba'
        }, {
            headers: { Authorization: `Bearer ${tokenUser}` }
        });
        console.log('✅ Reserva creada:', reserva.data);
        
        // Test 7: Obtener reservas pendientes (admin)
        console.log('\n7. Obtener Reservas Pendientes (Admin):');
        const reservasPendientes = await axios.get(`${BASE_URL}/reservas/pendientes`, {
            headers: { Authorization: `Bearer ${tokenSA}` }
        });
        console.log('✅ Reservas pendientes:', reservasPendientes.data);
        
        // Test 8: Obtener pagos
        console.log('\n8. Obtener Pagos:');
        const pagos = await axios.get(`${BASE_URL}/pagos`, {
            headers: { Authorization: `Bearer ${tokenSA}` }
        });
        console.log('✅ Pagos:', pagos.data);
        
        console.log('\n🎉 Todas las pruebas de API exitosas!');
        
    } catch (error) {
        console.error('❌ Error en prueba de API:', error.response?.data || error.message);
    }
}

testAPI();