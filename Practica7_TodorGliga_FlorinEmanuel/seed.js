// Script para cargar datos iniciales en la base de datos
import mongoose from 'mongoose'
import fs from 'node:fs' //para leer el archivo JSON
	
import connectDB from './model/db.js'
import Producto from './model/Producto.js'
	
await connectDB()

// IMPORTANTE: Borrar datos existentes antes de insertar para evitar duplicados
console.log('Borrando productos existentes...')
await Producto.deleteMany({})
	
const datos_productos = Lee_archivo('datos_mercadona.json')
const lista_productos = JSON.parse(datos_productos) 
	
await Guardar_en_modelo(Producto, lista_productos)
	
mongoose.connection.close()
		
// https://mongoosejs.com/docs/api/model.html#Model.insertMany()
// devuelve una 'Promise', por tanto asíncrono
	
async function Guardar_en_modelo(modelo, lista) {
	try {
		const insertados = await modelo.insertMany(lista)           // await siempre en funciones async
		console.log(`Insertados ${insertados.length} documentos`)
	} catch (error) {
		console.error(`Error guardando lista ${error.message}`)
	}
}

function Lee_archivo(archivo) { //lee un archivo y devuelve su contenido, recogido de parser_aceites.js
	try {
	  return fs.readFileSync(archivo, "utf8");
	} catch (error) {
	  console.error("Error leyendo archivo: ", error);
	}
  }