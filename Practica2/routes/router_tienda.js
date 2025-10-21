// ./routes/router_tienda.js

import express from "express";
import Producto from "../model/Producto.js";
const router = express.Router();
      
// Portada en / con 3 productos aleatorios
router.get('/', async (req, res)=>{
  try {
    // 1. Primero averiguar el número de productos
    const totalProductos = await Producto.countDocuments({})
    console.log('Total productos en BD:', totalProductos)
    
    // 2. Elegir 3 índices aleatorios diferentes
    const indicesAleatorios = []
    while (indicesAleatorios.length < 3) {
      const random = Math.floor(Math.random() * totalProductos)
      if (!indicesAleatorios.includes(random)) {
        indicesAleatorios.push(random)
      }
    }
    
    // 3. Obtener los 3 productos por sus índices
    const productos = []
    for (const indice of indicesAleatorios) {
      const producto = await Producto.findOne().skip(indice).limit(1)
      productos.push(producto)
    }
    
    res.render('portada.html', { productos })
  } catch (err) {
    console.error(err)
    res.status(500).send({ error: err.message })
  }
})

// Búsqueda de productos en /buscar?q=..., dentro de la barra de navegación
router.get('/buscar', async (req, res) => {
  try {
    const query = req.query.q || ''  // Obtener el parámetro de búsqueda de la URL
    console.log('Búsqueda:', query)
    
    if (!query) {
      return res.render('busqueda.html', { productos: [], query: '' })
    }
    
    // Buscar en los campos de texto usando expresión regular (case insensitive)
    const productos = await Producto.find({
      $or: [
        { texto_1: { $regex: query, $options: 'i' } }, 
        { texto_2: { $regex: query, $options: 'i' } },
        { categoría: { $regex: query, $options: 'i' } },
        { subcategoria: { $regex: query, $options: 'i' } }
      ]
    })
    
    console.log(`Encontrados ${productos.length} productos`) // Log de depuración
    res.render('busqueda.html', { productos, query }) // Pasar la consulta para mostrarla en la plantilla
  } catch (err) {
    console.error(err)
    res.status(500).send({ error: err.message })
  }
})


export default router