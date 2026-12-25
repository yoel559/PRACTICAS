/**
 * Script para agregar dispositivos via API REST
 */

const http = require('http');

function addDeviceViaAPI() {
    const deviceData = {
        imei: '555666777888999',
        name: 'Camión de Reparto',
        phone_number: '51987654323',
        latitude: -12.0800,
        longitude: -77.0500,
        speed: 0,
        course: 0
    };

    const postData = JSON.stringify(deviceData);
    
    const options = {
        hostname: 'localhost',
        port: 3000,
        path: '/api/devices',
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(postData)
        }
    };

    const req = http.request(options, (res) => {
        console.log(`📡 Status: ${res.statusCode}`);
        
        let data = '';
        res.on('data', (chunk) => {
            data += chunk;
        });
        
        res.on('end', () => {
            try {
                const response = JSON.parse(data);
                console.log('✅ Respuesta del servidor:', response);
            } catch (error) {
                console.log('📄 Respuesta:', data);
            }
        });
    });

    req.on('error', (error) => {
        console.error('❌ Error:', error.message);
    });

    req.write(postData);
    req.end();
}

// Ejecutar
addDeviceViaAPI();
