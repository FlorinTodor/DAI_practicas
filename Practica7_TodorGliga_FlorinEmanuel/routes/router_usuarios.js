// ./routes/router_usuarios.js
import express from 'express';
import jwt from 'jsonwebtoken';
import Usuario from '../model/Usuario.js';

const router = express.Router();

// Para mostrar formulario de login --> GET
router.get('/login', (req, res) => {
  res.render("login.html", { error: null });
});

// Para recoger datos del formulario de login --> POST
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    // Validar que se proporcionaron los datos
    if (!username || !password) {
      return res.render("login.html", { 
        error: "Por favor, proporciona usuario y contraseña" 
      });
    }
    
    // Buscar el usuario en la base de datos
    const user = await Usuario.findOne({ username });
    
    if (!user) {
      return res.render("login.html", { 
        error: "Usuario o contraseña incorrectos" 
      });
    }
    
    // Verificar la contraseña
    const isPasswordValid = await user.comparePassword(password);
    
    if (!isPasswordValid) {
      return res.render("login.html", { 
        error: "Usuario o contraseña incorrectos" 
      });
    }
    
    // Generar token JWT con información de admin
    const token = jwt.sign(
      { 
        usuario: user.username,
        admin: user.admin || false 
      }, 
      process.env.SECRET_KEY,
      { expiresIn: '24h' } // Token válido por 24 horas
    );
    
    // Enviar token en una cookie
    // Nota: secure solo debe ser true si usamos HTTPS real
    res.cookie("access_token", token, {
      httpOnly: true,
      secure: false,  // Cambiar a true solo cuando tengamos HTTPS real con certificado
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000 // 24 horas en milisegundos
    }).redirect('/');
    
  } catch (error) {
    console.error('Error en login:', error);
    res.render("login.html", { 
      error: "Error al iniciar sesión. Intenta de nuevo." 
    });
  }
});

// Mostrar formulario de registro --> GET
router.get('/registro', (req, res) => {
  res.render("registro.html", { error: null });
});

// Procesar registro de nuevo usuario --> POST
router.post('/registro', async (req, res) => {
  try {
    const { username, email, password, confirmPassword } = req.body;
    
    // Validaciones básicas
    if (!username || !email || !password || !confirmPassword) {
      return res.render("registro.html", { 
        error: "Todos los campos son obligatorios" 
      });
    }
    
    if (password !== confirmPassword) {
      return res.render("registro.html", { 
        error: "Las contraseñas no coinciden" 
      });
    }
    
    if (password.length < 6) {
      return res.render("registro.html", { 
        error: "La contraseña debe tener al menos 6 caracteres" 
      });
    }
    
    if (username.length < 3) {
      return res.render("registro.html", { 
        error: "El nombre de usuario debe tener al menos 3 caracteres" 
      });
    }
    
    // Verificar si el usuario ya existe
    const existingUser = await Usuario.findOne({ 
      $or: [{ username }, { email }] 
    });
    
    if (existingUser) {
      const field = existingUser.username === username ? 'usuario' : 'email';
      return res.render("registro.html", { 
        error: `Ese ${field} ya está registrado` 
      });
    }
    
    // Crear nuevo usuario
    const newUser = new Usuario({
      username,
      email,
      password // Se encriptará automáticamente por el middleware pre('save')
    });
    
    await newUser.save();
    
    // Generar token JWT y hacer login automático
    const token = jwt.sign(
      { 
        usuario: newUser.username,
        admin: newUser.admin || false 
      }, 
      process.env.SECRET_KEY,
      { expiresIn: '24h' }
    );
    
    res.cookie("access_token", token, {
      httpOnly: true,
      secure: process.env.IN === 'production',
      maxAge: 24 * 60 * 60 * 1000 // 24 horas en milisegundos
    }).redirect('/');
    
  } catch (error) {
    console.error('Error en registro:', error);
    res.render("registro.html", { 
      error: "Error al registrar usuario. Intenta de nuevo." 
    });
  }
});

// Cerrar sesión (logout)
router.get('/logout', (req, res) => {
  res.clearCookie('access_token').redirect('/');
});

export default router;
