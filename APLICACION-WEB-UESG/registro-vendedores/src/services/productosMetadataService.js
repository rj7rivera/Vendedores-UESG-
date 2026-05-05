// Servicio de Metadata de Productos - Sistema UESG
// Gestiona descripciones de productos SIN crear inventario/stock
// Solo almacena metadata ligera para autocompletar descripciones

// ⚠️ ADVERTENCIA: Este servicio USA localStorage
// TODO: Refactorizar para usar Supabase
// Los metadatos deben guardarse en tabla de Supabase

const STORAGE_KEY = 'uesg_productos_metadata';
const MAX_DESCRIPCION_LENGTH = 80;

/**
 * Obtiene el mapa completo de metadata de productos
 * @returns {Object} Mapa de código -> metadata
 */
const obtenerMetadata = () => {
  try {
    const metadataJSON = localStorage.getItem(STORAGE_KEY);
    return metadataJSON ? JSON.parse(metadataJSON) : {};
  } catch (error) {
    console.error('Error al obtener metadata de productos:', error);
    return {};
  }
};

/**
 * Guarda el mapa completo de metadata
 * @param {Object} metadata 
 */
const guardarMetadata = (metadata) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(metadata));
    return true;
  } catch (error) {
    console.error('Error al guardar metadata de productos:', error);
    return false;
  }
};

/**
 * Obtiene la descripción de un producto por su código
 * @param {string} codigoProducto 
 * @returns {string|null} Descripción guardada o null
 */
export const obtenerDescripcion = (codigoProducto) => {
  if (!codigoProducto) return null;
  
  const metadata = obtenerMetadata();
  const info = metadata[codigoProducto];
  
  return info?.descripcion || null;
};

/**
 * Guarda o actualiza la descripción de un producto
 * @param {string} codigoProducto 
 * @param {string} descripcion 
 * @returns {Object} { success: boolean, error?: string }
 */
export const guardarDescripcion = (codigoProducto, descripcion) => {
  if (!codigoProducto) {
    return { success: false, error: 'Código de producto requerido' };
  }
  
  // Validar longitud
  if (descripcion && descripcion.length > MAX_DESCRIPCION_LENGTH) {
    return { 
      success: false, 
      error: `La descripción no puede superar ${MAX_DESCRIPCION_LENGTH} caracteres` 
    };
  }
  
  try {
    const metadata = obtenerMetadata();
    
    // Crear o actualizar entrada
    metadata[codigoProducto] = {
      descripcion: descripcion.trim(),
      ultimaActualizacion: new Date().toISOString(),
      vecesUsado: (metadata[codigoProducto]?.vecesUsado || 0) + 1
    };
    
    guardarMetadata(metadata);
    
    console.log(`✅ Descripción guardada para ${codigoProducto}:`, descripcion);
    
    return { success: true };
  } catch (error) {
    console.error('Error al guardar descripción:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Valida que una descripción sea válida
 * @param {string} descripcion 
 * @returns {Object} { valida: boolean, error?: string }
 */
export const validarDescripcion = (descripcion) => {
  if (!descripcion || descripcion.trim() === '') {
    return { valida: true }; // Puede estar vacía
  }
  
  if (descripcion.length > MAX_DESCRIPCION_LENGTH) {
    return { 
      valida: false, 
      error: `Máximo ${MAX_DESCRIPCION_LENGTH} caracteres` 
    };
  }
  
  return { valida: true };
};

/**
 * Obtiene estadísticas de uso de metadata
 * @returns {Object} Estadísticas
 */
export const obtenerEstadisticas = () => {
  const metadata = obtenerMetadata();
  const codigos = Object.keys(metadata);
  
  return {
    totalProductosConMetadata: codigos.length,
    productosConDescripcion: codigos.filter(c => metadata[c].descripcion).length,
    productoMasUsado: codigos.length > 0 
      ? codigos.reduce((max, c) => 
          metadata[c].vecesUsado > (metadata[max]?.vecesUsado || 0) ? c : max
        , codigos[0])
      : null
  };
};

/**
 * Limpia metadata de productos no usados recientemente
 * @param {number} diasInactividad - Por defecto 90 días
 */
export const limpiarMetadataAntigua = (diasInactividad = 90) => {
  const metadata = obtenerMetadata();
  const fechaLimite = new Date();
  fechaLimite.setDate(fechaLimite.getDate() - diasInactividad);
  
  let eliminados = 0;
  
  Object.keys(metadata).forEach(codigo => {
    const ultimaActualizacion = new Date(metadata[codigo].ultimaActualizacion);
    
    if (ultimaActualizacion < fechaLimite) {
      delete metadata[codigo];
      eliminados++;
    }
  });
  
  if (eliminados > 0) {
    guardarMetadata(metadata);
    console.log(`🧹 Limpieza de metadata: ${eliminados} productos eliminados`);
  }
  
  return { eliminados };
};

/**
 * Constante exportada para el límite de caracteres
 */
export const MAX_DESCRIPCION = MAX_DESCRIPCION_LENGTH;
