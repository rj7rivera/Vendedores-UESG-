// Servicio de Productos - Control de Stock e Inventario

// ⚠️ ADVERTENCIA: Este servicio USA localStorage
// TODO: Refactorizar para usar Supabase completamente
// Este archivo requiere migración completa a la tabla 'productos' de Supabase

/**
 * Estructura de un Producto:
 * {
 *   id: string,
 *   codigoBarras: string,           // Código de barras físico en la etiqueta
 *   codigoQR: string,                // Código QR en la etiqueta
 *   nombre: string,
 *   descripcion: string,
 *   stockTotal: number,
 *   stockAsignado: number,
 *   stockDisponible: number,
 *   fechaCreacion: Date,
 *   estado: 'ACTIVO' | 'INACTIVO' | 'AGOTADO',
 *   asignaciones: [
 *     {
 *       vendedorId: string,
 *       vendedorNombre: string,
 *       cantidad: number,
 *       vendido: number,
 *       restante: number,
 *       fechaAsignacion: Date
 *     }
 *   ]
 * }
 */

const STORAGE_KEY = 'uesg_productos';
const MOVIMIENTOS_KEY = 'uesg_movimientos_stock';

/**
 * Obtener todos los productos
 */
export const obtenerProductos = () => {
  try {
    const productos = localStorage.getItem(STORAGE_KEY);
    return productos ? JSON.parse(productos) : [];
  } catch (error) {
    console.error('Error al obtener productos:', error);
    return [];
  }
};

/**
 * Obtener un producto por ID
 */
export const obtenerProductoPorId = (id) => {
  const productos = obtenerProductos();
  return productos.find(p => p.id === id) || null;
};

/**
 * Guardar producto
 */
export const guardarProducto = (producto) => {
  try {
    const productos = obtenerProductos();
    const index = productos.findIndex(p => p.id === producto.id);

    if (index !== -1) {
      // Actualizar
      productos[index] = { ...producto, fechaModificacion: new Date().toISOString() };
    } else {
      // Crear nuevo
      const nuevoProducto = {
        ...producto,
        id: `PROD-${Date.now()}`,
        fechaCreacion: new Date().toISOString(),
        stockAsignado: 0,
        stockDisponible: producto.stockTotal,
        asignaciones: [],
        estado: 'ACTIVO'
      };
      productos.push(nuevoProducto);
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(productos));
    return { success: true, message: 'Producto guardado correctamente' };
  } catch (error) {
    console.error('Error al guardar producto:', error);
    return { success: false, error: 'Error al guardar el producto' };
  }
};

/**
 * Asignar stock a vendedores
 * @param {string} productoId - ID del producto
 * @param {Array} asignaciones - [{vendedorId, vendedorNombre, cantidad}]
 * @param {string} tipo - 'AUTO' | 'MANUAL'
 */
export const asignarStock = (productoId, asignaciones, tipo = 'MANUAL') => {
  try {
    const productos = obtenerProductos();
    const producto = productos.find(p => p.id === productoId);

    if (!producto) {
      return { success: false, error: 'Producto no encontrado' };
    }

    // Calcular total a asignar
    const totalAsignar = asignaciones.reduce((sum, a) => sum + a.cantidad, 0);

    // Verificar stock disponible
    if (totalAsignar > producto.stockDisponible) {
      return { 
        success: false, 
        error: `Stock insuficiente. Disponible: ${producto.stockDisponible}, Solicitado: ${totalAsignar}` 
      };
    }

    // Crear o actualizar asignaciones
    asignaciones.forEach(nuevaAsignacion => {
      const existente = producto.asignaciones.find(a => a.vendedorId === nuevaAsignacion.vendedorId);
      
      if (existente) {
        // Actualizar asignación existente
        existente.cantidad += nuevaAsignacion.cantidad;
        existente.restante += nuevaAsignacion.cantidad;
      } else {
        // Nueva asignación
        producto.asignaciones.push({
          ...nuevaAsignacion,
          vendido: 0,
          restante: nuevaAsignacion.cantidad,
          fechaAsignacion: new Date().toISOString()
        });
      }
    });

    // Actualizar stock del producto
    producto.stockAsignado += totalAsignar;
    producto.stockDisponible -= totalAsignar;

    // Actualizar estado
    if (producto.stockDisponible === 0) {
      producto.estado = 'AGOTADO';
    }

    // Registrar movimiento
    registrarMovimiento({
      tipo: 'ASIGNACION',
      productoId: producto.id,
      productoNombre: producto.nombre,
      cantidad: totalAsignar,
      asignaciones: asignaciones,
      tipoAsignacion: tipo,
      fecha: new Date().toISOString()
    });

    // Guardar cambios
    const index = productos.findIndex(p => p.id === productoId);
    productos[index] = producto;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(productos));

    return { 
      success: true, 
      message: `Stock asignado correctamente (${totalAsignar} unidades)`,
      producto 
    };
  } catch (error) {
    console.error('Error al asignar stock:', error);
    return { success: false, error: 'Error al asignar stock' };
  }
};

/**
 * Registrar venta de producto (desde una venta)
 */
export const registrarVentaProducto = (productoId, vendedorId, cantidad) => {
  try {
    const productos = obtenerProductos();
    const producto = productos.find(p => p.id === productoId);

    if (!producto) {
      return { success: false, error: 'Producto no encontrado' };
    }

    const asignacion = producto.asignaciones.find(a => a.vendedorId === vendedorId);

    if (!asignacion) {
      return { success: false, error: 'El vendedor no tiene stock asignado de este producto' };
    }

    if (asignacion.restante < cantidad) {
      return { 
        success: false, 
        error: `Stock insuficiente. Restante: ${asignacion.restante}` 
      };
    }

    // Actualizar asignación
    asignacion.vendido += cantidad;
    asignacion.restante -= cantidad;

    // Registrar movimiento
    registrarMovimiento({
      tipo: 'VENTA',
      productoId: producto.id,
      productoNombre: producto.nombre,
      vendedorId: vendedorId,
      vendedorNombre: asignacion.vendedorNombre,
      cantidad: cantidad,
      fecha: new Date().toISOString()
    });

    // Guardar cambios
    const index = productos.findIndex(p => p.id === productoId);
    productos[index] = producto;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(productos));

    return { success: true, message: 'Venta registrada correctamente' };
  } catch (error) {
    console.error('Error al registrar venta:', error);
    return { success: false, error: 'Error al registrar venta' };
  }
};

/**
 * Registrar devolución de stock
 */
export const registrarDevolucion = (productoId, vendedorId, cantidad, motivo = '') => {
  try {
    const productos = obtenerProductos();
    const producto = productos.find(p => p.id === productoId);

    if (!producto) {
      return { success: false, error: 'Producto no encontrado' };
    }

    const asignacion = producto.asignaciones.find(a => a.vendedorId === vendedorId);

    if (!asignacion) {
      return { success: false, error: 'Asignación no encontrada' };
    }

    if (cantidad > asignacion.restante) {
      return { 
        success: false, 
        error: `No puede devolver más de lo asignado. Restante: ${asignacion.restante}` 
      };
    }

    // Actualizar asignación
    asignacion.restante -= cantidad;
    asignacion.cantidad -= cantidad;

    // Devolver al stock disponible
    producto.stockDisponible += cantidad;
    producto.stockAsignado -= cantidad;

    // Cambiar estado si aplica
    if (producto.estado === 'AGOTADO' && producto.stockDisponible > 0) {
      producto.estado = 'ACTIVO';
    }

    // Registrar movimiento
    registrarMovimiento({
      tipo: 'DEVOLUCION',
      productoId: producto.id,
      productoNombre: producto.nombre,
      vendedorId: vendedorId,
      vendedorNombre: asignacion.vendedorNombre,
      cantidad: cantidad,
      motivo: motivo,
      fecha: new Date().toISOString()
    });

    // Guardar cambios
    const index = productos.findIndex(p => p.id === productoId);
    productos[index] = producto;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(productos));

    return { 
      success: true, 
      message: `Devolución registrada (${cantidad} unidades)`,
      producto 
    };
  } catch (error) {
    console.error('Error al registrar devolución:', error);
    return { success: false, error: 'Error al registrar devolución' };
  }
};

/**
 * Obtener productos por vendedor
 */
export const obtenerProductosPorVendedor = (vendedorId) => {
  const productos = obtenerProductos();
  
  return productos
    .filter(p => p.asignaciones.some(a => a.vendedorId === vendedorId))
    .map(p => ({
      ...p,
      miAsignacion: p.asignaciones.find(a => a.vendedorId === vendedorId)
    }));
};

/**
 * Obtener estadísticas de productos
 */
export const obtenerEstadisticasProductos = () => {
  const productos = obtenerProductos();
  
  return {
    totalProductos: productos.length,
    productosActivos: productos.filter(p => p.estado === 'ACTIVO').length,
    productosAgotados: productos.filter(p => p.estado === 'AGOTADO').length,
    stockTotal: productos.reduce((sum, p) => sum + p.stockTotal, 0),
    stockAsignado: productos.reduce((sum, p) => sum + p.stockAsignado, 0),
    stockDisponible: productos.reduce((sum, p) => sum + p.stockDisponible, 0),
    totalVendido: productos.reduce((sum, p) => 
      sum + p.asignaciones.reduce((s, a) => s + a.vendido, 0), 0
    )
  };
};

/**
 * Registrar movimiento de stock (auditoría)
 */
const registrarMovimiento = (movimiento) => {
  try {
    const movimientos = JSON.parse(localStorage.getItem(MOVIMIENTOS_KEY) || '[]');
    movimientos.unshift({
      id: `MOV-${Date.now()}`,
      ...movimiento
    });
    
    // Mantener solo los últimos 1000 movimientos
    if (movimientos.length > 1000) {
      movimientos.length = 1000;
    }
    
    localStorage.setItem(MOVIMIENTOS_KEY, JSON.stringify(movimientos));
  } catch (error) {
    console.error('Error al registrar movimiento:', error);
  }
};

/**
 * Obtener historial de movimientos
 */
export const obtenerMovimientos = (filtros = {}) => {
  try {
    let movimientos = JSON.parse(localStorage.getItem(MOVIMIENTOS_KEY) || '[]');
    
    if (filtros.productoId) {
      movimientos = movimientos.filter(m => m.productoId === filtros.productoId);
    }
    
    if (filtros.vendedorId) {
      movimientos = movimientos.filter(m => m.vendedorId === filtros.vendedorId);
    }
    
    if (filtros.tipo) {
      movimientos = movimientos.filter(m => m.tipo === filtros.tipo);
    }
    
    return movimientos;
  } catch (error) {
    console.error('Error al obtener movimientos:', error);
    return [];
  }
};

/**
 * Buscar producto por código de barras o QR
 * @param {string} codigo - Código escaneado
 * @returns {Object|null} Producto encontrado o null
 */
export const buscarProductoPorCodigo = (codigo) => {
  try {
    const productos = obtenerProductos();
    
    // Buscar por: ID, código de barras o QR
    const producto = productos.find(p => 
      p.id === codigo || 
      p.codigoBarras === codigo ||
      p.codigoQR === codigo
    );
    
    return producto || null;
  } catch (error) {
    console.error('Error al buscar producto por código:', error);
    return null;
  }
};

/**
 * Buscar productos por nombre o descripción
 * @param {string} termino - Término de búsqueda
 * @returns {Array} Lista de productos que coinciden
 */
export const buscarProductosPorNombre = (termino) => {
  try {
    const productos = obtenerProductos();
    const terminoLower = termino.toLowerCase().trim();
    
    if (!terminoLower) return [];
    
    return productos
      .filter(p => 
        p.nombre.toLowerCase().includes(terminoLower) ||
        (p.descripcion && p.descripcion.toLowerCase().includes(terminoLower)) ||
        p.id.toLowerCase().includes(terminoLower)
      )
      .slice(0, 15); // Máximo 15 resultados
  } catch (error) {
    console.error('Error al buscar productos:', error);
    return [];
  }
};

/**
 * Eliminar producto
 */
export const eliminarProducto = (productoId) => {
  try {
    const productos = obtenerProductos();
    const producto = productos.find(p => p.id === productoId);

    if (!producto) {
      return { success: false, error: 'Producto no encontrado' };
    }

    // Verificar que no tenga stock asignado
    if (producto.stockAsignado > 0) {
      return { 
        success: false, 
        error: 'No se puede eliminar un producto con stock asignado' 
      };
    }

    // Eliminar
    const nuevosProductos = productos.filter(p => p.id !== productoId);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nuevosProductos));

    return { success: true, message: 'Producto eliminado correctamente' };
  } catch (error) {
    console.error('Error al eliminar producto:', error);
    return { success: false, error: 'Error al eliminar producto' };
  }
};

export default {
  obtenerProductos,
  obtenerProductoPorId,
  guardarProducto,
  asignarStock,
  registrarVentaProducto,
  registrarDevolucion,
  obtenerProductosPorVendedor,
  obtenerEstadisticasProductos,
  obtenerMovimientos,
  buscarProductoPorCodigo,
  buscarProductosPorNombre,
  eliminarProducto
};
