// Custom hook para exportar Excel

import { useState } from 'react';
import excelService from '../services/excelService';
import { useVentas } from '../contexts/useVentas';
import { MENSAJES } from '../utils/constants';

export const useExportExcel = () => {
  const { ventas } = useVentas();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const exportarExcel = async (mes, anio, vendedorId = null) => {
    setLoading(true);
    setError(null);

    try {
      const nombreArchivo = excelService.exportarVentasMensuales(
        ventas,
        mes,
        anio,
        vendedorId
      );

      setLoading(false);
      return {
        success: true,
        message: MENSAJES.EXITO.EXCEL_GENERADO,
        fileName: nombreArchivo
      };
    } catch (err) {
      setError(err.message);
      setLoading(false);
      return {
        success: false,
        message: err.message === 'No hay ventas en el período seleccionado' 
          ? MENSAJES.ERROR.NO_HAY_VENTAS 
          : 'Error al generar Excel'
      };
    }
  };

  return {
    exportarExcel,
    loading,
    error
  };
};
