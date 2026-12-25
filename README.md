# Sistema de Rastreo GPS - ST906L

## Arquitectura General

```
Dispositivo GPS (ST906L) → 4G → TCP/UDP:8800 → Servidor Ingestión → API Backend → MySQL → WebSocket → Frontend
```

## Estructura del Proyecto

### 1. Servidor de Ingestión TCP/UDP
- Recibe tramas del dispositivo GPS
- Valida y parsea protocolo ST906L
- Puerto 8800 (TCP/UDP)

### 2. API Backend (Node.js/Express)
- Endpoints REST para gestión
- WebSocket para tiempo real
- Autenticación JWT
- Gestión de geocercas y alertas

### 3. Base de Datos (MySQL)
- Historial de ubicaciones
- Usuarios y dispositivos
- Geocercas y alertas
- Configuraciones

### 4. Frontend Web (React/Vue)
- Mapa en tiempo real (Leaflet)
- Panel de control
- Gestión de dispositivos
- Notificaciones

### 5. Servicio de Notificaciones
- SMS (Twilio)
- Push notifications
- Email alerts

### 6. Sistema de Autenticación
- JWT tokens
- Roles de usuario
- Seguridad API

### 7. Servicio de Tiempo Real
- WebSocket server
- Actualizaciones live
- Eventos de dispositivo

### 8. Configuración y Despliegue
- Docker containers
- Variables de entorno
- Scripts de instalación

## Instalación

```bash
# Clonar repositorio
git clone <repo-url>
cd GPS

# Instalar dependencias
npm install

# Configurar variables de entorno
cp env.example .env
# Editar .env con tus configuraciones

# Configurar base de datos
mysql -u root -p < server/database/schema.sql

# Iniciar servicios
npm run dev

# O usar Docker
docker-compose up -d
```

## Configuración del Dispositivo ST906L

### 1. Configuración de la SIM
```
APN: apn123456 claro.pe
Usuario: (vacío)
Contraseña: (vacío)
```

### 2. Configuración del Servidor
```
Servidor: tu_ip_servidor
Puerto: 8800
Protocolo: TCP
```

### 3. Comandos SMS de Configuración
```bash
# Configurar APN
7800000apn123456 claro.pe

# Configurar servidor
7900000tu_ip,8800

# Configurar intervalo (5 minutos)
73000000005

# Reiniciar dispositivo
7600000
```

### 4. Comandos de Control
```bash
# Solicitar ubicación
7100000

# Solicitar estado
7200000

# Activar SOS
7400000

# Desactivar SOS
7500000
```

## Uso

1. Configurar dispositivo GPS con IP del servidor
2. Acceder a la interfaz web
3. Registrar dispositivos
4. Configurar geocercas y alertas
5. Monitorear en tiempo real
