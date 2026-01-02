# 🚀 Práctica 4: API RESTful + Logging

## 📋 Descripción

API RESTful completa para gestionar productos con sistema de logging usando Winston.

## ✨ Endpoints Implementados

| Método | Endpoint | Descripción | Códigos |
|--------|----------|-------------|---------|
| GET | `/api/productos` | Obtener todos los productos | 200, 500 |
| GET | `/api/productos/:id` | Obtener producto por ID | 200, 400, 404, 500 |
| POST | `/api/productos` | Crear nuevo producto | 201, 400, 500 |
| PUT | `/api/productos/:id` | Actualizar precio | 200, 400, 404, 500 |
| DELETE | `/api/productos/:id` | Eliminar producto | 200, 400, 404, 500 |

## 🛠️ Instalación

```bash
# Instalar Winston (si no está instalado)
npm install winston

# Crear directorio de logs
mkdir logs

# Iniciar servidor
npm run dev
```

## 📝 Uso de la API

### Con REST Client (VSCode)

1. Instalar extensión "REST Client" de Huachao Mao
2. Abrir `test-api.http`
3. Click en "Send Request" sobre cualquier petición

### Con curl

```bash
# GET - Todos los productos
curl http://localhost:8000/api/productos

# GET - Un producto
curl http://localhost:8000/api/productos/ID_DEL_PRODUCTO

# POST - Crear producto
curl -X POST http://localhost:8000/api/productos \
  -H "Content-Type: application/json" \
  -d '{"categoría":"Aceites","subcategoria":"Oliva","url_img":"url","texto_1":"Nombre","texto_2":"Desc","texto_precio":"5.99€","precio_euros":5.99}'

# PUT - Actualizar precio
curl -X PUT http://localhost:8000/api/productos/ID \
  -H "Content-Type: application/json" \
  -d '{"precio_euros":7.99,"precio_rebajado":6.49}'

# DELETE - Eliminar producto
curl -X DELETE http://localhost:8000/api/productos/ID
```

## 📊 Respuestas de la API

### Éxito - GET Producto
```json
{
  "_id": "6719f538fdfbd218f753f044",
  "categoría": "Aceites",
  "subcategoria": "Aceite de oliva",
  "texto_1": "Aceite de Oliva Virgen Extra",
  "precio_euros": 5.99
}
```

### Éxito - POST Crear
```json
{
  "message": "Producto creado",
  "producto": { ...datos del producto... }
}
```

### Error 404
```json
{
  "error": "Producto no encontrado"
}
```

### Error 400
```json
{
  "error": "ID inválido"
}
```

## 🔍 Sistema de Logging (Winston)

### Archivos de Log

- `logs/error.log` - Solo errores
- `logs/combined.log` - Todos los logs
- Consola - En desarrollo (con colores)

### Ver logs en tiempo real

```bash
# Todos los logs
tail -f logs/combined.log

# Solo errores
tail -f logs/error.log
```

### Ejemplo de logs

```
2025-11-20 11:35:45 [info]: GET /api/productos - 266 productos encontrados
2025-11-20 11:36:12 [warn]: GET /api/productos/123 - Producto no encontrado
2025-11-20 11:36:45 [error]: POST /api/productos - Error: ValidationError
```

## 📁 Archivos Creados

```
Practica4/
├── config/
│   └── logger.js           # Configuración de Winston
├── routes/
│   └── router_api.js       # Endpoints de la API
├── logs/                   # Logs automáticos
│   ├── error.log
│   └── combined.log
└── test-api.http           # Tests con REST Client
```

## 🧪 Testing

El archivo `test-api.http` incluye:

- ✅ GET todos los productos
- ✅ GET producto por ID
- ✅ GET con ID inválido (error 400)
- ✅ GET producto inexistente (error 404)
- ✅ POST crear producto
- ✅ POST sin campos requeridos (error 400)
- ✅ PUT actualizar precio
- ✅ PUT solo precio rebajado
- ✅ PUT sin datos (error 400)
- ✅ DELETE eliminar producto
- ✅ DELETE inexistente (error 404)

## 🔐 Códigos de Estado HTTP

| Código | Significado | Cuándo |
|--------|-------------|--------|
| 200 | OK | Operación exitosa |
| 201 | Created | Producto creado |
| 400 | Bad Request | Datos inválidos |
| 404 | Not Found | No encontrado |
| 500 | Server Error | Error del servidor |

## 💡 Características

### Manejo de Errores

- ✅ Validación de MongoDB ObjectId
- ✅ Errores de validación de Mongoose
- ✅ Productos no encontrados
- ✅ Errores del servidor
- ✅ Mensajes descriptivos

### Logging

- ✅ Log en cada operación
- ✅ Niveles: info, warn, error
- ✅ Timestamps
- ✅ Colores en consola
- ✅ Archivos separados

## 📚 Referencias

- [RESTful API Design](https://restfulapi.net/)
- [Winston Logging](https://github.com/winstonjs/winston)
- [Mongoose findByIdAndUpdate](https://mongoosejs.com/docs/api/model.html#Model.findByIdAndUpdate())
- [REST Client VSCode](https://marketplace.visualstudio.com/items?itemName=humao.rest-client)

---

**Fecha**: 20 de noviembre de 2025  
**Práctica**: 4 - API RESTful + Logging  
**Asignatura**: DAI
