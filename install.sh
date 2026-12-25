#!/bin/bash

# PARTE 8: SCRIPT DE INSTALACIÓN
# Script para instalar y configurar el sistema de rastreo GPS

echo "🚀 Instalando Sistema de Rastreo GPS ST906L"
echo "=========================================="

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Función para imprimir mensajes
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Verificar si es root
if [[ $EUID -eq 0 ]]; then
   print_error "No ejecutes este script como root"
   exit 1
fi

# Verificar sistema operativo
if [[ "$OSTYPE" == "linux-gnu"* ]]; then
    OS="linux"
elif [[ "$OSTYPE" == "darwin"* ]]; then
    OS="macos"
elif [[ "$OSTYPE" == "msys" ]] || [[ "$OSTYPE" == "cygwin" ]]; then
    OS="windows"
else
    print_error "Sistema operativo no soportado: $OSTYPE"
    exit 1
fi

print_status "Sistema operativo detectado: $OS"

# Verificar dependencias
check_dependencies() {
    print_status "Verificando dependencias..."
    
    # Node.js
    if ! command -v node &> /dev/null; then
        print_error "Node.js no está instalado"
        print_status "Instalando Node.js..."
        if [[ "$OS" == "linux" ]]; then
            curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
            sudo apt-get install -y nodejs
        elif [[ "$OS" == "macos" ]]; then
            if command -v brew &> /dev/null; then
                brew install node
            else
                print_error "Homebrew no está instalado. Instala Node.js manualmente desde https://nodejs.org"
                exit 1
            fi
        fi
    else
        print_success "Node.js ya está instalado: $(node --version)"
    fi
    
    # npm
    if ! command -v npm &> /dev/null; then
        print_error "npm no está instalado"
        exit 1
    else
        print_success "npm ya está instalado: $(npm --version)"
    fi
    
    # Docker (opcional)
    if command -v docker &> /dev/null; then
        print_success "Docker ya está instalado: $(docker --version)"
    else
        print_warning "Docker no está instalado. Es recomendable para el despliegue"
    fi
    
    # MySQL (opcional si se usa Docker)
    if command -v mysql &> /dev/null; then
        print_success "MySQL ya está instalado: $(mysql --version)"
    else
        print_warning "MySQL no está instalado. Se usará Docker para la base de datos"
    fi
}

# Instalar dependencias del proyecto
install_dependencies() {
    print_status "Instalando dependencias del proyecto..."
    
    # Backend
    print_status "Instalando dependencias del backend..."
    npm install
    
    # Frontend
    print_status "Instalando dependencias del frontend..."
    cd frontend
    npm install
    cd ..
    
    print_success "Dependencias instaladas correctamente"
}

# Configurar variables de entorno
setup_environment() {
    print_status "Configurando variables de entorno..."
    
    if [ ! -f .env ]; then
        print_status "Creando archivo .env desde .env.example..."
        cp env.example .env
        
        # Generar JWT secret aleatorio
        JWT_SECRET=$(openssl rand -base64 32)
        sed -i.bak "s/your_jwt_secret_here/$JWT_SECRET/" .env
        rm .env.bak
        
        print_success "Archivo .env creado con configuración por defecto"
        print_warning "Revisa y modifica el archivo .env con tus configuraciones"
    else
        print_success "Archivo .env ya existe"
    fi
}

# Configurar base de datos
setup_database() {
    print_status "Configurando base de datos..."
    
    if command -v mysql &> /dev/null; then
        print_status "Creando base de datos MySQL..."
        
        # Leer configuración de .env
        source .env
        
        mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS $DB_NAME;"
        mysql -u root -p -e "CREATE USER IF NOT EXISTS '$DB_USER'@'localhost' IDENTIFIED BY '$DB_PASSWORD';"
        mysql -u root -p -e "GRANT ALL PRIVILEGES ON $DB_NAME.* TO '$DB_USER'@'localhost';"
        mysql -u root -p -e "FLUSH PRIVILEGES;"
        
        # Importar esquema
        mysql -u $DB_USER -p$DB_PASSWORD $DB_NAME < server/database/schema.sql
        
        print_success "Base de datos configurada correctamente"
    else
        print_warning "MySQL no está disponible. Usa Docker para la base de datos"
        print_status "Ejecuta: docker-compose up -d mysql"
    fi
}

# Crear directorios necesarios
create_directories() {
    print_status "Creando directorios necesarios..."
    
    mkdir -p logs
    mkdir -p uploads
    mkdir -p frontend/build
    
    print_success "Directorios creados"
}

# Configurar permisos
setup_permissions() {
    print_status "Configurando permisos..."
    
    chmod +x install.sh
    chmod +x start.sh
    chmod +x stop.sh
    
    print_success "Permisos configurados"
}

# Crear scripts de inicio
create_startup_scripts() {
    print_status "Creando scripts de inicio..."
    
    # Script de inicio
    cat > start.sh << 'EOF'
#!/bin/bash
echo "🚀 Iniciando Sistema de Rastreo GPS..."

# Verificar si Docker está disponible
if command -v docker &> /dev/null && command -v docker-compose &> /dev/null; then
    echo "🐳 Iniciando con Docker Compose..."
    docker-compose up -d
else
    echo "📦 Iniciando sin Docker..."
    
    # Iniciar servidor de ingestión
    echo "📡 Iniciando servidor de ingestión..."
    node server/ingestion/tcp-server.js &
    
    # Iniciar API backend
    echo "🔌 Iniciando API backend..."
    node server/server.js &
    
    # Iniciar frontend
    echo "🌐 Iniciando frontend..."
    cd frontend && npm start &
    
    echo "✅ Sistema iniciado"
    echo "📡 Servidor de ingestión: http://localhost:8800"
    echo "🔌 API Backend: http://localhost:3000"
    echo "🌐 Frontend: http://localhost:3001"
fi
EOF

    # Script de parada
    cat > stop.sh << 'EOF'
#!/bin/bash
echo "🛑 Deteniendo Sistema de Rastreo GPS..."

if command -v docker &> /dev/null && command -v docker-compose &> /dev/null; then
    echo "🐳 Deteniendo Docker Compose..."
    docker-compose down
else
    echo "📦 Deteniendo procesos..."
    pkill -f "tcp-server.js"
    pkill -f "server.js"
    pkill -f "npm start"
fi

echo "✅ Sistema detenido"
EOF

    chmod +x start.sh stop.sh
    print_success "Scripts de inicio creados"
}

# Función principal
main() {
    echo ""
    print_status "Iniciando instalación del Sistema de Rastreo GPS ST906L"
    echo ""
    
    check_dependencies
    echo ""
    
    install_dependencies
    echo ""
    
    setup_environment
    echo ""
    
    create_directories
    echo ""
    
    setup_permissions
    echo ""
    
    create_startup_scripts
    echo ""
    
    print_success "🎉 Instalación completada exitosamente!"
    echo ""
    print_status "Próximos pasos:"
    echo "1. Revisa y modifica el archivo .env con tus configuraciones"
    echo "2. Configura la base de datos MySQL o usa Docker"
    echo "3. Ejecuta: ./start.sh para iniciar el sistema"
    echo "4. Accede a http://localhost:3001 para usar la interfaz web"
    echo ""
    print_status "Para más información, consulta el README.md"
}

# Ejecutar función principal
main


