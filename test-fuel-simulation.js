/**
 * Simulador de datos GPS con cálculo de combustible realista
 */

const net = require('net');

// Simular un taxi con movimiento realista
function simulateRealisticTaxi() {
    const client = new net.Socket();
    const imei = '999888777666555';
    const deviceName = 'Taxi Realista';
    
    // Coordenadas de Lima - ruta realista
    const route = [
        { lat: -12.0464, lng: -77.0428, name: 'Centro de Lima' },
        { lat: -12.0500, lng: -77.0400, name: 'Miraflores' },
        { lat: -12.0600, lng: -77.0300, name: 'San Isidro' },
        { lat: -12.0700, lng: -77.0200, name: 'La Molina' },
        { lat: -12.0800, lng: -77.0100, name: 'Surco' },
        { lat: -12.0900, lng: -77.0000, name: 'Chorrillos' }
    ];
    
    let currentRouteIndex = 0;
    let speed = 0;
    let course = 0;
    
    client.connect(8800, 'localhost', () => {
        console.log(`🚕 Conectando ${deviceName} (${imei})`);
        
        // Login
        client.write(`*HQ,${imei},V1#\r\n`);
        
        // Simular viaje
        const simulateTrip = () => {
            if (currentRouteIndex >= route.length) {
                console.log('🏁 Viaje completado');
                client.destroy();
                return;
            }
            
            const currentPoint = route[currentRouteIndex];
            const nextPoint = route[currentRouteIndex + 1] || route[0]; // Volver al inicio
            
            // Calcular velocidad y rumbo hacia el siguiente punto
            const distance = calculateDistance(currentPoint.lat, currentPoint.lng, nextPoint.lat, nextPoint.lng);
            const timeToNext = Math.random() * 300 + 60; // 1-6 minutos
            speed = Math.min(distance / (timeToNext / 60), 60); // Máximo 60 km/h en ciudad
            course = calculateBearing(currentPoint.lat, currentPoint.lng, nextPoint.lat, nextPoint.lng);
            
            // Generar posición con variación realista
            const lat = currentPoint.lat + (Math.random() - 0.5) * 0.001;
            const lng = currentPoint.lng + (Math.random() - 0.5) * 0.001;
            
            // Crear trama GPS
            const gpsFrame = createGPSFrame(imei, lat, lng, speed, course);
            console.log(`📍 ${deviceName}: ${currentPoint.name} - Velocidad: ${speed.toFixed(1)} km/h`);
            client.write(gpsFrame + '\r\n');
            
            currentRouteIndex++;
            
            // Continuar viaje después de un tiempo
            setTimeout(simulateTrip, timeToNext * 1000);
        };
        
        // Iniciar viaje después de login
        setTimeout(simulateTrip, 2000);
    });
    
    client.on('data', (data) => {
        console.log(`📥 ${deviceName}: ${data.toString().trim()}`);
    });
    
    client.on('close', () => {
        console.log(`🔌 ${deviceName} desconectado`);
    });
    
    client.on('error', (error) => {
        console.error(`❌ Error ${deviceName}:`, error.message);
    });
}

// Funciones auxiliares
function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = toRadians(lat2 - lat1);
    const dLon = toRadians(lon2 - lon1);
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) *
            Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
}

function toRadians(degrees) {
    return degrees * (Math.PI/180);
}

function calculateBearing(lat1, lon1, lat2, lon2) {
    const dLon = toRadians(lon2 - lon1);
    const lat1Rad = toRadians(lat1);
    const lat2Rad = toRadians(lat2);
    
    const y = Math.sin(dLon) * Math.cos(lat2Rad);
    const x = Math.cos(lat1Rad) * Math.sin(lat2Rad) - 
              Math.sin(lat1Rad) * Math.cos(lat2Rad) * Math.cos(dLon);
    
    let bearing = Math.atan2(y, x);
    bearing = toDegrees(bearing);
    bearing = (bearing + 360) % 360;
    
    return bearing;
}

function toDegrees(radians) {
    return radians * (180/Math.PI);
}

function formatLatitude(lat) {
    const degrees = Math.floor(Math.abs(lat));
    const minutes = (Math.abs(lat) - degrees) * 60;
    return `${degrees.toString().padStart(2, '0')}${minutes.toFixed(4)}`;
}

function formatLongitude(lng) {
    const degrees = Math.floor(Math.abs(lng));
    const minutes = (Math.abs(lng) - degrees) * 60;
    return `${degrees.toString().padStart(3, '0')}${minutes.toFixed(4)}`;
}

function createGPSFrame(imei, lat, lng, speed, course) {
    const now = new Date();
    const date = now.toISOString().slice(0,10).replace(/-/g,'');
    const time = now.toTimeString().slice(0,8).replace(/:/g,'');
    
    const latFormatted = formatLatitude(lat);
    const lngFormatted = formatLongitude(lng);
    const latDir = lat >= 0 ? 'N' : 'S';
    const lngDir = lng >= 0 ? 'E' : 'W';
    
    return `*HQ,${imei},V1,123456,A,${latFormatted},${latDir},${lngFormatted},${lngDir},${speed.toFixed(1)},${course.toFixed(1)},${date},${time},FFFBFFFB,00000000,0,0,0,0#`;
}

// Ejecutar simulación
console.log('🚀 Iniciando simulación realista de taxi con cálculo de combustible...');
simulateRealisticTaxi();
