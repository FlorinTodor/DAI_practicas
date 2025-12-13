import mongoose from 'mongoose';
import fs from 'node:fs';
import Producto from './model/Producto.js';
import connectDB from './model/db.js';

// Conectar a MongoDB usando la configuración con autenticación
await connectDB();

// Leer datos del JSON
const datos = JSON.parse(fs.readFileSync('datos_mercadona.json', 'utf8'));

// Limpiar la colección antes de insertar
await Producto.deleteMany({});

// Insertar todos los productos
await Producto.insertMany(datos);

console.log(`${datos.length} productos insertados en la base de datos`);

// Cerrar conexión
await mongoose.connection.close();
