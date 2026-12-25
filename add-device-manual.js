/**
 * Script para agregar dispositivos manualmente
 */

const mysql = require('mysql2/promise');

async function addDevice() {
    try {
        // Configuración de base de datos
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'gps_tracking'
        });

        console.log('🔗 Conectado a la base de datos');

        // Datos del nuevo dispositivo
        const deviceData = {
            imei: '987654321098765',
            name: 'Vehículo Principal',
            phone_number: '51987654322',
            user_id: 1, // ID del usuario propietario
            last_lat: -12.0700,
            last_lng: -77.0433,
            last_speed: 0,
            last_course: 0,
            last_fix_at: new Date(),
            is_online: false
        };

        // Insertar dispositivo
        const [result] = await connection.execute(`
            INSERT INTO devices (imei, name, phone_number, user_id, last_lat, last_lng, last_speed, last_course, last_fix_at, is_online, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
        `, [
            deviceData.imei,
            deviceData.name,
            deviceData.phone_number,
            deviceData.user_id,
            deviceData.last_lat,
            deviceData.last_lng,
            deviceData.last_speed,
            deviceData.last_course,
            deviceData.last_fix_at,
            deviceData.is_online
        ]);

        console.log(`✅ Dispositivo agregado con ID: ${result.insertId}`);
        console.log(`📱 IMEI: ${deviceData.imei}`);
        console.log(`📞 Teléfono: ${deviceData.phone_number}`);
        console.log(`📍 Ubicación: ${deviceData.last_lat}, ${deviceData.last_lng}`);

        await connection.end();
        console.log('✅ Dispositivo agregado exitosamente');

    } catch (error) {
        console.error('❌ Error agregando dispositivo:', error.message);
    }
}

// Ejecutar si se llama directamente
if (require.main === module) {
    addDevice();
}

module.exports = addDevice;
