import mongoose from 'mongoose';
import Producto from './model/Producto.js';
import connectDB from './model/db.js';

// Conectar a MongoDB usando la misma configuración que seed.js
await connectDB();

// 1. Productos de menos de 1 €
console.log("=== Productos de menos de 1 € ===");
const menoresUnEuro = await Producto.find({ precio_euros: { $lt: 1 } }); // $lt: less than
menoresUnEuro.forEach(p => console.log(p.texto_1, p.texto_precio));

// 2. Productos de menos de 1 € que no sean agua
console.log("\n=== Productos de menos de 1 € que no sean agua ===");
const menoresUnEuroSinAgua = await Producto.find({  
  precio_euros: { $lt: 1 },
  texto_1: { $not: /agua/i }
});
menoresUnEuroSinAgua.forEach(p => console.log(p.texto_1, p.texto_precio));

// 3. Aceites ordenados por precio
console.log("\n=== Aceites ordenados por precio ===");
const aceites = await Producto.find({
  $or: [
    { categoría: /aceite/i },
    { texto_1: /aceite/i }
  ]
}).sort({ precio_euros: 1 });
aceites.forEach(p => console.log(p.texto_1, p.texto_precio));

// 4. Productos en garrafa
console.log("\n=== Productos en garrafa ===");
const garrafas = await Producto.find({ texto_2: /garrafa/i });
garrafas.forEach(p => console.log(p.texto_1, p.texto_2, p.texto_precio));

// Cerrar conexión
await mongoose.connection.close();