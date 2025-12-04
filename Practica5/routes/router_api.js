// routes/router_api.js
import express from 'express';
import Producto from '../model/Producto.js';
import logger from '../config/logger.js';

const router = express.Router();

// GET /api/productos - Obtener todos los productos
router.get('/productos', async (req, res) => {
  try {
    logger.info('GET /api/productos - Obteniendo todos los productos');
    const productos = await Producto.find();
    logger.info(`GET /api/productos - ${productos.length} productos encontrados`);
    res.json(productos);
  } catch (error) {
    logger.error(`GET /api/productos - Error: ${error.message}`);
    res.status(500).json({ error: 'Error al obtener productos', message: error.message });
  }
});

// GET /api/productos/:id - Obtener un producto por ID
router.get('/productos/:id', async (req, res) => {
  const { id } = req.params;
  try {
    logger.info(`GET /api/productos/${id}`);
    
    const producto = await Producto.findById(id);
    
    if (!producto) {
      logger.warn(`GET /api/productos/${id} - Producto no encontrado`);
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    
    logger.info(`GET /api/productos/${id} - Producto: ${producto.texto_1}`);
    res.json(producto);
  } catch (error) {
    logger.error(`GET /api/productos/${id} - Error: ${error.message}`);
    if (error.name === 'CastError') {
      return res.status(400).json({ error: 'ID inválido' });
    }
    res.status(500).json({ error: 'Error al obtener producto', message: error.message });
  }
});

// POST /api/productos - Crear un nuevo producto
router.post('/productos', async (req, res) => {
  try {
    logger.info('POST /api/productos - Creando producto');
    const nuevoProducto = new Producto(req.body);
    const productoGuardado = await nuevoProducto.save();
    logger.info(`POST /api/productos - Producto creado: ${productoGuardado._id}`);
    res.status(201).json({ message: 'Producto creado', producto: productoGuardado });
  } catch (error) {
    logger.error(`POST /api/productos - Error: ${error.message}`);
    if (error.name === 'ValidationError') {
      return res.status(400).json({ error: 'Error de validación', message: error.message });
    }
    res.status(500).json({ error: 'Error al crear producto', message: error.message });
  }
});

// PUT /api/productos/:id - Actualizar precio de un producto
router.put('/productos/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const { precio_euros, precio_rebajado } = req.body;
    
    logger.info(`PUT /api/productos/${id} - Actualizando precio`);
    
    if (precio_euros === undefined && precio_rebajado === undefined) {
      return res.status(400).json({ error: 'Debe proporcionar precio_euros o precio_rebajado' });
    }
    
    // Obtener el producto actual para comparar precios
    const productoActual = await Producto.findById(id);
    
    if (!productoActual) {
      logger.warn(`PUT /api/productos/${id} - Producto no encontrado`);
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    
    const updateData = {};
    
    // Si se proporciona un nuevo precio_euros
    if (precio_euros !== undefined) {
      const precioOriginal = productoActual.precio_euros;
      
      // Si el nuevo precio es MENOR que el original -> es una rebaja
      if (precio_euros < precioOriginal) {
        updateData.precio_rebajado = precio_euros;
        // Mantener el precio_euros original (no cambiarlo)
        logger.info(`PUT /api/productos/${id} - Aplicando rebaja: ${precioOriginal}€ -> ${precio_euros}€`);
      } else {
        // Si el nuevo precio es MAYOR o IGUAL -> actualizar precio normal y quitar rebaja
        updateData.precio_euros = precio_euros;
        updateData.precio_rebajado = 0;
        updateData.texto_precio = `${precio_euros.toFixed(2)} € /ud.`;
        logger.info(`PUT /api/productos/${id} - Actualizando precio normal a ${precio_euros}€`);
      }
    }
    
    // Si se proporciona precio_rebajado explícitamente (para resetear)
    if (precio_rebajado !== undefined && precio_euros === undefined) {
      updateData.precio_rebajado = precio_rebajado;
    }
    
    const productoActualizado = await Producto.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );
    
    logger.info(`PUT /api/productos/${id} - Precio actualizado correctamente`);
    res.json({ message: 'Precio actualizado', producto: productoActualizado });
  } catch (error) {
    logger.error(`PUT /api/productos/${id} - Error: ${error.message}`);
    if (error.name === 'CastError') {
      return res.status(400).json({ error: 'ID inválido' });
    }
    res.status(500).json({ error: 'Error al actualizar producto', message: error.message });
  }
});

// DELETE /api/productos/:id - Eliminar un producto
router.delete('/productos/:id', async (req, res) => {
  const { id } = req.params;
  try {
    logger.info(`DELETE /api/productos/${id}`);
    
    const productoEliminado = await Producto.findByIdAndDelete(id);
    
    if (!productoEliminado) {
      logger.warn(`DELETE /api/productos/${id} - Producto no encontrado`);
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    
    logger.info(`DELETE /api/productos/${id} - Eliminado: ${productoEliminado.texto_1}`);
    res.json({ message: 'Producto eliminado', producto: productoEliminado });
  } catch (error) {
    logger.error(`DELETE /api/productos/${id} - Error: ${error.message}`);
    if (error.name === 'CastError') {
      return res.status(400).json({ error: 'ID inválido' });
    }
    res.status(500).json({ error: 'Error al eliminar producto', message: error.message });
  }
});

// GET /api/busqueda-anticipada/:query - Búsqueda anticipada de productos
router.get('/busqueda-anticipada/:query', async (req, res) => {
  const { query } = req.params;
  try {
    logger.info(`GET /api/busqueda-anticipada/${query}`);
    
    // Validar que la query tenga al menos 3 caracteres
    if (query.length < 3) {
      return res.json({ productos: [], count: 0, message: 'La búsqueda debe tener al menos 3 caracteres' });
    }
    
    // Buscar productos que contengan el texto en cualquier campo
    const productos = await Producto.find({
      $or: [
        { texto_1: { $regex: query, $options: 'i' } },
        { texto_2: { $regex: query, $options: 'i' } },
        { categoría: { $regex: query, $options: 'i' } },
        { subcategoria: { $regex: query, $options: 'i' } }
      ]
    }).limit(50); // Limitar a 50 resultados para mejor rendimiento
    
    logger.info(`GET /api/busqueda-anticipada/${query} - ${productos.length} productos encontrados`);
    res.json({ productos, count: productos.length });
  } catch (error) {
    logger.error(`GET /api/busqueda-anticipada/${query} - Error: ${error.message}`);
    res.status(500).json({ error: 'Error en la búsqueda', message: error.message });
  }
});

export default router;
