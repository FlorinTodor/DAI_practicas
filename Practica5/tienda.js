// tienda.js 
import express   from "express"
import session   from "express-session"
import nunjucks  from "nunjucks"
import cookieParser from "cookie-parser"
import jwt from "jsonwebtoken"
import TiendaRouter from "./routes/router_tienda.js"
import UsuariosRouter from "./routes/router_usuarios.js"
import ApiRouter from "./routes/router_api.js"
import logger from "./config/logger.js"
import connectDB from "./model/db.js"
await connectDB()
logger.info('Conexión a base de datos establecida')
console.log('Conexión a base de datos establecida')


const app = express()

// Middleware para parsear cookies
app.use(cookieParser())

// Middleware para parsear el body de las peticiones POST
app.use(express.urlencoded({ extended: true }))
app.use(express.json())

// Configurar sesiones
app.use(session({
	secret: 'my-secret',      // a secret string used to sign the session ID cookie
	resave: false,            // don't save session if unmodified
	saveUninitialized: false  // don't create session until something stored
}))

const IN = process.env.IN || 'development'

nunjucks.configure('views', {         // directorio 'views' para las plantillas html
	autoescape: true,
	noCache:    IN === 'development',   // true para desarrollo, sin cache
	watch:      IN === 'development',   // reinicio con Ctrl-S
	express: app
})
app.set('view engine', 'html')

app.use('/static', express.static('public'))     // directorio public para archivos css, js, imágenes, etc.

// Middleware de autentificación
const autentificacion = (req, res, next) => {
	const token = req.cookies.access_token;
	if (token) {
		try {
			const data = jwt.verify(token, process.env.SECRET_KEY);
			req.username = data.usuario;                  // username en el request
			req.admin = data.admin || false;              // admin en el request
			app.locals.usuario = data.usuario;            // y accesible en las plantillas {{ usuario }}
			app.locals.admin = data.admin || false;       // admin accesible en las plantillas {{ admin }}
		} catch (error) {
			// Token inválido o expirado
			app.locals.usuario = undefined;
			app.locals.admin = false;
		}
	} else {
		app.locals.usuario = undefined;
		app.locals.admin = false;
	}
	next();
}
app.use(autentificacion)

// Middleware para pasar datos de sesión a todas las vistas
app.use((req, res, next) => {
	res.locals.carrito = req.session.carrito || []
	res.locals.numProductos = req.session.carrito ? req.session.carrito.length : 0
	res.locals.precioTotal = req.session.precioTotal || 0
	next()
})

// test para el servidor
app.get("/hola", (req, res) => {
  res.send('Hola desde el servidor');
});

// test para las plantillas
app.get("/test", (req, res) => {
  res.render('test.html');
});

// Router de la API (debe ir antes para que no interfiera con las rutas HTML)
app.use("/api", ApiRouter);

// Router de usuarios (debe ir antes del router de tienda)
app.use("/usuarios", UsuariosRouter);

// Ruta para la búsqueda anticipada (Práctica 5.2)
app.get("/busqueda-anticipada", (req, res) => {
  res.sendFile('busqueda-anticipada.html', { root: './public' });
});

// El router de la tienda tiene que ser el ultimo.
app.use("/", TiendaRouter);
const PORT = process.env.PORT || 8000;
app.listen(PORT, () => {
  logger.info(`Servidor ejecutándose en http://localhost:${PORT}`);
  console.log(`Servidor ejecutandose en  http://localhost:${PORT}`);
})

