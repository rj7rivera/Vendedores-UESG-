// Servicio de exportación a Excel

import * as XLSX from 'xlsx';
import { formatDate, formatCurrency } from '../utils/formatters';
import { MESES } from '../utils/constants';

class ExcelService {
  toNumber(value) {
    if (value === null || value === undefined || value === '') return 0;
    if (typeof value === 'number') return Number.isNaN(value) ? 0 : value;
    const normalized = String(value).replace(/[^0-9.,-]/g, '').replace(',', '.');
    const parsed = parseFloat(normalized);
    return Number.isNaN(parsed) ? 0 : parsed;
  }

  getValorVenta(venta) {
    // Priorizar total si existe, luego valor
    const raw = venta.total ?? venta.valor ?? venta.subtotal ?? 0;
    return this.toNumber(raw);
  }

  generarExcel(ventas, mes, anio, vendedor = 'Todos') {
    if (ventas.length === 0) {
      throw new Error('No hay ventas para exportar');
    }

    // Preparar datos para Excel
    const datos = ventas.map(venta => ({
      'Vendedor': venta.vendedor.nombre,
      'Producto': venta.producto,
      'Valor': this.getValorVenta(venta),
      'Cliente': venta.cliente.nombre,
      'Dirección': venta.cliente.direccion,
      'Teléfono': venta.cliente.telefono,
      'Correo': venta.cliente.email,
      'Fecha': formatDate(venta.fecha),
      'Estado': venta.estado,
      'Tipo': venta.tipo === 'CLIENTE' ? 'C' : 'R',
      'Observación': venta.observacion || ''
    }));

    // Calcular total
    const total = ventas.reduce((sum, v) => sum + this.getValorVenta(v), 0);
    
    // Agregar fila de totales
    datos.push({
      'Vendedor': '',
      'Producto': 'TOTAL:',
      'Valor': total,
      'Cliente': '',
      'Dirección': '',
      'Teléfono': '',
      'Correo': '',
      'Fecha': '',
      'Estado': '',
      'Tipo': '',
      'Observación': ''
    });

    // Crear libro de Excel
    const ws = XLSX.utils.json_to_sheet(datos);

    // Configurar anchos de columna
    ws['!cols'] = [
      { wch: 20 }, // Vendedor
      { wch: 30 }, // Producto
      { wch: 15 }, // Valor
      { wch: 25 }, // Cliente
      { wch: 40 }, // Dirección
      { wch: 15 }, // Teléfono
      { wch: 30 }, // Correo
      { wch: 12 }, // Fecha
      { wch: 12 }, // Estado
      { wch: 8 },  // Tipo
      { wch: 50 }  // Observación
    ];

    // Aplicar formato a la columna de Valor
    const range = XLSX.utils.decode_range(ws['!ref']);
    for (let R = range.s.r + 1; R <= range.e.r; R++) {
      const cellAddress = XLSX.utils.encode_cell({ r: R, c: 2 }); // Columna C (Valor)
      if (ws[cellAddress] && typeof ws[cellAddress].v === 'number') {
        ws[cellAddress].z = '$#,##0.00';
      }
    }

    const wb = XLSX.utils.book_new();
    const mesNombre = MESES.find(m => m.value === mes)?.label || mes;
    const nombreHoja = `Ventas ${mesNombre} ${anio}`;
    
    XLSX.utils.book_append_sheet(wb, ws, nombreHoja.substring(0, 31)); // Max 31 caracteres

    // Generar nombre de archivo
    const vendedorNombre = vendedor === 'Todos' ? 'General' : vendedor.replace(/\s+/g, '_');
    const nombreArchivo = `ventas_${mesNombre}_${anio}_${vendedorNombre}.xlsx`;

    // Descargar archivo
    XLSX.writeFile(wb, nombreArchivo);

    return nombreArchivo;
  }

  exportarVentasMensuales(todasVentas, mes, anio, vendedorId = null) {
    // Filtrar por mes y año
    let ventasFiltradas = todasVentas.filter(v => {
      const fecha = new Date(v.fecha);
      return fecha.getMonth() + 1 === mes && fecha.getFullYear() === anio;
    });

    // Filtrar por vendedor si se especifica
    if (vendedorId && vendedorId !== 'todos') {
      ventasFiltradas = ventasFiltradas.filter(v => v.vendedor.id === vendedorId);
    }

    if (ventasFiltradas.length === 0) {
      throw new Error('No hay ventas en el período seleccionado');
    }

    const vendedorNombre = vendedorId && vendedorId !== 'todos' 
      ? ventasFiltradas[0].vendedor.nombre 
      : 'Todos';

    return this.generarExcel(ventasFiltradas, mes, anio, vendedorNombre);
  }
}

export default new ExcelService();
