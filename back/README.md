# Backend API - ProyectoI

API REST para el sistema de lavado de vehículos ProyectoI, construida con Node.js, Express y SQL Server.

## 🚀 Instalación y Configuración

### Prerrequisitos
- Node.js 16+ instalado
- SQL Server con la base de datos ProyectoI configurada
- Puerto 3000 disponible

### Instalación Rápida
```bash
# Ejecutar el script de instalación
install.bat

# O manualmente:
npm install
```

### Configuración
1. Verificar que el archivo `.env` tenga la configuración correcta:
```env
DB_SERVER=127.0.0.1
DB_PORT=1433
DB_DATABASE=ProyectoI
DB_USER=sa
DB_PASSWORD=12345678
```

2. Asegurarse de que SQL Server esté ejecutándose
3. Verificar que la base de datos ProyectoI esté creada

### Iniciar el Servidor
```bash
# Usando el script
start.bat

# O manualmente:
npm start

# Para desarrollo con auto-reload:
npm run dev
```

## 📡 Endpoints de la API

### Autenticación
- `POST /api/auth/login` - Iniciar sesión
- `POST /api/auth/logout` - Cerrar sesión
- `GET /api/auth/verify` - Verificar token

### Usuarios
- `GET /api/usuarios` - Obtener usuarios (admin)
- `GET /api/usuarios/administradores` - Obtener administradores (admin)
- `GET /api/usuarios/:id` - Obtener usuario por ID
- `POST /api/usuarios` - Crear usuario
- `PUT /api/usuarios/:id` - Actualizar usuario
- `DELETE /api/usuarios/:id` - Eliminar usuario (admin)

### Servicios
- `GET /api/servicios` - Obtener servicios
- `GET /api/servicios/:id` - Obtener servicio por ID

### Reservas
- `GET /api/reservas` - Obtener reservas
- `GET /api/reservas/fecha/:fecha` - Obtener reservas por fecha (admin)
- `GET /api/reservas/usuario/:id` - Obtener reservas por usuario
- `POST /api/reservas` - Crear reserva
- `PUT /api/reservas/:id` - Actualizar reserva

### Pagos
- `GET /api/pagos` - Obtener pagos
- `GET /api/pagos/pendientes` - Obtener pagos pendientes (admin)
- `GET /api/pagos/usuario/:id` - Obtener pagos por usuario
- `POST /api/pagos` - Crear pago
- `PUT /api/pagos/:id/aprobar` - Aprobar pago (admin)
- `PUT /api/pagos/:id/rechazar` - Rechazar pago (admin)

### Estadísticas
- `GET /api/estadisticas/dashboard` - Estadísticas del dashboard (admin)

### Catálogos
- `GET /api/roles` - Obtener roles
- `GET /api/estados-reserva` - Obtener estados de reserva
- `GET /api/estados-pago` - Obtener estados de pago
- `GET /api/metodos-pago` - Obtener métodos de pago
- `GET /api/tipos-vehiculo` - Obtener tipos de vehículo

## 🔐 Autenticación

La API usa JWT (JSON Web Tokens) para autenticación. Incluir el token en el header:
```
Authorization: Bearer <token>
```

### Credenciales por Defecto
- **Administrador SA**: `sa` / `12345678`

## 📊 Estructura de Respuestas

Todas las respuestas siguen este formato:
```json
{
  "success": true|false,
  "data": {...},
  "message": "Mensaje descriptivo",
  "error": "Mensaje de error (si aplica)"
}
```

## 🛠️ Desarrollo

### Estructura del Proyecto
```
backend/
├── config/
│   └── database.js     # Configuración de SQL Server
├── routes/
│   ├── auth.js         # Rutas de autenticación
│   ├── usuarios.js     # Rutas de usuarios
│   ├── servicios.js    # Rutas de servicios
│   ├── reservas.js     # Rutas de reservas
│   ├── pagos.js        # Rutas de pagos
│   ├── estadisticas.js # Rutas de estadísticas
│   └── catalogos.js    # Rutas de catálogos
├── .env                # Variables de entorno
├── server.js           # Servidor principal
└── package.json        # Dependencias
```

### Variables de Entorno
```env
# Base de Datos
DB_SERVER=127.0.0.1
DB_PORT=1433
DB_DATABASE=ProyectoI
DB_USER=sa
DB_PASSWORD=12345678

# Servidor
PORT=3000
NODE_ENV=development

# JWT
JWT_SECRET=proyectoi_jwt_secret_key_2024

# CORS
CORS_ORIGIN=http://localhost:4201
```

## 🔍 Health Check

Verificar que la API esté funcionando:
```
GET http://localhost:3000/api/health
```

## 🐛 Troubleshooting

### Error de Conexión a SQL Server
1. Verificar que SQL Server esté ejecutándose
2. Confirmar credenciales en `.env`
3. Verificar que el puerto 1433 esté abierto
4. Comprobar que la base de datos ProyectoI exista

### Puerto 3000 en Uso
Cambiar el puerto en `.env`:
```env
PORT=3001
```

### Errores de CORS
Verificar que `CORS_ORIGIN` en `.env` coincida con la URL del frontend.

## 📝 Logs

Los logs se muestran en la consola durante el desarrollo. En producción, considerar usar un sistema de logging más robusto.

## 🔒 Seguridad

- Rate limiting configurado (100 requests por 15 minutos)
- Helmet.js para headers de seguridad
- Validación de entrada con express-validator
- JWT para autenticación
- Parámetros SQL para prevenir inyección

## 📞 Soporte

Para problemas o preguntas sobre la API, revisar los logs del servidor y verificar la configuración de la base de datos.