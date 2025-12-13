# 🔐 Práctica 3.1: Autentificación con JWT

## 📋 Descripción

Implementación de un sistema de autentificación completo con JWT (JSON Web Tokens) para la tienda online. Los usuarios pueden registrarse, iniciar sesión y cerrar sesión de forma segura.

## ✨ Características Implementadas

- ✅ **Registro de usuarios** con validación de datos
- ✅ **Login seguro** con JWT
- ✅ **Contraseñas encriptadas** con bcrypt
- ✅ **Tokens en cookies** httpOnly para mayor seguridad
- ✅ **Middleware de autenticación** para verificar tokens
- ✅ **Interfaz de usuario** con Bootstrap 5
- ✅ **Validación de formularios** cliente y servidor
- ✅ **Mensajes de error** integrados en los formularios

## 🛠️ Tecnologías Adicionales

### Nuevas Dependencias
- **jsonwebtoken** - Generación y verificación de tokens JWT
- **bcrypt** - Encriptación de contraseñas
- **cookie-parser** - Manejo de cookies en Express

## 📁 Archivos Nuevos y Modificados

### Nuevos Archivos

#### `model/Usuario.js`
Modelo Mongoose para usuarios con:
- Schema con username, email y password
- Middleware pre('save') para encriptar contraseñas automáticamente
- Método `comparePassword()` para validar contraseñas

#### `routes/router_usuarios.js`
Router con las siguientes rutas:
- `GET /usuarios/login` - Mostrar formulario de login
- `POST /usuarios/login` - Procesar login y generar token
- `GET /usuarios/registro` - Mostrar formulario de registro
- `POST /usuarios/registro` - Crear nuevo usuario
- `GET /usuarios/logout` - Cerrar sesión (limpiar cookie)

#### `views/login.html`
Formulario de login con:
- Campos para username y password
- Validación de campos requeridos
- Mensajes de error en rojo destacado
- Enlace al registro
- Diseño responsive con gradientes

#### `views/registro.html`
Formulario de registro con:
- Campos para username, email, password y confirmPassword
- Validación de longitud mínima
- Validación de coincidencia de contraseñas
- Mensajes de error integrados
- Enlace al login

### Archivos Modificados

#### `tienda.js`
**Cambios:**
```javascript
// Imports añadidos
import cookieParser from "cookie-parser"
import jwt from "jsonwebtoken"
import UsuariosRouter from "./routes/router_usuarios.js"

// Middleware para cookies
app.use(cookieParser())

// Middleware para body de POST
app.use(express.urlencoded({ extended: true }))
app.use(express.json())

// Middleware de autenticación
const autentificacion = (req, res, next) => {
  const token = req.cookies.access_token;
  if (token) {
    try {
      const data = jwt.verify(token, process.env.SECRET_KEY);
      req.username = data.usuario;
      app.locals.usuario = data.usuario;
    } catch (error) {
      app.locals.usuario = undefined;
    }
  } else {
    app.locals.usuario = undefined;
  }
  next();
}
app.use(autentificacion)

// Router de usuarios
app.use("/usuarios", UsuariosRouter);
```

#### `views/base.html`
**Cambios en el navbar:**
- Bloque condicional `{% if usuario %}` para mostrar dropdown con nombre de usuario
- Opción "Salir" en el dropdown
- Si no hay usuario, muestra botón "Identificarse"

#### `.env`
**Nueva variable:**
```
SECRET_KEY=mi-clave-secreta-jwt-super-segura-2025
```

## 🔒 Flujo de Autenticación

### 1. Registro
```
Usuario → Formulario /usuarios/registro → POST /usuarios/registro
  ↓
Validar datos (campos requeridos, longitud, emails únicos)
  ↓
Crear usuario en MongoDB (password se encripta automáticamente)
  ↓
Generar token JWT con jwt.sign()
  ↓
Enviar token en cookie httpOnly
  ↓
Redirect a / (portada)
```

### 2. Login
```
Usuario → Formulario /usuarios/login → POST /usuarios/login
  ↓
Buscar usuario en MongoDB
  ↓
Comparar password con comparePassword()
  ↓
Si es válido: Generar token JWT
  ↓
Enviar token en cookie httpOnly
  ↓
Redirect a / (portada)
```

### 3. Middleware de Autenticación
```
Request entrante
  ↓
Leer cookie access_token
  ↓
Verificar token con jwt.verify()
  ↓
Si es válido: Extraer username y añadir a req.username y app.locals.usuario
  ↓
Si no es válido o no existe: app.locals.usuario = undefined
  ↓
Continuar con next()
```

### 4. Logout
```
Usuario → Click en "Salir" → GET /usuarios/logout
  ↓
Limpiar cookie con res.clearCookie('access_token')
  ↓
Redirect a /
```

## 🔐 Seguridad

### Contraseñas
- **Encriptación**: bcrypt con salt de 10 rondas
- **Hash automático**: Middleware pre('save') en el modelo
- **No se almacenan en texto plano**: Imposible recuperar la contraseña original

### Tokens JWT
- **Firma digital**: Los tokens están firmados con SECRET_KEY
- **Expiración**: Tokens válidos por 24 horas
- **Verificación**: Cada request verifica la validez del token

### Cookies
- **httpOnly**: Las cookies no son accesibles desde JavaScript
- **secure**: En producción, solo se envían por HTTPS
- **maxAge**: 24 horas de duración

## 📝 Validaciones

### Formulario de Registro
- **Username**: Mínimo 3 caracteres, único en la BD
- **Email**: Formato válido, único en la BD
- **Password**: Mínimo 6 caracteres
- **Confirm Password**: Debe coincidir con password

### Formulario de Login
- **Username**: Campo requerido
- **Password**: Campo requerido
- **Verificación**: Usuario existe y password es correcta

## 🎨 Interfaz de Usuario

### Diseño
- **Bootstrap 5**: Framework CSS responsive
- **Bootstrap Icons**: Iconografía moderna
- **Gradientes**: Fondos con gradientes atractivos
- **Animaciones**: Efectos hover en botones
- **Mensajes de error**: Alerts de Bootstrap con color rojo

### Experiencia de Usuario
- Autofocus en primer campo
- Validación en tiempo real
- Mensajes claros de error
- Transiciones suaves
- Diseño mobile-first

## 📊 Estructura de Datos

### Usuario en MongoDB
```javascript
{
  username: "juan123",
  email: "juan@email.com",
  password: "$2b$10$...", // Hash bcrypt
  createdAt: ISODate("2025-10-31T...")
}
```

### Token JWT
```javascript
{
  usuario: "juan123",
  iat: 1730400000, // Issued at
  exp: 1730486400  // Expires (24h después)
}
```

### Cookie
```
access_token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
HttpOnly; Secure (en producción); Max-Age=86400
```

## 🚀 Instrucciones de Uso

### 1. Instalar Dependencias
```bash
cd Practica3
npm install jsonwebtoken bcrypt cookie-parser
```

### 2. Configurar .env
Añadir la línea:
```
SECRET_KEY=mi-clave-secreta-jwt-super-segura-2025
```

### 3. Iniciar MongoDB
```bash
docker-compose up -d
```

### 4. Iniciar Servidor
```bash
npm run dev
```

### 5. Probar la Aplicación
1. Ir a http://localhost:8000
2. Click en "Identificarse"
3. Click en "Regístrate aquí"
4. Crear una cuenta
5. Automáticamente quedarás logueado
6. Verás tu username en el navbar

## 🧪 Testing

### Casos de Prueba

#### Registro
- ✅ Crear usuario nuevo con datos válidos
- ✅ Error si username ya existe
- ✅ Error si email ya existe
- ✅ Error si contraseñas no coinciden
- ✅ Error si password < 6 caracteres
- ✅ Error si username < 3 caracteres

#### Login
- ✅ Login exitoso con credenciales correctas
- ✅ Error si usuario no existe
- ✅ Error si password es incorrecta
- ✅ Error si faltan campos

#### Autenticación
- ✅ Navbar muestra username cuando está logueado
- ✅ Navbar muestra "Identificarse" cuando no está logueado
- ✅ Token persiste al recargar la página
- ✅ Token expira después de 24 horas
- ✅ Logout limpia la cookie correctamente

## 🔍 Variables Disponibles en Plantillas

Gracias al middleware de autenticación, todas las plantillas tienen acceso a:

```javascript
{{ usuario }}        // nombre de usuario o undefined
{{ carrito }}        // array de productos en el carrito
{{ numProductos }}   // número de productos
{{ precioTotal }}    // precio total del carrito
```

## 📚 Referencias

- [Mongoose User Schema with Bcrypt](https://dev.to/dipakahirav/mastering-user-authentication-building-a-secure-user-schema-with-mongoose-and-bcrypt-39o5)
- [JWT Authentication with Cookies](https://dev.to/franciscomendes10866/how-to-use-cookies-for-persisting-users-in-express-1jlm)
- [Bootstrap Login Forms](https://mdbootstrap.com/docs/standard/extended/login/)
- [Express Middleware](https://expressjs.com/en/guide/using-middleware.html)
- [JWT Documentation](https://jwt.io/)

## ⚠️ Notas Importantes

1. **SECRET_KEY**: En producción, usar una clave mucho más compleja y no compartirla
2. **HTTPS**: En producción, configurar HTTPS para cookies seguras
3. **Expiración**: Los tokens expiran en 24h, el usuario deberá volver a loguearse
4. **MongoDB**: Asegurarse de que MongoDB esté corriendo antes de iniciar el servidor
5. **Índices únicos**: MongoDB creará índices únicos para username y email automáticamente

## 🎯 Funcionalidades Extra

### Posibles Mejoras Futuras
- [ ] Recuperación de contraseña por email
- [ ] Verificación de email
- [ ] Roles de usuario (admin, cliente)
- [ ] Perfil de usuario editable
- [ ] Historial de pedidos
- [ ] "Recordarme" con tokens de larga duración
- [ ] OAuth (login con Google, Facebook, etc.)
- [ ] Rate limiting para prevenir ataques de fuerza bruta

---

**Fecha**: 31 de octubre de 2025  
**Práctica**: 3.1 - Autentificación con JWT  
**Asignatura**: DAI - Desarrollo de Aplicaciones de Internet
