// Utilidad para exportar pedidos a Excel

import * as XLSX from 'xlsx';

/**
 * Exporta la lista de pedidos a un archivo Excel
 * @param {Array} pedidos - Lista de pedidos a exportar
 */
export const exportarPedidosExcel = (pedidos) => {
  if (!pedidos || pedidos.length === 0) {
    throw new Error('No hay pedidos para exportar');
  }

  // Preparar datos para la hoja de resumen
  const datosResumen = pedidos.map(pedido => ({
    'ID Pedido': pedido.idPedido,
    'Vendedor': pedido.nombreVendedor,
    'ID Vendedor': pedido.idVendedor,
    'Fecha Creación': new Date(pedido.fechaCreacion).toLocaleString('es-ES'),
    'Estado': pedido.estado,
    'Ciclo': pedido.ciclo,
    'Productos Distintos': pedido.totalProductosDistintos,
    'Total Unidades': pedido.totalItems,
    'Fecha Cierre': pedido.fechaCierre 
      ? new Date(pedido.fechaCierre).toLocaleString('es-ES') 
      : '—'
  }));

  // Preparar datos para la hoja de detalle (todos los productos de todos los pedidos)
  const datosDetalle = [];
  
  pedidos.forEach(pedido => {
    pedido.productos.forEach(producto => {
      datosDetalle.push({
        'ID Pedido': pedido.idPedido,
        'Vendedor': pedido.nombreVendedor,
        'ID Producto': producto.idProducto,
        'Producto': producto.nombreProducto,
        'Descripción': producto.descripcion || '—',
        'Cantidad': producto.cantidad,
        'Fecha Agregado': producto.fechaAgregado 
          ? new Date(producto.fechaAgregado).toLocaleString('es-ES')
          : '—'
      });
    });
  });

  // Crear libro de Excel
  const workbook = XLSX.utils.book_new();

  // Crear hoja de resumen
  const hojaResumen = XLSX.utils.json_to_sheet(datosResumen);
  
  // Ajustar anchos de columna (resumen)
  hojaResumen['!cols'] = [
    { wch: 30 }, // ID Pedido
    { wch: 25 }, // Vendedor
    { wch: 20 }, // ID Vendedor
    { wch: 20 }, // Fecha Creación
    { wch: 12 }, // Estado
    { wch: 12 }, // Ciclo
    { wch: 18 }, // Productos Distintos
    { wch: 15 }, // Total Unidades
    { wch: 20 }  // Fecha Cierre
  ];
  
  XLSX.utils.book_append_sheet(workbook, hojaResumen, 'Resumen de Pedidos');

  // Crear hoja de detalle (solo si hay productos)
  if (datosDetalle.length > 0) {
    const hojaDetalle = XLSX.utils.json_to_sheet(datosDetalle);
    
    // Ajustar anchos de columna (detalle)
    hojaDetalle['!cols'] = [
      { wch: 30 }, // ID Pedido
      { wch: 25 }, // Vendedor
      { wch: 15 }, // ID Producto
      { wch: 30 }, // Producto
      { wch: 40 }, // Descripción
      { wch: 12 }, // Cantidad
      { wch: 20 }  // Fecha Agregado
    ];
    
    XLSX.utils.book_append_sheet(workbook, hojaDetalle, 'Detalle de Productos');
  }

  // Generar nombre del archivo
  const fecha = new Date().toISOString().split('T')[0];
  const nombreArchivo = `UESG_Pedidos_${fecha}.xlsx`;

  // Descargar archivo
  XLSX.writeFile(workbook, nombreArchivo);
  
  return nombreArchivo;
};

/**
 * Exporta un pedido individual a Excel
 * @param {Object} pedido - Pedido a exportar
 */
export const exportarPedidoIndividualExcel = (pedido) => {
  if (!pedido) {
    throw new Error('No hay pedido para exportar');
  }

  // Información del pedido
  const infoPedido = [
    { Campo: 'ID Pedido', Valor: pedido.idPedido },
    { Campo: 'Vendedor', Valor: pedido.nombreVendedor },
    { Campo: 'ID Vendedor', Valor: pedido.idVendedor },
    { Campo: 'Fecha de Creación', Valor: new Date(pedido.fechaCreacion).toLocaleString('es-ES') },
    { Campo: 'Estado', Valor: pedido.estado },
    { Campo: 'Ciclo', Valor: pedido.ciclo },
    { Campo: 'Productos Distintos', Valor: pedido.totalProductosDistintos },
    { Campo: 'Total Unidades', Valor: pedido.totalItems }
  ];

  // Productos del pedido
  const productosData = pedido.productos.map(producto => ({
    'ID Producto': producto.idProducto,
    'Producto': producto.nombreProducto,
    'Descripción': producto.descripcion || '—',
    'Cantidad': producto.cantidad
  }));

  // Crear libro de Excel
  const workbook = XLSX.utils.book_new();

  // Hoja de información
  const hojaInfo = XLSX.utils.json_to_sheet(infoPedido);
  hojaInfo['!cols'] = [{ wch: 25 }, { wch: 40 }];
  XLSX.utils.book_append_sheet(workbook, hojaInfo, 'Información');

  // Hoja de productos
  if (productosData.length > 0) {
    const hojaProductos = XLSX.utils.json_to_sheet(productosData);
    hojaProductos['!cols'] = [
      { wch: 15 },
      { wch: 30 },
      { wch: 40 },
      { wch: 12 }
    ];
    XLSX.utils.book_append_sheet(workbook, hojaProductos, 'Productos');
  }

  // Generar nombre del archivo
  const nombreArchivo = `UESG_Pedido_${pedido.nombreVendedor}_${pedido.ciclo}.xlsx`;

  // Descargar archivo
  XLSX.writeFile(workbook, nombreArchivo);
  
  return nombreArchivo;
};

export default {
  exportarPedidosExcel,
  exportarPedidoIndividualExcel
};
