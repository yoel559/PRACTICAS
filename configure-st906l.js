/**
 * PARTE 2: SCRIPT DE CONFIGURACIÓN RÁPIDA PARA ST906L
 * Script para configurar dispositivos ST906L vía SMS
 */

const SMSService = require('./server/ingestion/sms-service');
const readline = require('readline');

// Crear interfaz de línea de comandos
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

// Función para hacer preguntas
function askQuestion(question) {
    return new Promise((resolve) => {
        rl.question(question, resolve);
    });
}

// Función principal
async function configureST906L() {
    console.log('🔧 Configurador de Dispositivos ST906L');
    console.log('=====================================\n');
    
    // Verificar estado del servicio SMS
    const smsStatus = SMSService.getStatus();
    if (!smsStatus.configured) {
        console.log('❌ Servicio SMS no configurado');
        console.log('   Configura las variables de entorno en .env:');
        console.log('   - TWILIO_ACCOUNT_SID');
        console.log('   - TWILIO_AUTH_TOKEN');
        console.log('   - TWILIO_PHONE_NUMBER\n');
        rl.close();
        return;
    }
    
    console.log('✅ Servicio SMS configurado\n');
    
    try {
        // Obtener información del dispositivo
        const phoneNumber = await askQuestion('📱 Número de teléfono del dispositivo ST906L: ');
        const deviceName = await askQuestion('📛 Nombre del dispositivo: ');
        
        console.log('\n🔧 Configuración del dispositivo:');
        console.log('================================');
        
        // Configuración por defecto
        const config = {
            apn: 'apn123456 claro.pe',
            serverIP: '47.88.85.196', // Cambiar por tu IP
            serverPort: '8800',
            reportInterval: 5 // 5 minutos
        };
        
        console.log(`APN: ${config.apn}`);
        console.log(`Servidor: ${config.serverIP}:${config.serverPort}`);
        console.log(`Intervalo: ${config.reportInterval} minutos\n`);
        
        const confirm = await askQuestion('¿Continuar con esta configuración? (y/n): ');
        if (confirm.toLowerCase() !== 'y') {
            console.log('❌ Configuración cancelada');
            rl.close();
            return;
        }
        
        console.log('\n📤 Enviando configuración al dispositivo...');
        console.log('==========================================');
        
        // Enviar configuración
        const result = await SMSService.configureDevice(phoneNumber, config);
        
        if (result.success) {
            console.log('\n✅ Configuración enviada exitosamente!');
            console.log('=====================================');
            
            result.results.forEach((step, index) => {
                const status = step.success ? '✅' : '❌';
                console.log(`${status} ${step.step}: ${step.success ? 'Enviado' : 'Error'}`);
                if (!step.success && step.error) {
                    console.log(`   Error: ${step.error}`);
                }
            });
            
            console.log('\n📋 Próximos pasos:');
            console.log('1. Espera 2-3 minutos para que el dispositivo se reinicie');
            console.log('2. Verifica que el dispositivo aparezca en el servidor TCP');
            console.log('3. Envía un comando de prueba: 7100000');
            console.log('4. Revisa el panel web para confirmar la conexión');
            
        } else {
            console.log('\n❌ Error en la configuración:');
            console.log('============================');
            console.log(result.error);
        }
        
    } catch (error) {
        console.error('\n❌ Error:', error.message);
    } finally {
        rl.close();
    }
}

// Función para enviar comando individual
async function sendSingleCommand() {
    console.log('📤 Enviar Comando Individual');
    console.log('============================\n');
    
    try {
        const phoneNumber = await askQuestion('📱 Número de teléfono: ');
        const command = await askQuestion('⚙️  Comando (get_location, get_status, etc.): ');
        const data = await askQuestion('📝 Datos adicionales (opcional): ');
        
        console.log('\n📤 Enviando comando...');
        const result = await SMSService.sendCommandToDevice(phoneNumber, command, data);
        
        if (result.success) {
            console.log('✅ Comando enviado exitosamente');
            console.log(`📱 ID del mensaje: ${result.messageId}`);
        } else {
            console.log('❌ Error enviando comando:', result.error);
        }
        
    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        rl.close();
    }
}

// Función para probar conexión
async function testConnection() {
    console.log('🧪 Prueba de Conexión');
    console.log('=====================\n');
    
    try {
        const phoneNumber = await askQuestion('📱 Número de teléfono: ');
        
        console.log('\n📤 Enviando comando de prueba...');
        const result = await SMSService.sendTestCommand(phoneNumber);
        
        if (result.success) {
            console.log('✅ Comando de prueba enviado');
            console.log('📱 El dispositivo debería responder en unos minutos');
            console.log('🔍 Revisa el servidor TCP para ver la respuesta');
        } else {
            console.log('❌ Error enviando comando de prueba:', result.error);
        }
        
    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        rl.close();
    }
}

// Menú principal
async function showMenu() {
    console.log('\n🔧 Configurador ST906L - Menú Principal');
    console.log('======================================');
    console.log('1. Configurar dispositivo completo');
    console.log('2. Enviar comando individual');
    console.log('3. Probar conexión');
    console.log('4. Salir');
    
    const choice = await askQuestion('\nSelecciona una opción (1-4): ');
    
    switch (choice) {
        case '1':
            await configureST906L();
            break;
        case '2':
            await sendSingleCommand();
            break;
        case '3':
            await testConnection();
            break;
        case '4':
            console.log('👋 ¡Hasta luego!');
            rl.close();
            break;
        default:
            console.log('❌ Opción no válida');
            await showMenu();
    }
}

// Iniciar aplicación
console.log('🚀 Iniciando Configurador ST906L...\n');
showMenu();


