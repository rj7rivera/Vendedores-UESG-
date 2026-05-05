// Lógica de Cálculo de Incentivos - Función Pura

/**
 * Reglas de negocio:
 * - Si el vendedor mantiene ventas >= $500 durante 3 meses consecutivos → 40% incentivo
 * - Si alguno de esos 3 meses tiene ventas < $500 → 20% incentivo
 * - El incentivo se aplica sobre la venta del mes actual
 */

/**
 * Calcula el incentivo de un vendedor según sus ventas mensuales
 * 
 * @param {Object} vendedorData - Datos del vendedor
 * @param {string} vendedorData.vendedorId - ID del vendedor
 * @param {string} vendedorData.nombre - Nombre del vendedor
 * @param {number[]} vendedorData.ventasMensuales - Array de ventas de los últimos 3 meses [mes-3, mes-2, mes-1]
 * @param {number} vendedorData.ventaMesActual - Venta del mes actual/evaluado
 * 
 * @returns {Object} Resultado del cálculo
 */
export const calcularIncentivo = (vendedorData) => {
  const { vendedorId, nombre, ventasMensuales = [], ventaMesActual = 0 } = vendedorData;

  // Validaciones básicas
  if (!ventasMensuales || ventasMensuales.length === 0) {
    return {
      vendedorId,
      nombre,
      mes1: 0,
      mes2: 0,
      mes3: 0,
      ventaMesActual: ventaMesActual,
      cumpleRegla: false,
      porcentajeIncentivo: 0,
      montoIncentivo: 0,
      totalAPagar: ventaMesActual,
      estado: 'SIN_DATOS'
    };
  }

  // Asegurar que tenemos exactamente 3 meses (rellenar con 0 si faltan)
  const meses = [...ventasMensuales];
  while (meses.length < 3) {
    meses.unshift(0); // Agregar 0 al inicio si faltan meses
  }

  // Tomar solo los últimos 3 meses si hay más
  const [mes1, mes2, mes3] = meses.slice(-3);

  // Constante: Mínimo requerido por mes
  const MINIMO_REQUERIDO = 500;

  // Verificar si cumple la regla de 3 meses consecutivos >= $500
  const cumpleRegla = mes1 >= MINIMO_REQUERIDO && 
                       mes2 >= MINIMO_REQUERIDO && 
                       mes3 >= MINIMO_REQUERIDO;

  // Determinar porcentaje de incentivo
  const porcentajeIncentivo = cumpleRegla ? 0.40 : 0.20; // 40% o 20%

  // Calcular incentivo sobre la venta del mes actual
  const montoIncentivo = ventaMesActual * porcentajeIncentivo;

  // Total a pagar = venta + incentivo
  const totalAPagar = ventaMesActual + montoIncentivo;

  // Estado visual
  const estado = cumpleRegla ? 'BONO_40' : 'BONO_20';

  return {
    vendedorId,
    nombre,
    mes1: Number(mes1.toFixed(2)),
    mes2: Number(mes2.toFixed(2)),
    mes3: Number(mes3.toFixed(2)),
    ventaMesActual: Number(ventaMesActual.toFixed(2)),
    cumpleRegla,
    porcentajeIncentivo: Number((porcentajeIncentivo * 100).toFixed(0)), // Convertir a %
    montoIncentivo: Number(montoIncentivo.toFixed(2)),
    totalAPagar: Number(totalAPagar.toFixed(2)),
    estado
  };
};

/**
 * Calcula incentivos para múltiples vendedores
 * 
 * @param {Array} vendedores - Array de datos de vendedores
 * @returns {Object} Resultados y totales
 */
export const calcularIncentivosMultiples = (vendedores) => {
  if (!vendedores || vendedores.length === 0) {
    return {
      resultados: [],
      totales: {
        totalVentas: 0,
        totalIncentivos: 0,
        totalAPagar: 0,
        cantidadVendedores: 0,
        vendedoresConBono40: 0,
        vendedoresConBono20: 0
      }
    };
  }

  // Calcular incentivo para cada vendedor
  const resultados = vendedores.map(vendedor => calcularIncentivo(vendedor));

  // Calcular totales
  const totales = resultados.reduce((acc, resultado) => {
    return {
      totalVentas: acc.totalVentas + resultado.ventaMesActual,
      totalIncentivos: acc.totalIncentivos + resultado.montoIncentivo,
      totalAPagar: acc.totalAPagar + resultado.totalAPagar,
      cantidadVendedores: acc.cantidadVendedores + 1,
      vendedoresConBono40: acc.vendedoresConBono40 + (resultado.estado === 'BONO_40' ? 1 : 0),
      vendedoresConBono20: acc.vendedoresConBono20 + (resultado.estado === 'BONO_20' ? 1 : 0)
    };
  }, {
    totalVentas: 0,
    totalIncentivos: 0,
    totalAPagar: 0,
    cantidadVendedores: 0,
    vendedoresConBono40: 0,
    vendedoresConBono20: 0
  });

  // Redondear totales
  totales.totalVentas = Number(totales.totalVentas.toFixed(2));
  totales.totalIncentivos = Number(totales.totalIncentivos.toFixed(2));
  totales.totalAPagar = Number(totales.totalAPagar.toFixed(2));

  return {
    resultados,
    totales
  };
};

/**
 * Valida que los datos del vendedor sean correctos
 * 
 * @param {Object} vendedorData 
 * @returns {Object} { valido: boolean, errores: string[] }
 */
export const validarDatosVendedor = (vendedorData) => {
  const errores = [];

  if (!vendedorData) {
    errores.push('Datos de vendedor no proporcionados');
    return { valido: false, errores };
  }

  if (!vendedorData.vendedorId) {
    errores.push('ID de vendedor requerido');
  }

  if (!vendedorData.nombre) {
    errores.push('Nombre de vendedor requerido');
  }

  if (!Array.isArray(vendedorData.ventasMensuales)) {
    errores.push('ventasMensuales debe ser un array');
  }

  if (typeof vendedorData.ventaMesActual !== 'number' || vendedorData.ventaMesActual < 0) {
    errores.push('ventaMesActual debe ser un número positivo');
  }

  return {
    valido: errores.length === 0,
    errores
  };
};

/**
 * Función de utilidad para formatear el estado para mostrar
 * 
 * @param {string} estado - BONO_40, BONO_20, SIN_DATOS
 * @returns {Object} { texto, color }
 */
export const formatearEstado = (estado) => {
  const estados = {
    BONO_40: {
      texto: 'BONO 40%',
      color: 'success',
      emoji: '🌟'
    },
    BONO_20: {
      texto: 'BONO 20%',
      color: 'warning',
      emoji: '⭐'
    },
    SIN_DATOS: {
      texto: 'SIN DATOS',
      color: 'muted',
      emoji: '📊'
    }
  };

  return estados[estado] || estados.SIN_DATOS;
};
