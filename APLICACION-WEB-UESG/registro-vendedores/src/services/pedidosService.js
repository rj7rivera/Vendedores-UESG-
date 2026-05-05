/**
 * Descuenta cantidad de un producto en pedido_detalle
 * Usa función RPC atómica para evitar condiciones de carrera
 * @param {string} pedidoDetalleId - ID del detalle de pedido
 * @param {number} cantidadVendida - Cantidad a descontar
 * @returns {Promise<{success: boolean, error?: string, data?: Object}>}
 */
export const descontarStockPedidoDetalle = async (pedidoDetalleId, cantidadVendida) => {
  console.log('📦 [descontarStockPedidoDetalle] Iniciando descuento:', {
    pedidoDetalleId,
    cantidadVendida
  });

  // Validaciones previas
  if (!pedidoDetalleId) {
    return { success: false, error: 'ID de pedido_detalle no válido' };
  }

  const cantidadADescontar = Number(cantidadVendida);
  if (Number.isNaN(cantidadADescontar) || cantidadADescontar <= 0) {
    return { success: false, error: `Cantidad a descontar inválida: ${cantidadVendida}` };
  }

  try {
    // Intentar usar función RPC atómica (preferido)
    const { data, error } = await supabase.rpc('descontar_stock_pedido_detalle', {
      p_pedido_detalle_id: pedidoDetalleId,
      p_cantidad_vendida: cantidadADescontar
    });

    if (error) {
      // Si la función RPC no existe, usar método manual
      if (error.code === '42883' || error.message?.includes('function') || error.message?.includes('does not exist')) {
        console.warn('⚠️ [descontarStockPedidoDetalle] Función RPC no disponible, usando método manual');
        return await descontarStockManual(pedidoDetalleId, cantidadADescontar);
      }
      
      console.error('❌ [descontarStockPedidoDetalle] Error RPC:', error);
      return { success: false, error: error.message || String(error) };
    }

    // La función RPC retorna JSON
    if (data && typeof data === 'object') {
      if (data.success) {
        console.log('✅ [descontarStockPedidoDetalle] Stock descontado:', data);
        return { success: true, data };
      } else {
        console.error('❌ [descontarStockPedidoDetalle] Error en RPC:', data.error);
        return { success: false, error: data.error };
      }
    }

    return { success: false, error: 'Respuesta inesperada de la función RPC' };
  } catch (error) {
    console.error('❌ [descontarStockPedidoDetalle] Error inesperado:', error);
    return { success: false, error: error.message || String(error) };
  }
};

/**
 * Método manual de descuento (fallback si RPC no está disponible)
 * @private
 */
const descontarStockManual = async (pedidoDetalleId, cantidadVendida) => {
  console.log('🔧 [descontarStockManual] Usando método manual');
  
  // Traer el detalle actual
  const { data, error } = await supabase
    .from('pedido_detalle')
    .select('cantidad, cantidad_vendida')
    .eq('id', pedidoDetalleId)
    .maybeSingle();

  if (error || !data) {
    return { success: false, error: 'No se encontró el detalle de pedido' };
  }

  const cantidadActual = Number(data.cantidad);
  const cantidadVendidaActual = Number(data.cantidad_vendida) || 0;

  if (Number.isNaN(cantidadActual)) {
    return { success: false, error: `Cantidad actual inválida: ${data.cantidad}` };
  }

  if (cantidadActual <= 0) {
    return { 
      success: false, 
      error: `No hay stock disponible (actual: ${cantidadActual})` 
    };
  }

  if (cantidadVendida > cantidadActual) {
    return { 
      success: false, 
      error: `Stock insuficiente. Disponible: ${cantidadActual}, solicitado: ${cantidadVendida}` 
    };
  }

  const nuevaCantidadVendida = cantidadVendidaActual + cantidadVendida;

  // Actualizar solo cantidad_vendida (cantidad_restante es GENERATED)
  const { error: updateError } = await supabase
    .from('pedido_detalle')
    .update({ 
      cantidad_vendida: nuevaCantidadVendida
    })
    .eq('id', pedidoDetalleId);

  if (updateError) {
    console.error('❌ [descontarStockManual] Error al actualizar:', updateError);
    return { success: false, error: updateError.message || String(updateError) };
  }

  console.log('✅ [descontarStockManual] Stock actualizado correctamente');
  return { 
    success: true, 
    data: { 
      stock_anterior: cantidadActual - cantidadVendidaActual,
      stock_nuevo: cantidadActual - nuevaCantidadVendida 
    } 
  };
};
/**
 * Obtiene el ciclo_id (UUID) real a partir del año-mes (ej: "2026-01")
 * @param {string} cicloNombre - Ejemplo: "2026-01"
 * @returns {Promise<string|null>} ciclo_id UUID o null si no existe
 */
export const obtenerCicloIdPorNombre = async (cicloNombre) => {
  // Buscar por código (no por nombre)
  const { data, error } = await supabase
    .from('ciclos_pedido')
    .select('id')
    .eq('codigo', cicloNombre);
  if (!error && data && data.length > 0) return data[0].id;
  // Si no existe, retorna null pero nunca lanza error
  return null;
};
/**
 * Confirma un pedido cambiando su estado a 'CONFIRMADO'
 * @param {string} pedidoId
 * @returns {Promise<{success: boolean, error?: string}>}
 */
export const confirmarPedido = async (pedidoId) => {
  const { error } = await supabase
    .from('pedidos')
    .update({ estado: 'CONFIRMADO' })
    .eq('id', pedidoId);
  if (error) {
    return { success: false, error: error.message };
  }
  return { success: true };
};
/**
 * Obtiene todos los pedidos desde Supabase
 * @returns {Promise<Array>} Lista de pedidos
 */
export const obtenerTodosPedidosSupabase = async () => {
  const { data, error } = await supabase.from('pedidos').select('*');
  if (error) {
    console.error('Error al obtener pedidos de Supabase:', error);
    return [];
  }
  return data || [];
};
// Servicio de Pedidos - Sistema UESG
// Gestiona pedidos de vendedores con ventana temporal (día 5-20)


import * as productosService from './productosService';
import * as movimientosService from './movimientosService';
import { supabase } from '../lib/supabaseClient';


// Helpers para Supabase
export const insertarDetallePedidoSupabase = async (detalle) => {
  console.log('[DEBUG pedidosService.insertarDetallePedidoSupabase] insert into pedido_detalle:', detalle);
  const { error } = await supabase.from('pedido_detalle').insert([detalle]);
  if (error) throw error;
  return true;
};

export const insertarPedidoSupabase = async (pedido) => {
  const { error } = await supabase.from('pedidos').insert([pedido]);
  if (error) throw error;
  return true;
};

const STORAGE_KEY = 'uesg_pedidos';
const VENTANA_INICIO = 5;  // día 5 del mes
const VENTANA_FIN = 31;    // día 31 del mes

// Estados de pedido
export const ESTADOS_PEDIDO = {
  ABIERTO: 'ABIERTO',
  PENDIENTE_DEVOLUCION: 'PENDIENTE_DEVOLUCION',
  CERRADO: 'CERRADO'
};

// ==================== UTILIDADES ====================

/**
 * Verifica si la fecha actual está dentro de la ventana de pedidos
 * @returns {Object} { enVentana: boolean, mensaje: string, diaActual: number }
 */
export const verificarVentanaPedidos = () => {
  const hoy = new Date();
  const diaActual = hoy.getDate();
  
  const enVentana = diaActual >= VENTANA_INICIO && diaActual <= VENTANA_FIN;
  
  let mensaje = '';
  if (diaActual < VENTANA_INICIO) {
    mensaje = `Ventana cerrada. Los pedidos se pueden crear a partir del día ${VENTANA_INICIO}`;
  } else if (diaActual > VENTANA_FIN) {
    mensaje = `Ventana cerrada. Los pedidos se cerraron el día ${VENTANA_FIN}`;
  } else {
    mensaje = `Ventana activa hasta el día ${VENTANA_FIN}`;
  }
  
  return { enVentana, mensaje, diaActual };
};

/**
 * Genera el identificador del ciclo actual (formato: YYYY-MM)
 */
export const obtenerCicloActual = () => {
  const hoy = new Date();
  const anio = hoy.getFullYear();
  const mes = String(hoy.getMonth() + 1).padStart(2, '0');
  return `${anio}-${mes}`;
};

/**
 * Genera ID único para pedido
 */
export const generarIdPedido = () => {
  return `PED-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
};

// ==================== CRUD PEDIDOS ====================


// Las funciones obtenerTodosPedidos y guardarTodosPedidos han sido eliminadas.
// Ahora toda la lógica de pedidos debe migrarse a Supabase.

/**
 * Obtiene el pedido activo de un vendedor en el ciclo actual
 * @param {string} idVendedor 
 * @param {string} cicloId - Opcional: si no se provee, busca el ciclo activo actual
 * @returns {Object|null} Pedido activo o null
 */
export const obtenerPedidoActivo = async (vendedorId) => {
  console.log('🔍 [obtenerPedidoActivo] Buscando pedido para:', vendedorId);
  
  try {
    // ✅ CONSULTA DIRECTA: Buscar pedido CONFIRMADO o BORRADOR del vendedor
    const { data: pedidos, error } = await supabase
      .from('pedidos')
      .select('*')
      .eq('vendedor_id', vendedorId)
      .in('estado', ['CONFIRMADO', 'BORRADOR'])
      .order('created_at', { ascending: false })
      .limit(1);

    if (error) {
      console.error('❌ [obtenerPedidoActivo] Error Supabase:', error);
      return null;
    }

    if (!pedidos || pedidos.length === 0) {
      console.log('❌ [obtenerPedidoActivo] Sin pedido activo para vendedor:', vendedorId);
      return null;
    }

    const pedidoActivo = pedidos[0];
    console.log('✅ [obtenerPedidoActivo] Pedido encontrado:', {
      id: pedidoActivo.id,
      estado: pedidoActivo.estado,
      ciclo_id: pedidoActivo.ciclo_id
    });
    
    return pedidoActivo;
  } catch (error) {
    console.error('❌ [obtenerPedidoActivo] Error:', error);
    return null;
  }
};

/**
 * Obtiene todos los pedidos de un vendedor
 * @param {string} idVendedor 
 * @returns {Array} Lista de pedidos
 */
export const obtenerPedidosVendedor = async (idVendedor) => {
  const pedidos = await obtenerTodosPedidosSupabase();
  return pedidos.filter(p => p.vendedor_id === idVendedor)
    .sort((a, b) => new Date(b.fechaCreacion) - new Date(a.fechaCreacion));
};

/**
 * Obtiene todos los pedidos (para administrador)
 * @param {string} ciclo - Opcional: filtrar por ciclo específico
 * @returns {Array} Lista de pedidos
 */
export const obtenerTodosPedidosAdmin = async (ciclo = null) => {
  const pedidos = await obtenerTodosPedidosSupabase();
  
  if (ciclo) {
    return pedidos.filter(p => p.ciclo === ciclo);
  }
  
  return pedidos.sort((a, b) => new Date(b.fechaCreacion) - new Date(a.fechaCreacion));
};

/**
 * Obtiene un pedido por ID
 * @param {string} idPedido 
 * @returns {Object|null}
 */
export const obtenerPedidoPorId = async (idPedido) => {
  // Traer el pedido
  console.log('[DEBUG pedidosService.obtenerPedidoPorId] consulta: from pedidos select * where id =', idPedido);
  const { data: pedidos, error: errorPedido } = await supabase.from('pedidos').select('*').eq('id', idPedido);
  if (errorPedido || !pedidos || pedidos.length === 0) return null;
  const pedido = pedidos[0];
  // Traer los productos asociados
  console.log('[DEBUG pedidosService.obtenerPedidoPorId] consulta: from pedido_detalle select * where pedido_id =', idPedido);
  const { data: productos } = await supabase.from('pedido_detalle').select('*').eq('pedido_id', idPedido);
  pedido.productos = productos || [];
  // Calcular totales
  pedido.totalProductosDistintos = productos ? productos.length : 0;
  pedido.totalItems = productos ? productos.reduce((sum, p) => sum + (p.cantidad || 0), 0) : 0;
  return pedido;
};

// ==================== CREAR PEDIDO ====================

/**
 * Crea un nuevo pedido para un vendedor y ciclo global
 * @param {string} vendedorId 
 * @returns {Object} { success: boolean, pedido?: Object, error?: string }
 */
export const crearPedido = async (vendedorId) => {
  // Validar ventana temporal
  const ventana = verificarVentanaPedidos();
  if (!ventana.enVentana) {
    return {
      success: false,
      error: ventana.mensaje
    };
  }
  // Buscar ciclo activo global
  const hoy = new Date();
  const { data: ciclos, error: errorCiclo } = await supabase
    .from('ciclos_pedido')
    .select('*')
    .eq('estado', 'ACTIVO')
    .lte('fecha_inicio', hoy.toISOString().slice(0, 10))
    .gte('fecha_fin', hoy.toISOString().slice(0, 10));
  if (errorCiclo || !ciclos || ciclos.length === 0) {
    return {
      success: false,
      error: 'No hay ciclo activo disponible para crear pedido.'
    };
  }
  const cicloActivo = ciclos[0];
  // Verificar si ya tiene pedido activo
  const pedidoExistente = await obtenerPedidoActivo(vendedorId, cicloActivo.id);
  if (pedidoExistente) {
    return {
      success: false,
      error: 'Ya tienes un pedido activo en este ciclo'
    };
  }
  // Crear nuevo pedido (Supabase genera el id uuid)
  const nuevoPedido = {
    vendedor_id: vendedorId,
    ciclo_id: cicloActivo.id,
    estado: 'BORRADOR',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    total: 0
  };
  // Guardar el nuevo pedido en Supabase y obtener el id real
  const { data, error } = await supabase.from('pedidos').insert([nuevoPedido]).select();
  if (!error && data && data.length > 0) {
    return {
      success: true,
      pedido: data[0] // Devuelve el pedido con el id real generado por Supabase
    };
  }
  console.log('Error al crear pedido:', error);
  return {
    success: false,
    error: 'Error al crear el pedido'
  };
};

// ==================== AGREGAR PRODUCTOS ====================

/**
 * Agrega o actualiza un producto en el pedido
 * ✨ NUEVA VERSIÓN: Acepta productos escaneados sin BD
 * @param {string} idPedido 
 * @param {Object} producto - { idDetalle, codigoProducto, descripcion, cantidad, tipoMovimiento }
 * @returns {Object} { success: boolean, pedido?: Object, error?: string }
 */
export const agregarProductoPedido = async (idPedido, producto) => {
  console.log('[agregarProductoPedido] llamado con:', { idPedido, producto });
  // Validar ventana temporal
  const ventana = verificarVentanaPedidos();
  if (!ventana.enVentana) {
    console.warn('No en ventana permitida');
    return {
      success: false,
      error: 'No se pueden modificar pedidos fuera de la ventana permitida (día 5-20)'
    };
  }
  const codigoProducto = producto.codigoProducto || producto.idProducto;
  const descripcionProducto = producto.descripcion || producto.nombreProducto || '';
  if (!codigoProducto) {
    console.warn('Producto inválido: falta código');
    return {
      success: false,
      error: 'Producto inválido: falta código'
    };
  }
  if (!producto.cantidad || producto.cantidad <= 0) {
    console.warn('Cantidad inválida:', producto.cantidad);
    return {
      success: false,
      error: 'La cantidad debe ser mayor a 0'
    };
  }
  // Insertar en pedido_detalle
  const detalle = {
    pedido_id: idPedido,
    codigo_producto: codigoProducto,
    descripcion: descripcionProducto,
    cantidad: producto.cantidad,
    precio_unitario: 0,
    created_at: new Date().toISOString()
  };
  console.log('Insertando en pedido_detalle:', detalle);
  const { error } = await supabase.from('pedido_detalle').insert([detalle]).select();
  if (error) {
    console.error('Error Supabase:', error);
    return {
      success: false,
      error: error.message || 'Error al agregar producto al pedido',
      detalleError: error
    };
  }
  // Traer el pedido actualizado con productos
  const pedidoActualizado = await obtenerPedidoPorId(idPedido);
  return {
    success: true,
    pedido: pedidoActualizado
  };
};

/**
 * Busca un producto por código o ID (para escáner)
 * @param {string} codigo - Puede ser idProducto, código de barras, QR
 * @returns {Object|null} Producto encontrado con formato para pedido
 */
export const buscarProductoPorCodigo = (codigo) => {
  try {
    // Usar el servicio de productos
    const producto = productosService.buscarProductoPorCodigo(codigo);
    
    if (producto && producto.estado === 'ACTIVO') {
      return {
        idProducto: producto.id,
        nombreProducto: producto.nombre,
        descripcion: producto.descripcion || '',
        codigoBarras: producto.codigoBarras || '',
        codigoQR: producto.codigoQR || ''
      };
    }
    
    return null;
  } catch (error) {
    console.error('Error al buscar producto:', error);
    return null;
  }
};

/**
 * Busca productos por nombre (búsqueda manual)
 * @param {string} termino 
 * @returns {Array} Lista de productos que coinciden
 */
export const buscarProductosPorNombre = (termino) => {
  try {
    // Usar el servicio de productos
    const productos = productosService.buscarProductosPorNombre(termino);
    
    return productos
      .filter(p => p.estado === 'ACTIVO')
      .map(p => ({
        idProducto: p.id,
        nombreProducto: p.nombre,
        descripcion: p.descripcion || '',
        codigoBarras: p.codigoBarras || '',
        codigoQR: p.codigoQR || ''
      }));
  } catch (error) {
    console.error('Error al buscar productos:', error);
    return [];
  }
};

/**
 * Elimina un producto del pedido
 * @param {string} idPedido 
 * @param {string} idProducto 
 * @param {string} tipoMovimiento - Opcional: 'PEDIDO' o 'REPOSICION'
 * @returns {Object} { success: boolean, pedido?: Object, error?: string }
 */
export const eliminarProductoPedido = async (idPedido, idProducto, tipoMovimiento = null) => {
  // Validar ventana temporal
  const ventana = verificarVentanaPedidos();
  if (!ventana.enVentana) {
    return {
      success: false,
      error: 'No se pueden modificar pedidos fuera de la ventana permitida'
    };
  }
  const pedidos = await obtenerTodosPedidosSupabase();
  const pedidoIndex = pedidos.findIndex(p => p.idPedido === idPedido);
  if (pedidoIndex === -1) {
    return {
      success: false,
      error: 'Pedido no encontrado'
    };
  }
  const pedido = pedidos[pedidoIndex];
  if (pedido.estado !== 'ABIERTO') {
    return {
      success: false,
      error: 'El pedido está cerrado'
    };
  }
  if (tipoMovimiento) {
    pedido.productos = pedido.productos.filter(p => {
      const codigo = p.codigoProducto || p.idProducto;
      return !(codigo === idProducto && p.tipoMovimiento === tipoMovimiento);
    });
  } else {
    pedido.productos = pedido.productos.filter(p => {
      const codigo = p.codigoProducto || p.idProducto;
      return codigo !== idProducto;
    });
  }
  if (pedido.cupoMaximo === undefined) pedido.cupoMaximo = 40;
  if (pedido.unidadesPedidoInicial === undefined) pedido.unidadesPedidoInicial = 0;
  if (pedido.unidadesReposicion === undefined) pedido.unidadesReposicion = 0;
  pedido.totalProductosDistintos = pedido.productos.length;
  pedido.totalItems = pedido.productos.reduce((sum, p) => sum + p.cantidad, 0);
  pedido.unidadesPedidoInicial = pedido.productos
    .filter(p => p.tipoMovimiento === 'PEDIDO')
    .reduce((sum, p) => sum + p.cantidad, 0);
  pedido.unidadesReposicion = pedido.productos
    .filter(p => p.tipoMovimiento === 'REPOSICION')
    .reduce((sum, p) => sum + p.cantidad, 0);
  pedido.ultimaModificacion = new Date().toISOString();
  const { error } = await supabase.from('pedidos').update(pedido).eq('idPedido', idPedido);
  if (!error) {
    return {
      success: true,
      pedido
    };
  }
  return {
    success: false,
    error: 'Error al eliminar producto'
  };
};

// ==================== CERRAR PEDIDOS ====================

/**
 * Cierra automáticamente todos los pedidos abiertos si pasó el día 20
 * y marca como PENDIENTE_DEVOLUCION si hay sobrantes
 * Debe ejecutarse al inicio de la aplicación
 */
export const cerrarPedidosAutomatico = async () => {
  const ventana = verificarVentanaPedidos();
  if (ventana.diaActual > VENTANA_FIN) {
    const pedidos = await obtenerTodosPedidosSupabase();
    const cicloActual = obtenerCicloActual();
    let pedidosProcesados = 0;
    for (const pedido of pedidos) {
      if (pedido.ciclo === cicloActual && pedido.estado === ESTADOS_PEDIDO.ABIERTO) {
        const sobrantes = movimientosService.generarReporteDevolucionesPendientes(pedido.idPedido);
        const tieneSobrantes = sobrantes.some(p => p.sobrante > 0);
        if (tieneSobrantes) {
          pedido.estado = ESTADOS_PEDIDO.PENDIENTE_DEVOLUCION;
          pedido.fechaCambioEstado = new Date().toISOString();
          pedido.sobrantes = sobrantes.filter(p => p.sobrante > 0);
        } else {
          pedido.estado = ESTADOS_PEDIDO.CERRADO;
          pedido.fechaCierre = new Date().toISOString();
          pedido.tipoCierre = 'AUTOMATICO_SIN_SOBRANTES';
        }
        await supabase.from('pedidos').update(pedido).eq('idPedido', pedido.idPedido);
        pedidosProcesados++;
      }
    }
    if (pedidosProcesados > 0) {
      console.log(`✅ ${pedidosProcesados} pedido(s) procesado(s) automáticamente`);
    }
  }
};

/**
 * Cierra manualmente un pedido (solo admin)
 * Si hay sobrantes, marca como PENDIENTE_DEVOLUCION
 * @param {string} idPedido 
 * @returns {Object} { success: boolean, error?: string }
 */
export const cerrarPedidoManual = async (idPedido) => {
  const pedidos = await obtenerTodosPedidosSupabase();
  const pedidoIndex = pedidos.findIndex(p => p.idPedido === idPedido);
  if (pedidoIndex === -1) {
    return {
      success: false,
      error: 'Pedido no encontrado'
    };
  }
  const pedido = pedidos[pedidoIndex];
  if (pedido.estado === ESTADOS_PEDIDO.CERRADO) {
    return {
      success: false,
      error: 'El pedido ya está cerrado'
    };
  }
  const sobrantes = movimientosService.generarReporteDevolucionesPendientes(pedido.idPedido);
  const tieneSobrantes = sobrantes.some(p => p.sobrante > 0);
  if (tieneSobrantes) {
    pedido.estado = ESTADOS_PEDIDO.PENDIENTE_DEVOLUCION;
    pedido.fechaCambioEstado = new Date().toISOString();
    pedido.sobrantes = sobrantes.filter(p => p.sobrante > 0);
    pedidos[pedidoIndex] = pedido;
    const { error } = await supabase.from('pedidos').update(pedido).eq('idPedido', idPedido);
    if (!error) {
      return {
        success: true,
        mensaje: `Pedido marcado como PENDIENTE DEVOLUCIÓN. Debe devolver ${sobrantes.reduce((sum, p) => sum + p.sobrante, 0)} prendas`,
        estado: ESTADOS_PEDIDO.PENDIENTE_DEVOLUCION,
        sobrantes: sobrantes.filter(p => p.sobrante > 0)
      };
    }
  } else {
    pedido.estado = ESTADOS_PEDIDO.CERRADO;
    pedido.fechaCierre = new Date().toISOString();
    pedido.tipoCierre = 'MANUAL_SIN_SOBRANTES';
    pedidos[pedidoIndex] = pedido;
    const { error: errorCierre } = await supabase.from('pedidos').update(pedido).eq('idPedido', idPedido);
    if (!errorCierre) {
      return {
        success: true,
        mensaje: 'Pedido cerrado exitosamente. El vendedor vendió todas las prendas',
        estado: ESTADOS_PEDIDO.CERRADO
      };
    }
  }
  return {
    success: false,
    error: 'Error al procesar el pedido'
  };
};

/**
 * 🆕 Registra la devolución de productos y devuelve al inventario central
 * Cierra el pedido definitivamente
 * @param {string} idPedido 
 * @param {Array} devolucion - Array de { idProducto, cantidadDevuelta }
 * @param {string} usuarioValida - Usuario admin que valida
 * @returns {Object} { success: boolean, mensaje?: string, error?: string }
 */
export const registrarDevolucion = async (idPedido, devolucion, usuarioValida = 'admin') => {
  const pedidos = await obtenerTodosPedidosSupabase();
  const pedidoIndex = pedidos.findIndex(p => p.idPedido === idPedido);
  if (pedidoIndex === -1) {
    return {
      success: false,
      error: 'Pedido no encontrado'
    };
  }
  const pedido = pedidos[pedidoIndex];
  if (pedido.estado !== ESTADOS_PEDIDO.PENDIENTE_DEVOLUCION) {
    return {
      success: false,
      error: `El pedido debe estar en estado PENDIENTE_DEVOLUCION. Estado actual: ${pedido.estado}`
    };
  }
  const sobrantes = movimientosService.generarReporteDevolucionesPendientes(pedido.idPedido);
  let devolucionesRegistradas = 0;
  let errores = [];
  devolucion.forEach(({ idProducto, cantidadDevuelta }) => {
    const sobranteReal = sobrantes.find(s => s.idProducto === idProducto);
    if (!sobranteReal) {
      errores.push(`Producto ${idProducto} no encontrado en el pedido`);
      return;
    }
    if (cantidadDevuelta > sobranteReal.sobrante) {
      errores.push(`Producto ${sobranteReal.nombreProducto}: intentas devolver ${cantidadDevuelta} pero el sobrante es ${sobranteReal.sobrante}`);
      return;
    }
    if (cantidadDevuelta < 0) {
      errores.push(`Cantidad negativa no permitida para ${sobranteReal.nombreProducto}`);
      return;
    }
    movimientosService.registrarMovimiento({
      idPedido: pedido.idPedido,
      idVendedor: pedido.idVendedor,
      nombreVendedor: pedido.nombreVendedor,
      idProducto,
      nombreProducto: sobranteReal.nombreProducto,
      tipoMovimiento: movimientosService.TIPOS_MOVIMIENTO.DEVOLUCION,
      cantidad: cantidadDevuelta,
      ciclo: pedido.ciclo,
      metadatos: {
        asignado: sobranteReal.asignado,
        vendido: sobranteReal.vendido,
        sobrante: sobranteReal.sobrante,
        usuarioValida,
        tipoCierre: 'DEVOLUCION_ADMIN'
      }
    });
    const producto = productosService.obtenerProductoPorId(idProducto);
    if (producto) {
      productosService.actualizarProducto(idProducto, {
        ...producto,
        stock: producto.stock + cantidadDevuelta
      });
    }
    devolucionesRegistradas++;
  });
  if (errores.length > 0) {
    return {
      success: false,
      error: `Errores en la devolución:\n${errores.join('\n')}`
    };
  }
  pedido.estado = ESTADOS_PEDIDO.CERRADO;
  pedido.fechaCierre = new Date().toISOString();
  pedido.devolucionesRegistradas = devolucionesRegistradas;
  pedido.usuarioValidaDevolucion = usuarioValida;
  pedido.tipoCierre = 'DEVOLUCION_COMPLETA';
  pedidos[pedidoIndex] = pedido;
  const { error } = await supabase.from('pedidos').update(pedido).eq('idPedido', idPedido);
  if (!error) {
    return {
      success: true,
      mensaje: `✅ Devolución registrada: ${devolucionesRegistradas} producto(s). Pedido cerrado. Inventario actualizado.`,
      devolucionesRegistradas
    };
  }
  return {
    success: false,
    error: 'Error al guardar la devolución'
  };
};

/**
 * 🆕 Obtiene el reporte de sobrantes de un pedido
 * @param {string} idPedido 
 * @returns {Array} Sobrantes por producto
 */
export const obtenerSobrantesPedido = async (idPedido) => {
  const pedidos = await obtenerTodosPedidosSupabase();
  const pedido = pedidos.find(p => p.idPedido === idPedido);
  if (!pedido) {
    return [];
  }
  return movimientosService.generarReporteDevolucionesPendientes(idPedido);
};

// ==================== ESTADÍSTICAS ====================

/**
 * Obtiene estadísticas generales de pedidos
 * @param {string} ciclo - Opcional
 * @returns {Object}
 */
export const obtenerEstadisticasPedidos = async (ciclo = null) => {
  const cicloFiltro = ciclo || obtenerCicloActual();
  const pedidos = (await obtenerTodosPedidosSupabase()).filter(p => p.ciclo === cicloFiltro);
  const totalPedidos = pedidos.length;
  const pedidosAbiertos = pedidos.filter(p => p.estado === ESTADOS_PEDIDO.ABIERTO).length;
  const pedidosPendientes = pedidos.filter(p => p.estado === ESTADOS_PEDIDO.PENDIENTE_DEVOLUCION).length;
  const pedidosCerrados = pedidos.filter(p => p.estado === ESTADOS_PEDIDO.CERRADO).length;
  let totalProductosDistintos = 0;
  let totalItems = 0;
  pedidos.forEach(p => {
    totalProductosDistintos += p.totalProductosDistintos;
    totalItems += p.totalItems;
  });
  return {
    totalPedidos,
    pedidosAbiertos,
    pedidosPendientes,
    pedidosCerrados,
    totalProductosDistintos,
    totalItems,
    ciclo: cicloFiltro
  };
};

/**
 * Descuenta productos del stock del pedido activo del vendedor
 * Se ejecuta cuando el vendedor realiza una venta
 * @param {string} idVendedor 
 * @param {Array} productosVendidos - Array de { idProducto, cantidad }
 * @returns {Object} { success: boolean, pedido?: Object, error?: string, detalles?: Array }
 */
export const descontarStockPedido = async (idVendedor, productosVendidos) => {
  const pedidoActivo = await obtenerPedidoActivo(idVendedor);
  if (!pedidoActivo) {
    return {
      success: false,
      error: 'No tienes un pedido activo. Contacta al administrador.'
    };
  }
  if (pedidoActivo.estado === ESTADOS_PEDIDO.CERRADO) {
    return {
      success: false,
      error: 'Tu pedido está cerrado. No puedes realizar ventas.'
    };
  }
  if (pedidoActivo.estado === ESTADOS_PEDIDO.PENDIENTE_DEVOLUCION) {
    return {
      success: false,
      error: 'Tienes prendas pendientes de devolución. Debes devolver el sobrante antes de continuar.'
    };
  }
  if (pedidoActivo.estado !== ESTADOS_PEDIDO.ABIERTO) {
    return {
      success: false,
      error: `El pedido no está disponible para ventas. Estado: ${pedidoActivo.estado}`
    };
  }
  const detalles = [];
  const errores = [];
  for (const prodVendido of productosVendidos) {
    const productoEnPedido = pedidoActivo.productos.find(p => p.idProducto === prodVendido.idProducto);
    if (!productoEnPedido) {
      errores.push(`${prodVendido.nombreProducto || prodVendido.idProducto}: No está en tu pedido`);
      continue;
    }
    if (productoEnPedido.cantidad < prodVendido.cantidad) {
      errores.push(`${productoEnPedido.nombreProducto}: Stock insuficiente (disponible: ${productoEnPedido.cantidad}, solicitado: ${prodVendido.cantidad})`);
      continue;
    }
    detalles.push({
      idProducto: prodVendido.idProducto,
      nombreProducto: productoEnPedido.nombreProducto,
      cantidadDescontada: prodVendido.cantidad,
      stockAnterior: productoEnPedido.cantidad,
      stockNuevo: productoEnPedido.cantidad - prodVendido.cantidad
    });
  }
  if (errores.length > 0) {
    return {
      success: false,
      error: errores.join(', ')
    };
  }
  const pedidos = await obtenerTodosPedidosSupabase();
  const pedidoIndex = pedidos.findIndex(p => p.idPedido === pedidoActivo.idPedido);
  if (pedidoIndex === -1) {
    return {
      success: false,
      error: 'Error al actualizar el pedido'
    };
  }
  const pedido = pedidos[pedidoIndex];
  for (const detalle of detalles) {
    const productoIndex = pedido.productos.findIndex(p => p.idProducto === detalle.idProducto);
    if (productoIndex !== -1) {
      pedido.productos[productoIndex].cantidad -= detalle.cantidadDescontada;
      if (pedido.productos[productoIndex].cantidad <= 0) {
        pedido.productos.splice(productoIndex, 1);
      }
    }
  }
  pedido.totalProductosDistintos = pedido.productos.length;
  pedido.totalItems = pedido.productos.reduce((sum, p) => sum + p.cantidad, 0);
  pedido.unidadesPedidoInicial = pedido.productos
    .filter(p => p.tipoMovimiento === 'PEDIDO')
    .reduce((sum, p) => sum + p.cantidad, 0);
  pedido.unidadesReposicion = pedido.productos
    .filter(p => p.tipoMovimiento === 'REPOSICION')
    .reduce((sum, p) => sum + p.cantidad, 0);
  pedido.ultimaModificacion = new Date().toISOString();
  const { error } = await supabase.from('pedidos').update(pedido).eq('idPedido', pedido.idPedido);
  if (!error) {
    for (const detalle of detalles) {
      movimientosService.registrarMovimiento({
        idPedido: pedido.idPedido,
        idVendedor: pedido.idVendedor,
        nombreVendedor: pedido.nombreVendedor,
        idProducto: detalle.idProducto,
        nombreProducto: detalle.nombreProducto,
        tipoMovimiento: movimientosService.TIPOS_MOVIMIENTO.VENTA,
        cantidad: detalle.cantidadDescontada,
        ciclo: pedido.ciclo,
        metadatos: {
          stockAnterior: detalle.stockAnterior,
          stockNuevo: detalle.stockNuevo
        }
      });
    }
    return {
      success: true,
      pedido,
      detalles
    };
  }
  return {
    success: false,
    error: 'Error al actualizar el pedido'
  };
};

/**
 * Valida si un vendedor puede vender un producto (está en su pedido y tiene stock)
 * @param {string} idVendedor 
 * @param {string} idProducto 
 * @param {number} cantidad 
 * @returns {Object} { valido: boolean, mensaje?: string, stockDisponible?: number }
 */
export const validarVentaProducto = (idVendedor, idProducto, cantidad) => {
  const pedidoActivo = obtenerPedidoActivo(idVendedor);
  
  if (!pedidoActivo) {
    return {
      valido: false,
      mensaje: 'No tienes un pedido activo'
    };
  }
  
  if (pedidoActivo.estado !== 'ABIERTO') {
    return {
      valido: false,
      mensaje: 'Tu pedido está cerrado'
    };
  }
  
  const productoEnPedido = pedidoActivo.productos.find(p => p.idProducto === idProducto);
  
  if (!productoEnPedido) {
    return {
      valido: false,
      mensaje: 'Este producto no está en tu pedido'
    };
  }
  
  if (productoEnPedido.cantidad < cantidad) {
    return {
      valido: false,
      mensaje: `Stock insuficiente (disponible: ${productoEnPedido.cantidad})`,
      stockDisponible: productoEnPedido.cantidad
    };
  }
  
  return {
    valido: true,
    stockDisponible: productoEnPedido.cantidad
  };
};

/**
 * Obtiene el stock disponible de un producto para un vendedor
 * @param {string} idVendedor 
 * @param {string} idProducto 
 * @returns {number} Stock disponible o 0 si no existe
 */
export const obtenerStockDisponible = (idVendedor, idProducto) => {
  const pedidoActivo = obtenerPedidoActivo(idVendedor);
  
  if (!pedidoActivo || pedidoActivo.estado !== 'ABIERTO') {
    return 0;
  }
  
  const productoEnPedido = pedidoActivo.productos.find(p => p.idProducto === idProducto);
  
  return productoEnPedido ? productoEnPedido.cantidad : 0;
};

/**
 * Obtiene todos los productos disponibles para venta de un vendedor
 * SOLO retorna productos con cantidad_disponible > 0 (cantidad - cantidad_vendida)
 * @param {string} vendedorId 
 * @returns {Promise<Array>} Lista de productos con stock disponible
 */
export const obtenerProductosDisponiblesVenta = async (vendedorId) => {
  console.log('📦 [obtenerProductosDisponiblesVenta] Cargando para:', vendedorId);

  try {
    // 1. Obtener pedido activo
    const pedido = await obtenerPedidoActivo(vendedorId);
    if (!pedido) {
      console.log('❌ No hay pedido activo');
      return [];
    }

    // 2. ✅ Filtrar por cantidad_restante > 0 (cantidad - cantidad_vendida)
    // cantidad_restante es COMPUTED COLUMN
    const { data: productos, error } = await supabase
      .from('pedido_detalle')
      .select('*')
      .eq('pedido_id', pedido.id)
      .gt('cantidad_restante', 0) // IMPORTANTE: usa cantidad_restante (GENERATED)
      .order('created_at', { ascending: true });

    if (error) {
      console.error('❌ Error al obtener productos:', error);
      return [];
    }

    if (!productos || productos.length === 0) {
      console.log('📦 No hay productos con stock disponible');
      return [];
    }

    console.log('✅ Productos disponibles:', productos.length);
    return productos;
  } catch (error) {
    console.error('❌ Error:', error);
    return [];
  }
};

// ==================== FUNCIONES RELACIONADAS A MOVIMIENTOS ====================

/**
 * Obtiene el historial de movimientos de un pedido
 * @param {string} idPedido 
 * @returns {Array}
 */
export const obtenerMovimientosPedido = (idPedido) => {
  return movimientosService.obtenerMovimientosPedido(idPedido);
};

/**
 * Obtiene el resumen de movimientos de un pedido
 * @param {string} idPedido 
 * @returns {Object}
 */
export const obtenerResumenMovimientos = (idPedido) => {
  return movimientosService.obtenerResumenPedido(idPedido);
};

/**
 * Obtiene reporte de devoluciones pendientes
 * @param {string} idPedido 
 * @returns {Array}
 */
export const obtenerDevolucionesPendientes = (idPedido) => {
  return movimientosService.generarReporteDevolucionesPendientes(idPedido);
};

/**
 * Obtiene el balance de stock de un producto
 * @param {string} idPedido 
 * @param {string} idProducto 
 * @returns {Object}
 */
export const obtenerBalanceProducto = (idPedido, idProducto) => {
  return movimientosService.calcularBalanceProducto(idPedido, idProducto);
};

export default {
  verificarVentanaPedidos,
  obtenerPedidoActivo,
  obtenerPedidosVendedor,
  obtenerTodosPedidosAdmin,
  obtenerPedidoPorId,
  crearPedido,
  agregarProductoPedido,
  buscarProductoPorCodigo,
  buscarProductosPorNombre,
  eliminarProductoPedido,
  cerrarPedidosAutomatico,
  cerrarPedidoManual,
  obtenerEstadisticasPedidos,
  descontarStockPedido,
  validarVentaProducto,
  obtenerStockDisponible,
  obtenerProductosDisponiblesVenta,
  // Movimientos
  obtenerMovimientosPedido,
  obtenerResumenMovimientos,
  obtenerDevolucionesPendientes,
  obtenerBalanceProducto
};
