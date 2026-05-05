// Servicio de Movimientos - Sistema UESG
// Trazabilidad completa del ciclo de pedidos: ASIGNACION / REPOSICION / VENTA / DEVOLUCION

// ⚠️ ADVERTENCIA: Este servicio USA localStorage
// TODO: Refactorizar para usar tabla 'movimientos_inventario' de Supabase

const STORAGE_KEY = 'uesg_movimientos';

// ==================== TIPOS DE MOVIMIENTO ====================
export const TIPOS_MOVIMIENTO = {
  ASIGNACION: 'ASIGNACION',      // Pedido inicial (cupo 40)
  REPOSICION: 'REPOSICION',      // Reposición día 5-20
  VENTA: 'VENTA',                // Venta realizada (descuento stock)
  DEVOLUCION: 'DEVOLUCION'       // Devolución al cerrar ciclo
};

// ==================== UTILIDADES ====================

/**
 * Genera ID único para movimiento
 */
const generarIdMovimiento = () => {
  return `MOV-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
};

/**
 * Obtiene todos los movimientos del storage
 */
const obtenerTodosMovimientos = () => {
  try {
    const movimientosJSON = localStorage.getItem(STORAGE_KEY);
    return movimientosJSON ? JSON.parse(movimientosJSON) : [];
  } catch (error) {
    console.error('Error al obtener movimientos:', error);
    return [];
  }
};

/**
 * Guarda todos los movimientos en el storage
 */
const guardarTodosMovimientos = (movimientos) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(movimientos));
    return true;
  } catch (error) {
    console.error('Error al guardar movimientos:', error);
    return false;
  }
};

// ==================== REGISTRAR MOVIMIENTOS ====================

/**
 * Registra un nuevo movimiento
 * @param {Object} params - { idPedido, idVendedor, nombreVendedor, idProducto, nombreProducto, tipoMovimiento, cantidad, ciclo }
 * @returns {Object} { success: boolean, movimiento?: Object, error?: string }
 */
export const registrarMovimiento = (params) => {
  const {
    idPedido,
    idVendedor,
    nombreVendedor,
    idProducto,
    nombreProducto,
    tipoMovimiento,
    cantidad,
    ciclo,
    metadatos = {}  // Información adicional (ej: idVenta, observaciones)
  } = params;

  // Validaciones
  if (!idPedido || !idVendedor || !idProducto || !tipoMovimiento || !cantidad || !ciclo) {
    return {
      success: false,
      error: 'Faltan parámetros obligatorios para registrar el movimiento'
    };
  }

  if (!Object.values(TIPOS_MOVIMIENTO).includes(tipoMovimiento)) {
    return {
      success: false,
      error: `Tipo de movimiento inválido: ${tipoMovimiento}`
    };
  }

  if (cantidad <= 0) {
    return {
      success: false,
      error: 'La cantidad debe ser mayor a 0'
    };
  }

  const nuevoMovimiento = {
    idMovimiento: generarIdMovimiento(),
    idPedido,
    idVendedor,
    nombreVendedor: nombreVendedor || '',
    idProducto,
    nombreProducto: nombreProducto || '',
    tipoMovimiento,
    cantidad,
    ciclo,
    fecha: new Date().toISOString(),
    metadatos
  };

  const movimientos = obtenerTodosMovimientos();
  movimientos.push(nuevoMovimiento);

  if (guardarTodosMovimientos(movimientos)) {
    console.log('✅ Movimiento registrado:', {
      tipo: tipoMovimiento,
      producto: nombreProducto,
      cantidad,
      vendedor: nombreVendedor
    });

    return {
      success: true,
      movimiento: nuevoMovimiento
    };
  }

  return {
    success: false,
    error: 'Error al guardar el movimiento'
  };
};

// ==================== CONSULTAR MOVIMIENTOS ====================

/**
 * Obtiene todos los movimientos de un pedido
 * @param {string} idPedido 
 * @returns {Array} Lista de movimientos ordenados por fecha
 */
export const obtenerMovimientosPedido = (idPedido) => {
  const movimientos = obtenerTodosMovimientos();
  return movimientos
    .filter(m => m.idPedido === idPedido)
    .sort((a, b) => new Date(a.fecha) - new Date(b.fecha));
};

/**
 * Obtiene todos los movimientos de un vendedor
 * @param {string} idVendedor 
 * @param {string} ciclo - Opcional: filtrar por ciclo
 * @returns {Array} Lista de movimientos
 */
export const obtenerMovimientosVendedor = (idVendedor, ciclo = null) => {
  const movimientos = obtenerTodosMovimientos();
  
  let resultado = movimientos.filter(m => m.idVendedor === idVendedor);
  
  if (ciclo) {
    resultado = resultado.filter(m => m.ciclo === ciclo);
  }
  
  return resultado.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
};

/**
 * Obtiene movimientos filtrados por tipo
 * @param {string} idPedido 
 * @param {string} tipoMovimiento - TIPOS_MOVIMIENTO
 * @returns {Array} Lista de movimientos del tipo especificado
 */
export const obtenerMovimientosPorTipo = (idPedido, tipoMovimiento) => {
  const movimientos = obtenerMovimientosPedido(idPedido);
  return movimientos.filter(m => m.tipoMovimiento === tipoMovimiento);
};

/**
 * Obtiene el historial completo de un producto en un pedido
 * @param {string} idPedido 
 * @param {string} idProducto 
 * @returns {Array} Lista de movimientos del producto
 */
export const obtenerHistorialProducto = (idPedido, idProducto) => {
  const movimientos = obtenerMovimientosPedido(idPedido);
  return movimientos.filter(m => m.idProducto === idProducto);
};

// ==================== ESTADÍSTICAS Y RESÚMENES ====================

/**
 * Calcula el balance de stock de un producto en un pedido
 * @param {string} idPedido 
 * @param {string} idProducto 
 * @returns {Object} { asignado, vendido, devuelto, disponible }
 */
export const calcularBalanceProducto = (idPedido, idProducto) => {
  const movimientos = obtenerHistorialProducto(idPedido, idProducto);
  
  const asignado = movimientos
    .filter(m => m.tipoMovimiento === TIPOS_MOVIMIENTO.ASIGNACION || m.tipoMovimiento === TIPOS_MOVIMIENTO.REPOSICION)
    .reduce((sum, m) => sum + m.cantidad, 0);
  
  const vendido = movimientos
    .filter(m => m.tipoMovimiento === TIPOS_MOVIMIENTO.VENTA)
    .reduce((sum, m) => sum + m.cantidad, 0);
  
  const devuelto = movimientos
    .filter(m => m.tipoMovimiento === TIPOS_MOVIMIENTO.DEVOLUCION)
    .reduce((sum, m) => sum + m.cantidad, 0);
  
  const disponible = asignado - vendido - devuelto;
  
  return {
    asignado,
    vendido,
    devuelto,
    disponible
  };
};

/**
 * Obtiene resumen completo de movimientos de un pedido
 * @param {string} idPedido 
 * @returns {Object} Resumen con totales por tipo
 */
export const obtenerResumenPedido = (idPedido) => {
  const movimientos = obtenerMovimientosPedido(idPedido);
  
  const totalAsignaciones = movimientos
    .filter(m => m.tipoMovimiento === TIPOS_MOVIMIENTO.ASIGNACION)
    .reduce((sum, m) => sum + m.cantidad, 0);
  
  const totalReposiciones = movimientos
    .filter(m => m.tipoMovimiento === TIPOS_MOVIMIENTO.REPOSICION)
    .reduce((sum, m) => sum + m.cantidad, 0);
  
  const totalVentas = movimientos
    .filter(m => m.tipoMovimiento === TIPOS_MOVIMIENTO.VENTA)
    .reduce((sum, m) => sum + m.cantidad, 0);
  
  const totalDevoluciones = movimientos
    .filter(m => m.tipoMovimiento === TIPOS_MOVIMIENTO.DEVOLUCION)
    .reduce((sum, m) => sum + m.cantidad, 0);
  
  return {
    totalAsignaciones,
    totalReposiciones,
    totalVentas,
    totalDevoluciones,
    totalAsignado: totalAsignaciones + totalReposiciones,
    sobrante: (totalAsignaciones + totalReposiciones) - totalVentas - totalDevoluciones,
    movimientosPorTipo: {
      [TIPOS_MOVIMIENTO.ASIGNACION]: movimientos.filter(m => m.tipoMovimiento === TIPOS_MOVIMIENTO.ASIGNACION).length,
      [TIPOS_MOVIMIENTO.REPOSICION]: movimientos.filter(m => m.tipoMovimiento === TIPOS_MOVIMIENTO.REPOSICION).length,
      [TIPOS_MOVIMIENTO.VENTA]: movimientos.filter(m => m.tipoMovimiento === TIPOS_MOVIMIENTO.VENTA).length,
      [TIPOS_MOVIMIENTO.DEVOLUCION]: movimientos.filter(m => m.tipoMovimiento === TIPOS_MOVIMIENTO.DEVOLUCION).length
    }
  };
};

/**
 * Genera reporte de devoluciones pendientes
 * @param {string} idPedido 
 * @returns {Array} Lista de productos con sobrantes a devolver
 */
export const generarReporteDevolucionesPendientes = (idPedido) => {
  const movimientos = obtenerMovimientosPedido(idPedido);
  
  // Agrupar por producto
  const productosMap = {};
  
  movimientos.forEach(m => {
    if (!productosMap[m.idProducto]) {
      productosMap[m.idProducto] = {
        idProducto: m.idProducto,
        nombreProducto: m.nombreProducto,
        asignado: 0,
        vendido: 0,
        devuelto: 0
      };
    }
    
    const producto = productosMap[m.idProducto];
    
    if (m.tipoMovimiento === TIPOS_MOVIMIENTO.ASIGNACION || m.tipoMovimiento === TIPOS_MOVIMIENTO.REPOSICION) {
      producto.asignado += m.cantidad;
    } else if (m.tipoMovimiento === TIPOS_MOVIMIENTO.VENTA) {
      producto.vendido += m.cantidad;
    } else if (m.tipoMovimiento === TIPOS_MOVIMIENTO.DEVOLUCION) {
      producto.devuelto += m.cantidad;
    }
  });
  
  // Calcular sobrantes
  return Object.values(productosMap)
    .map(p => ({
      ...p,
      sobrante: p.asignado - p.vendido - p.devuelto
    }))
    .filter(p => p.sobrante > 0);  // Solo productos con sobrante
};

// ==================== EXPORTAR ====================

export default {
  TIPOS_MOVIMIENTO,
  registrarMovimiento,
  obtenerMovimientosPedido,
  obtenerMovimientosVendedor,
  obtenerMovimientosPorTipo,
  obtenerHistorialProducto,
  calcularBalanceProducto,
  obtenerResumenPedido,
  generarReporteDevolucionesPendientes
};
