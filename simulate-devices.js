/**
 * Simulador de múltiples dispositivos GPS
 */

const net = require('net');

// Lista de dispositivos a simular
const devices = [
    {
        imei: '111111111111111',
        name: 'Taxi 001',
        phone: '51911111111',
        lat: -12.0464,
        lng: -77.0428
    },
    {
        imei: '222222222222222',
        name: 'Bus 002',
        phone: '51922222222',
        lat: -12.0500,
        lng: -77.0400
    },
    {
        imei: '333333333333333',
        name: 'Camión 003',
        phone: '51933333333',
        lat: -12.0400,
        lng: -77.0450
    }
];

function simulateDevice(device, delay = 0) {
    setTimeout(() => {
        const client = new net.Socket();
        
        client.connect(8800, 'localhost', () => {
            console.log(`🚗 Conectando ${device.name} (${device.imei})`);
            
            // Login
            client.write(`*HQ,${device.imei},V1#\r\n`);
            
            // Enviar datos GPS después de 1 segundo
            setTimeout(() => {
                const gpsFrame = `*HQ,${device.imei},V1,123456,A,${formatLat(device.lat)},N,${formatLng(device.lng)},W,${Math.floor(Math.random() * 50)},${Math.floor(Math.random() * 360)},150120,${getCurrentTime()},FFFBFFFB,00000000,0,0,0,0#`;
                console.log(`📍 Enviando posición: ${device.name}`);
                client.write(gpsFrame + '\r\n');
                
                // Simular movimiento
                let moveCount = 0;
                const moveInterval = setInterval(() => {
                    if (moveCount >= 5) {
                        clearInterval(moveInterval);
                        client.destroy();
                        return;
                    }
                    
                    // Mover dispositivo ligeramente
                    device.lat += (Math.random() - 0.5) * 0.001;
                    device.lng += (Math.random() - 0.5) * 0.001;
                    
                    const gpsFrame = `*HQ,${device.imei},V1,123456,A,${formatLat(device.lat)},N,${formatLng(device.lng)},W,${Math.floor(Math.random() * 50)},${Math.floor(Math.random() * 360)},150120,${getCurrentTime()},FFFBFFFB,00000000,0,0,0,0#`;
                    client.write(gpsFrame + '\r\n');
                    
                    moveCount++;
                }, 2000);
                
            }, 1000);
        });
        
        client.on('data', (data) => {
            console.log(`📥 ${device.name}: ${data.toString().trim()}`);
        });
        
        client.on('close', () => {
            console.log(`🔌 ${device.name} desconectado`);
        });
        
        client.on('error', (error) => {
            console.error(`❌ Error ${device.name}:`, error.message);
        });
        
    }, delay);
}

// Funciones auxiliares
function formatLat(lat) {
    const degrees = Math.floor(Math.abs(lat));
    const minutes = (Math.abs(lat) - degrees) * 60;
    return `${degrees.toString().padStart(2, '0')}${minutes.toFixed(4)}`;
}

function formatLng(lng) {
    const degrees = Math.floor(Math.abs(lng));
    const minutes = (Math.abs(lng) - degrees) * 60;
    return `${degrees.toString().padStart(3, '0')}${minutes.toFixed(4)}`;
}

function getCurrentTime() {
    const now = new Date();
    return now.toTimeString().slice(0, 8).replace(/:/g, '');
}

// Simular todos los dispositivos con delays escalonados
console.log('🚀 Iniciando simulación de dispositivos GPS...\n');

devices.forEach((device, index) => {
    simulateDevice(device, index * 2000); // 2 segundos entre cada dispositivo
});

console.log('✅ Simulación iniciada. Los dispositivos aparecerán en la interfaz web.');
console.log('🌐 Abre http://localhost:3000 para ver los dispositivos en el mapa.');
