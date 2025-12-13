# 👨‍💼 Guía: Cómo Hacer Usuario Administrador

## 📋 Métodos para Crear Usuarios Admin

### Método 1: Usando mongo-express (Recomendado para Testing)

1. **Acceder a mongo-express**
   - Abre tu navegador en: http://localhost:8081
   - Usuario: `admin`
   - Contraseña: `pass`

2. **Navegar a la base de datos**
   - Click en la base de datos `DAI`
   - Click en la colección `usuarios`

3. **Editar un usuario existente**
   - Encuentra el usuario que quieres hacer admin
   - Click en el botón "✏️ Edit" (lápiz)
   
4. **Añadir el campo admin**
   - Añade esta línea en el documento:
   ```json
   "admin": true
   ```
   
   **Ejemplo completo:**
   ```json
   {
     "_id": ObjectId("..."),
     "username": "juan",
     "email": "juan@email.com",
     "password": "$2b$10$...",
     "createdAt": ISODate("..."),
     "admin": true
   }
   ```

5. **Guardar cambios**
   - Click en "Save" o "Guardar"

6. **Verificar**
   - Cierra sesión en la tienda
   - Vuelve a iniciar sesión con ese usuario
   - Deberías ver el badge "ADMIN" en el navbar
   - Los botones "Cambiar precio" aparecerán en los productos

---

### Método 2: Usando MongoDB Shell

```bash
# Conectar a MongoDB
docker exec -it practica3-mongo-1 mongosh -u root -p example --authenticationDatabase admin

# Usar la base de datos DAI
use DAI

# Actualizar un usuario para ser admin
db.usuarios.updateOne(
  { username: "juan" },
  { $set: { admin: true } }
)

# Verificar el cambio
db.usuarios.findOne({ username: "juan" })

# Salir
exit
```

---

### Método 3: Crear Usuario Admin Directamente desde Node.js

Crea un script `crear_admin.js`:

```javascript
import Usuario from './model/Usuario.js';
import connectDB from './model/db.js';

await connectDB();

// Crear nuevo usuario admin
const adminUser = new Usuario({
  username: "admin",
  email: "admin@tienda.com",
  password: "admin123",
  admin: true
});

await adminUser.save();
console.log('✅ Usuario admin creado exitosamente');
process.exit(0);
```

Ejecutar:
```bash
node crear_admin.js
```

---

## 🔍 Verificar Usuarios Admin

### Ver todos los usuarios admin en mongo-express:
1. Ir a http://localhost:8081
2. Base de datos `DAI` → Colección `usuarios`
3. Buscar usuarios con campo `admin: true`

### Ver desde MongoDB Shell:
```javascript
db.usuarios.find({ admin: true })
```

---

## 🎯 Características de Usuario Admin

Cuando un usuario tiene `admin: true`:

### 1. **Visual en el Navbar**
- Badge rojo "ADMIN" junto al nombre de usuario
- Indica claramente que tiene privilegios especiales

### 2. **Botón "Cambiar precio"**
- Aparece en todas las tarjetas de productos
- Solo visible para usuarios admin
- Color amarillo (warning) para distinguirlo

### 3. **Token JWT**
El token incluye el campo admin:
```javascript
{
  usuario: "juan",
  admin: true,
  iat: 1730400000,
  exp: 1730486400
}
```

---

## 🧪 Testing Rápido

1. **Crear dos usuarios:**
   - Usuario normal: `user1` / `password123`
   - Usuario admin: `admin1` / `admin123` (modificar con mongo-express)

2. **Probar con usuario normal:**
   - Login con `user1`
   - Ir a la portada
   - ❌ No debería ver botones "Cambiar precio"
   - ❌ No debería ver badge "ADMIN"

3. **Probar con admin:**
   - Logout
   - Login con `admin1`
   - Ir a la portada
   - ✅ Debería ver botones "Cambiar precio" en todos los productos
   - ✅ Debería ver badge "ADMIN" en el navbar

---

## ⚠️ Notas Importantes

1. **El campo admin es opcional:**
   - Usuarios sin este campo = `admin: false` (por defecto)
   - Solo usuarios con `admin: true` tienen privilegios

2. **Seguridad:**
   - Los privilegios están en el token JWT
   - El token se verifica en cada request
   - No se puede falsificar sin la SECRET_KEY

3. **MongoDB NoSQL:**
   - No todos los documentos necesitan tener el campo `admin`
   - En SQL necesitaríamos una migración para añadir columnas
   - En NoSQL simplemente añadimos el campo donde lo necesitemos

4. **Re-login necesario:**
   - Si cambias `admin: true` en la BD, el usuario debe cerrar sesión y volver a entrar
   - El nuevo token incluirá el campo admin actualizado

---

## 🔧 Troubleshooting

### El botón "Cambiar precio" no aparece
1. Verificar que el usuario tiene `admin: true` en MongoDB
2. Cerrar sesión y volver a iniciar sesión (regenerar token)
3. Verificar en consola del navegador el valor de `{{ admin }}`
4. Verificar que no hay errores en la consola del servidor

### El badge "ADMIN" no se muestra
1. Verificar en `tienda.js` que `app.locals.admin` se está asignando
2. Verificar que el middleware de autenticación se ejecuta antes de las rutas
3. Comprobar que `process.env.SECRET_KEY` está configurado en `.env`

### Token inválido después de cambiar admin
- Esto es normal
- Cerrar sesión y volver a iniciar sesión
- El nuevo token incluirá el campo admin correcto

---

## 📊 Ejemplo de Flujo Completo

```
1. Crear usuario "juan" desde /usuarios/registro
   → admin: false (por defecto)

2. Login con "juan"
   → Token: { usuario: "juan", admin: false }
   → No ve botones "Cambiar precio"

3. Modificar en mongo-express: admin: true

4. Logout y Login de nuevo con "juan"
   → Token: { usuario: "juan", admin: true }
   → Ahora ve badge "ADMIN"
   → Ahora ve botones "Cambiar precio"

5. Click en "Cambiar precio"
   → (Funcionalidad pendiente de implementar)
```

---

**Creado**: 31 de octubre de 2025  
**Para**: Práctica 3.2 - Autorización
