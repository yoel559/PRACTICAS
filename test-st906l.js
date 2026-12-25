/**
 * PARTE 2: SCRIPT DE PRUEBA PARA ST906L
 * Script para probar la comunicación con dispositivos ST906L
 */

const ST906LProtocol = require('./server/ingestion/st906l-protocol');
const SMSService = require('./server/ingestion/sms-service');

// Crear instancia del protocolo
const protocol = new ST906LProtocol();

console.log('🧪 Iniciando pruebas del protocolo ST906L');
console.log('==========================================\n');

// Función para probar parsing de tramas
function testFrameParsing() {
    console.log('📡 Probando parsing de tramas...\n');
    
    // Trama de login
    const loginFrame = '*HQ,123456789012345,V1#';
    console.log(`Trama de login: ${loginFrame}`);
    const parsedLogin = protocol.parseFrame(loginFrame);
    console.log('Resultado:', parsedLogin);
    console.log('');
    
    // Trama de datos GPS
    const gpsFrame = '*HQ,123456789012345,V2,20240315143000,1925.1234,09912.5678,45,180,1200,8,85,75#';
    console.log(`Trama GPS: ${gpsFrame}`);
    const parsedGPS = protocol.parseFrame(gpsFrame);
    console.log('Resultado:', parsedGPS);
    console.log('');
    
    // Trama de alarma
    const alarmFrame = '*HQ,123456789012345,V3,1#';
    console.log(`Trama de alarma: ${alarmFrame}`);
    const parsedAlarm = protocol.parseFrame(alarmFrame);
    console.log('Resultado:', parsedAlarm);
    console.log('');
    
    // Trama de estado
    const statusFrame = '*HQ,123456789012345,V4,85,75,80,1#';
    console.log(`Trama de estado: ${statusFrame}`);
    const parsedStatus = protocol.parseFrame(statusFrame);
    console.log('Resultado:', parsedStatus);
    console.log('');
}

// Función para probar generación de comandos
function testCommandGeneration() {
    console.log('📤 Probando generación de comandos...\n');
    
    const imei = '123456789012345';
    
    // Comando de solicitud de ubicación
    const locationCmd = protocol.generateCommand(imei, 'get_location');
    console.log(`Comando de ubicación: ${locationCmd}`);
    
    // Comando de estado
    const statusCmd = protocol.generateCommand(imei, 'get_status');
    console.log(`Comando de estado: ${statusCmd}`);
    
    // Comando SMS
    const smsCmd = protocol.generateSMSCommand(imei, 'get_location');
    console.log(`Comando SMS: ${smsCmd}`);
    
    console.log('');
}

// Función para probar procesamiento de comandos
function testCommandProcessing() {
    console.log('⚙️  Probando procesamiento de comandos...\n');
    
    // Simular trama de login
    const loginFrame = protocol.parseFrame('*HQ,123456789012345,V1#');
    if (loginFrame) {
        const loginResult = protocol.processCommand(loginFrame);
        console.log('Resultado de login:', loginResult);
    }
    
    // Simular trama GPS
    const gpsFrame = protocol.parseFrame('*HQ,123456789012345,V2,20240315143000,1925.1234,09912.5678,45,180,1200,8,85,75#');
    if (gpsFrame) {
        const gpsResult = protocol.processCommand(gpsFrame);
        console.log('Resultado GPS:', gpsResult);
    }
    
    console.log('');
}

// Función para probar servicio SMS
async function testSMSService() {
    console.log('📱 Probando servicio SMS...\n');
    
    const status = SMSService.getStatus();
    console.log('Estado del servicio SMS:', status);
    
    if (status.configured) {
        console.log('✅ Servicio SMS configurado correctamente');
        
        // Aquí podrías probar enviar un comando real
        // const result = await SMSService.sendTestCommand('+1234567890');
        // console.log('Resultado del comando de prueba:', result);
    } else {
        console.log('⚠️  Servicio SMS no configurado');
        console.log('   Configura las variables de entorno:');
        console.log('   - TWILIO_ACCOUNT_SID');
        console.log('   - TWILIO_AUTH_TOKEN');
        console.log('   - TWILIO_PHONE_NUMBER');
    }
    
    console.log('');
}

// Función para probar parsing de coordenadas
function testCoordinateParsing() {
    console.log('🗺️  Probando parsing de coordenadas...\n');
    
    // Coordenada de latitud (19°25.1234')
    const lat = protocol.parseCoordinate('1925.1234');
    console.log(`Latitud: 1925.1234 -> ${lat}°`);
    
    // Coordenada de longitud (99°12.5678')
    const lng = protocol.parseCoordinate('09912.5678');
    console.log(`Longitud: 09912.5678 -> ${lng}°`);
    
    console.log('');
}

// Función para probar parsing de fechas
function testDateTimeParsing() {
    console.log('📅 Probando parsing de fechas...\n');
    
    const dateTime = protocol.parseDateTime('20240315143000');
    console.log(`Fecha: 20240315143000 -> ${dateTime.toISOString()}`);
    
    console.log('');
}

// Función principal
async function runTests() {
    try {
        testFrameParsing();
        testCommandGeneration();
        testCommandProcessing();
        testCoordinateParsing();
        testDateTimeParsing();
        await testSMSService();
        
        console.log('✅ Todas las pruebas completadas');
        console.log('\n📋 Próximos pasos:');
        console.log('1. Configura las variables de entorno en .env');
        console.log('2. Inicia el servidor: node server/server-enhanced.js');
        console.log('3. Configura tu dispositivo ST906L con:');
        console.log('   - APN: apn123456 claro.pe');
        console.log('   - Servidor: tu_ip:8800');
        console.log('4. Envía comandos SMS de prueba');
        
    } catch (error) {
        console.error('❌ Error en las pruebas:', error);
    }
}

// Ejecutar pruebas
runTests();


