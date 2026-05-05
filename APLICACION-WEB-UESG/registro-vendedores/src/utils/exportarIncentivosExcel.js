// Exportación de Incentivos a Excel

import * as XLSX from 'xlsx';

/**
 * Exporta los resultados de incentivos a un archivo Excel
 * 
 * @param {Array} resultados - Array de resultados de cálculo de incentivos
 * @param {Object} totales - Objeto con los totales
 * @param {Object} meta - Metadata del cálculo (fecha, filtros, etc.)
 */
export const exportarIncentivosExcel = (resultados, totales, meta = {}) => {
  try {
    // Crear workbook
    const wb = XLSX.utils.book_new();

    // ========== HOJA 1: INCENTIVOS DETALLADOS ==========
    const datosIncentivos = resultados.map((resultado, index) => ({
      '#': index + 1,
      'Fecha Cálculo': meta.fechaCalculo || new Date().toLocaleDateString('es-ES'),
      'Vendedor ID': resultado.vendedorId,
      'Vendedor': resultado.nombre,
      'Mes -3': `$${resultado.mes1.toLocaleString('es-ES', { minimumFractionDigits: 2 })}`,
      'Mes -2': `$${resultado.mes2.toLocaleString('es-ES', { minimumFractionDigits: 2 })}`,
      'Mes -1': `$${resultado.mes3.toLocaleString('es-ES', { minimumFractionDigits: 2 })}`,
      'Mes Actual': `$${resultado.ventaMesActual.toLocaleString('es-ES', { minimumFractionDigits: 2 })}`,
      'Cumple 3 Meses': resultado.cumpleRegla ? 'SÍ' : 'NO',
      '% Incentivo': `${resultado.porcentajeIncentivo}%`,
      'Incentivo USD': `$${resultado.montoIncentivo.toLocaleString('es-ES', { minimumFractionDigits: 2 })}`,
      'Total a Pagar USD': `$${resultado.totalAPagar.toLocaleString('es-ES', { minimumFractionDigits: 2 })}`,
      'Estado': resultado.estado === 'BONO_40' ? 'BONO 40%' : resultado.estado === 'BONO_20' ? 'BONO 20%' : 'SIN DATOS'
    }));

    // Agregar fila de totales
    datosIncentivos.push({
      '#': '',
      'Fecha Cálculo': '',
      'Vendedor ID': '',
      'Vendedor': 'TOTALES',
      'Mes -3': '',
      'Mes -2': '',
      'Mes -1': '',
      'Mes Actual': `$${totales.totalVentas.toLocaleString('es-ES', { minimumFractionDigits: 2 })}`,
      'Cumple 3 Meses': '',
      '% Incentivo': '',
      'Incentivo USD': `$${totales.totalIncentivos.toLocaleString('es-ES', { minimumFractionDigits: 2 })}`,
      'Total a Pagar USD': `$${totales.totalAPagar.toLocaleString('es-ES', { minimumFractionDigits: 2 })}`,
      'Estado': `${totales.cantidadVendedores} vendedores`
    });

    // Crear hoja de Excel
    const wsIncentivos = XLSX.utils.json_to_sheet(datosIncentivos);

    // Ajustar anchos de columna
    wsIncentivos['!cols'] = [
      { wch: 5 },  // #
      { wch: 15 }, // Fecha
      { wch: 12 }, // ID
      { wch: 25 }, // Vendedor
      { wch: 12 }, // Mes -3
      { wch: 12 }, // Mes -2
      { wch: 12 }, // Mes -1
      { wch: 12 }, // Mes Actual
      { wch: 15 }, // Cumple
      { wch: 12 }, // % Incentivo
      { wch: 15 }, // Incentivo
      { wch: 15 }, // Total
      { wch: 15 }  // Estado
    ];

    // Agregar hoja al workbook
    XLSX.utils.book_append_sheet(wb, wsIncentivos, 'Incentivos');

    // ========== HOJA 2: RESUMEN EJECUTIVO ==========
    const datosResumen = [
      { Concepto: 'RESUMEN EJECUTIVO', Valor: '' },
      { Concepto: '', Valor: '' },
      { Concepto: 'Fecha de Cálculo', Valor: meta.fechaCalculo || new Date().toLocaleDateString('es-ES') },
      { Concepto: 'Período Evaluado', Valor: meta.periodoEvaluado || 'Últimos 3 meses' },
      { Concepto: '', Valor: '' },
      { Concepto: 'MÉTRICAS', Valor: '' },
      { Concepto: 'Total Vendedores', Valor: totales.cantidadVendedores },
      { Concepto: 'Vendedores con Bono 40%', Valor: totales.vendedoresConBono40 },
      { Concepto: 'Vendedores con Bono 20%', Valor: totales.vendedoresConBono20 },
      { Concepto: '', Valor: '' },
      { Concepto: 'MONTOS', Valor: '' },
      { Concepto: 'Total Ventas Mes Actual', Valor: `$${totales.totalVentas.toLocaleString('es-ES', { minimumFractionDigits: 2 })}` },
      { Concepto: 'Total Incentivos', Valor: `$${totales.totalIncentivos.toLocaleString('es-ES', { minimumFractionDigits: 2 })}` },
      { Concepto: 'Total a Pagar', Valor: `$${totales.totalAPagar.toLocaleString('es-ES', { minimumFractionDigits: 2 })}` },
      { Concepto: '', Valor: '' },
      { Concepto: 'REGLAS DE INCENTIVO', Valor: '' },
      { Concepto: 'Bono 40%', Valor: '3 meses consecutivos con ventas >= $500' },
      { Concepto: 'Bono 20%', Valor: 'Algún mes con ventas < $500' }
    ];

    const wsResumen = XLSX.utils.json_to_sheet(datosResumen);
    wsResumen['!cols'] = [{ wch: 30 }, { wch: 25 }];
    XLSX.utils.book_append_sheet(wb, wsResumen, 'Resumen');

    // ========== HOJA 3: DESGLOSE POR VENDEDOR ==========
    const datosDesglose = [];
    
    resultados.forEach(resultado => {
      datosDesglose.push({
        'Vendedor': resultado.nombre,
        'ID': resultado.vendedorId,
        'Detalle': ''
      });
      
      datosDesglose.push({
        'Vendedor': '  Mes -3',
        'ID': '',
        'Detalle': `$${resultado.mes1.toLocaleString('es-ES', { minimumFractionDigits: 2 })}`
      });
      
      datosDesglose.push({
        'Vendedor': '  Mes -2',
        'ID': '',
        'Detalle': `$${resultado.mes2.toLocaleString('es-ES', { minimumFractionDigits: 2 })}`
      });
      
      datosDesglose.push({
        'Vendedor': '  Mes -1',
        'ID': '',
        'Detalle': `$${resultado.mes3.toLocaleString('es-ES', { minimumFractionDigits: 2 })}`
      });
      
      datosDesglose.push({
        'Vendedor': '  Mes Actual',
        'ID': '',
        'Detalle': `$${resultado.ventaMesActual.toLocaleString('es-ES', { minimumFractionDigits: 2 })}`
      });
      
      datosDesglose.push({
        'Vendedor': '  Cumple Regla',
        'ID': '',
        'Detalle': resultado.cumpleRegla ? 'SÍ ✓' : 'NO ✗'
      });
      
      datosDesglose.push({
        'Vendedor': '  Incentivo',
        'ID': '',
        'Detalle': `${resultado.porcentajeIncentivo}% = $${resultado.montoIncentivo.toLocaleString('es-ES', { minimumFractionDigits: 2 })}`
      });
      
      datosDesglose.push({
        'Vendedor': '  Total a Pagar',
        'ID': '',
        'Detalle': `$${resultado.totalAPagar.toLocaleString('es-ES', { minimumFractionDigits: 2 })}`
      });
      
      // Línea separadora
      datosDesglose.push({
        'Vendedor': '',
        'ID': '',
        'Detalle': ''
      });
    });

    const wsDesglose = XLSX.utils.json_to_sheet(datosDesglose);
    wsDesglose['!cols'] = [{ wch: 25 }, { wch: 12 }, { wch: 20 }];
    XLSX.utils.book_append_sheet(wb, wsDesglose, 'Desglose');

    // Generar nombre de archivo con fecha y hora
    const fecha = new Date();
    const nombreArchivo = `Incentivos_${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}_${String(fecha.getHours()).padStart(2, '0')}${String(fecha.getMinutes()).padStart(2, '0')}.xlsx`;

    // Descargar archivo
    XLSX.writeFile(wb, nombreArchivo);

    return {
      success: true,
      message: `Excel generado: ${nombreArchivo}`,
      fileName: nombreArchivo
    };

  } catch (error) {
    console.error('Error al exportar Excel:', error);
    return {
      success: false,
      error: 'Error al generar el archivo Excel',
      details: error.message
    };
  }
};

/**
 * Exporta solo el resumen simplificado (versión rápida)
 * 
 * @param {Array} resultados 
 */
export const exportarResumenRapido = (resultados) => {
  try {
    const wb = XLSX.utils.book_new();

    const datos = resultados.map((r, i) => ({
      '#': i + 1,
      'Vendedor': r.nombre,
      'ID': r.vendedorId,
      'Venta Actual': r.ventaMesActual,
      'Incentivo %': r.porcentajeIncentivo,
      'Incentivo $': r.montoIncentivo,
      'Total a Pagar': r.totalAPagar,
      'Estado': r.estado === 'BONO_40' ? 'BONO 40%' : 'BONO 20%'
    }));

    const ws = XLSX.utils.json_to_sheet(datos);
    ws['!cols'] = [
      { wch: 5 }, { wch: 25 }, { wch: 10 }, { wch: 12 },
      { wch: 12 }, { wch: 12 }, { wch: 12 }, { wch: 12 }
    ];

    XLSX.utils.book_append_sheet(wb, ws, 'Incentivos');

    const fecha = new Date();
    const nombreArchivo = `Incentivos_Resumen_${fecha.getTime()}.xlsx`;
    XLSX.writeFile(wb, nombreArchivo);

    return {
      success: true,
      fileName: nombreArchivo
    };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
};
