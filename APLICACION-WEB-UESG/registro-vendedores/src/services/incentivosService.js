// Servicio de Incentivos - Supabase

import { supabase } from '../lib/supabaseClient';

/**
 * Mock de datos de ventas mensuales por vendedor
 * En producción, esto vendría de la API
 */
const VENTAS_MOCK = [
  {
    vendedorId: 'V001',
    nombre: 'Juan Pérez',
    ventasMensuales: [550, 520, 510], // Últimos 3 meses
    ventaMesActual: 600
  },
  {
    vendedorId: 'V002',
    nombre: 'Ana García',
    ventasMensuales: [600, 450, 520], // Mes 2 no cumple
    ventaMesActual: 500
  },
  {
    vendedorId: 'V003',
    nombre: 'Carlos Rodríguez',
    ventasMensuales: [700, 650, 800],
    ventaMesActual: 750
  },
  {
    vendedorId: 'V004',
    nombre: 'María López',
    ventasMensuales: [400, 420, 380], // No cumple
    ventaMesActual: 450
  },
  {
    vendedorId: 'V005',
    nombre: 'Pedro Martínez',
    ventasMensuales: [550, 580, 520],
    ventaMesActual: 600
  }
];

/**
 * Obtener datos de ventas mensuales (mock)
 * 
 * @param {Object} params - Parámetros de consulta
 * @param {string} params.vendedorId - ID del vendedor (opcional, si no se envía trae todos)
 * @param {string} params.mesInicio - Mes de inicio (YYYY-MM) (opcional)
 * @param {string} params.mesFin - Mes de fin (YYYY-MM) (opcional)
 * 
 * @returns {Promise<Object>} Datos de ventas
 */
export const obtenerVentasMensuales = async ({ vendedorId, mesInicio, mesFin } = {}) => {
  try {
    // Obtener vendedores desde Supabase
    const { data: vendedores, error } = await supabase
      .from('profiles')
      .select('id, nombres, apellidos, activo')
      .eq('activo', true)
      .eq('rol', 'VENDEDOR');

    if (error) throw error;
    
    // Si no hay vendedores, usar mock
    let datosVentas = VENTAS_MOCK;

    // Si tenemos vendedores, mapearlos con ventas mock
    if (vendedores && vendedores.length > 0) {
      datosVentas = vendedores.map(v => {
        const ventaMock = VENTAS_MOCK.find(vm => vm.vendedorId === v.id);
        
        return {
          vendedorId: v.id,
          nombre: `${v.nombres || ''} ${v.apellidos || ''}`.trim(),
          ventasMensuales: ventaMock?.ventasMensuales || [
            Math.floor(Math.random() * 400) + 300,
            Math.floor(Math.random() * 400) + 300,
            Math.floor(Math.random() * 400) + 300
          ],
          ventaMesActual: ventaMock?.ventaMesActual || Math.floor(Math.random() * 400) + 300
        };
      });
    }

    // Filtrar por vendedor si se especifica
    if (vendedorId) {
      datosVentas = datosVentas.filter(v => v.vendedorId === vendedorId);
    }

    return {
      success: true,
      data: datosVentas,
      meta: {
        mesInicio: mesInicio || 'últimos_3_meses',
        mesFin: mesFin || 'actual',
        total: datosVentas.length
      }
    };

  } catch (error) {
    console.error('Error al obtener ventas mensuales:', error);
    return {
      success: false,
      error: 'Error al obtener datos de ventas',
      data: []
    };
  }
};

/**
 * Obtener lista de vendedores activos
 * 
 * @returns {Promise<Object>} Lista de vendedores
 */
export const obtenerVendedoresActivos = async () => {
  try {
    const { data: vendedores, error } = await supabase
      .from('profiles')
      .select('id, nombres, apellidos')
      .eq('activo', true)
      .eq('rol', 'VENDEDOR');

    if (error) throw error;

    return {
      success: true,
      data: vendedores.map(v => ({
        id: v.id,
        nombre: `${v.nombres || ''} ${v.apellidos || ''}`.trim()
      }))
    };
  } catch (error) {
    console.error('Error al obtener vendedores:', error);
    return {
      success: false,
      error: 'Error al obtener vendedores',
      data: []
    };
  }
};

/**
 * Guardar cálculo de incentivos (log histórico)
 * TODO: Implementar guardado en Supabase cuando sea necesario
 * 
 * @param {Object} calculo - Datos del cálculo
 * @returns {Promise<Object>}
 */
export const guardarCalculoIncentivos = async (calculo) => {
  try {
    // TODO: Guardar en tabla de Supabase en vez de localStorage
    console.log('Cálculo de incentivos (no persistido):', calculo);
    
    return {
      success: true,
      message: 'Cálculo procesado (no persistido)',
      data: {
        ...calculo,
        id: Date.now(),
        fecha: new Date().toISOString()
      }
    };
  } catch (error) {
    return {
      success: false,
      error: 'Error al procesar cálculo'
    };
  }
};

/**
 * Obtener histórico de cálculos
 * TODO: Implementar consulta a Supabase cuando sea necesario
 * 
 * @param {number} limit - Límite de registros (default: 10)
 * @returns {Promise<Object>}
 */
export const obtenerHistoricoIncentivos = async (limit = 10) => {
  try {
    // TODO: Consultar tabla de Supabase en vez de localStorage
    return {
      success: true,
      data: [],
      total: 0
    };
  } catch (error) {
    return {
      success: false,
      error: 'Error al obtener histórico',
      data: []
    };
  }
};
