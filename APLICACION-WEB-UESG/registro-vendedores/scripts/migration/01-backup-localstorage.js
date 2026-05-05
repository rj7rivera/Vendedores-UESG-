// Script de backup de localStorage
// Ejecutar en consola del navegador (F12 > Console)

/**
 * Exporta todo el localStorage a un archivo JSON
 * Incluye metadata y timestamp
 */
const backupLocalStorage = () => {
  console.log('🔄 Iniciando backup de localStorage...');
  
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backup = {};
  
  // Capturar todas las keys de localStorage
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    try {
      const rawValue = localStorage.getItem(key);
      // Intentar parsear como JSON, si falla guardar como string
      try {
        backup[key] = JSON.parse(rawValue);
      } catch {
        backup[key] = rawValue;
      }
      console.log(`✅ Key capturada: ${key}`);
    } catch (error) {
      console.error(`❌ Error con key ${key}:`, error);
    }
  }
  
  // Metadata del backup
  const backupData = {
    timestamp,
    version: '1.0.0',
    browser: navigator.userAgent,
    keys: Object.keys(backup),
    totalKeys: Object.keys(backup).length,
    data: backup
  };
  
  // Estadísticas
  const stats = {
    vendedores: Array.isArray(backup['vendedores_sistema']) 
      ? backup['vendedores_sistema'].length 
      : 0,
    pedidos: Array.isArray(backup['uesg_pedidos']) 
      ? backup['uesg_pedidos'].length 
      : 0,
    ventas: Array.isArray(backup['ventas_data']) 
      ? backup['ventas_data'].length 
      : 0,
    productosMetadata: backup['uesg_productos_metadata'] 
      ? Object.keys(backup['uesg_productos_metadata']).length 
      : 0,
    authData: backup['auth_data'] ? 1 : 0
  };
  
  console.log('\n📊 Estadísticas del backup:');
  console.table(stats);
  
  // Exportar como JSON
  const blob = new Blob([JSON.stringify(backupData, null, 2)], {
    type: 'application/json'
  });
  
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `localstorage-backup-${timestamp}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  
  console.log(`\n✅ Backup completado: localstorage-backup-${timestamp}.json`);
  console.log(`📦 Total de keys: ${backupData.totalKeys}`);
  console.log('💾 Archivo descargado exitosamente');
  
  return backupData;
};

/**
 * Restaurar localStorage desde un backup
 * Usar solo si necesitas revertir la migración
 */
const restaurarLocalStorage = (backupData) => {
  console.log('🔄 Restaurando localStorage desde backup...');
  
  if (!backupData || !backupData.data) {
    console.error('❌ Formato de backup inválido');
    return;
  }
  
  let restaurados = 0;
  let errores = 0;
  
  Object.entries(backupData.data).forEach(([key, value]) => {
    try {
      const stringValue = typeof value === 'string' ? value : JSON.stringify(value);
      localStorage.setItem(key, stringValue);
      console.log(`✅ Restaurado: ${key}`);
      restaurados++;
    } catch (error) {
      console.error(`❌ Error restaurando ${key}:`, error);
      errores++;
    }
  });
  
  console.log(`\n✅ Restauración completada:`);
  console.log(`   - Restaurados: ${restaurados}`);
  console.log(`   - Errores: ${errores}`);
  
  return { restaurados, errores };
};

/**
 * Analizar datos para detectar problemas antes de migrar
 */
const analizarDatos = () => {
  console.log('🔍 Analizando datos de localStorage...\n');
  
  const vendedores = JSON.parse(localStorage.getItem('vendedores_sistema') || '[]');
  const pedidos = JSON.parse(localStorage.getItem('uesg_pedidos') || '[]');
  const ventas = JSON.parse(localStorage.getItem('ventas_data') || '[]');
  const productosMetadata = JSON.parse(localStorage.getItem('uesg_productos_metadata') || '{}');
  
  // Estadísticas básicas
  const estadisticas = {
    'Total Vendedores': vendedores.length,
    'Total Pedidos': pedidos.length,
    'Total Ventas': ventas.length,
    'Total Productos Metadata': Object.keys(productosMetadata).length
  };
  
  console.log('📊 Estadísticas Generales:');
  console.table(estadisticas);
  
  // Análisis de integridad
  console.log('\n🔍 Análisis de Integridad:\n');
  
  // 1. Vendedores con pedidos
  const vendedoresConPedidos = new Set(pedidos.map(p => p.idVendedor));
  const vendedoresSinPedidos = vendedores.filter(v => !vendedoresConPedidos.has(v.id));
  console.log(`✅ Vendedores con pedidos: ${vendedoresConPedidos.size}`);
  console.log(`⚠️  Vendedores SIN pedidos: ${vendedoresSinPedidos.length}`);
  
  if (vendedoresSinPedidos.length > 0) {
    console.log('   IDs sin pedidos:', vendedoresSinPedidos.map(v => v.id));
  }
  
  // 2. Pedidos sin vendedor
  const vendedoresIds = new Set(vendedores.map(v => v.id));
  const pedidosSinVendedor = pedidos.filter(p => !vendedoresIds.has(p.idVendedor));
  console.log(`${pedidosSinVendedor.length === 0 ? '✅' : '❌'} Pedidos sin vendedor: ${pedidosSinVendedor.length}`);
  
  if (pedidosSinVendedor.length > 0) {
    console.log('   Pedidos huérfanos:', pedidosSinVendedor.map(p => p.idPedido));
  }
  
  // 3. Cedulas duplicadas
  const cedulas = vendedores.map(v => v.cedula);
  const cedulasDuplicadas = cedulas.filter((c, i) => cedulas.indexOf(c) !== i);
  console.log(`${cedulasDuplicadas.length === 0 ? '✅' : '⚠️ '} Cédulas duplicadas: ${cedulasDuplicadas.length}`);
  
  if (cedulasDuplicadas.length > 0) {
    console.log('   Cédulas duplicadas:', [...new Set(cedulasDuplicadas)]);
  }
  
  // 4. Emails duplicados
  const emails = vendedores.filter(v => v.email).map(v => v.email);
  const emailsDuplicados = emails.filter((e, i) => emails.indexOf(e) !== i);
  console.log(`${emailsDuplicados.length === 0 ? '✅' : '⚠️ '} Emails duplicados: ${emailsDuplicados.length}`);
  
  // 5. Productos en pedidos sin descripción
  const productosSinDescripcion = pedidos.reduce((acc, pedido) => {
    if (pedido.productos) {
      const sinDesc = pedido.productos.filter(p => !p.descripcion);
      return acc + sinDesc.length;
    }
    return acc;
  }, 0);
  console.log(`${productosSinDescripcion === 0 ? '✅' : '⚠️ '} Productos sin descripción: ${productosSinDescripcion}`);
  
  // 6. Totales financieros
  const totalVentas = ventas.reduce((sum, v) => sum + (v.valor || v.total || 0), 0);
  console.log(`\n💰 Total de ventas: $${totalVentas.toFixed(2)}`);
  
  // 7. Análisis de estados
  const estadosPedidos = pedidos.reduce((acc, p) => {
    acc[p.estado || 'SIN_ESTADO'] = (acc[p.estado || 'SIN_ESTADO'] || 0) + 1;
    return acc;
  }, {});
  
  console.log('\n📊 Estados de Pedidos:');
  console.table(estadosPedidos);
  
  const estadosVentas = ventas.reduce((acc, v) => {
    acc[v.estado || 'SIN_ESTADO'] = (acc[v.estado || 'SIN_ESTADO'] || 0) + 1;
    return acc;
  }, {});
  
  console.log('📊 Estados de Ventas:');
  console.table(estadosVentas);
  
  // Recomendaciones
  console.log('\n💡 Recomendaciones:\n');
  
  if (pedidosSinVendedor.length > 0) {
    console.log('❌ CRÍTICO: Resolver pedidos sin vendedor antes de migrar');
  }
  
  if (cedulasDuplicadas.length > 0) {
    console.log('⚠️  ADVERTENCIA: Resolver cédulas duplicadas (constraint UNIQUE en Supabase)');
  }
  
  if (emailsDuplicados.length > 0) {
    console.log('⚠️  ADVERTENCIA: Resolver emails duplicados (requerido para auth)');
  }
  
  if (productosSinDescripcion > 0) {
    console.log('ℹ️  INFO: Productos sin descripción se migrarán con texto genérico');
  }
  
  console.log('\n✅ Análisis completado\n');
  
  return {
    estadisticas,
    integridad: {
      vendedoresSinPedidos: vendedoresSinPedidos.length,
      pedidosSinVendedor: pedidosSinVendedor.length,
      cedulasDuplicadas: cedulasDuplicadas.length,
      emailsDuplicados: emailsDuplicados.length,
      productosSinDescripcion
    },
    financiero: {
      totalVentas
    }
  };
};

/**
 * Limpiar localStorage (USAR CON PRECAUCIÓN)
 * Solo después de verificar que la migración fue exitosa
 */
const limpiarLocalStorage = () => {
  const confirmacion = confirm(
    '⚠️ ADVERTENCIA: Esto eliminará TODOS los datos de localStorage.\n\n' +
    '¿Estás seguro de que la migración a Supabase fue exitosa?\n\n' +
    'Se recomienda tener un backup antes de continuar.'
  );
  
  if (!confirmacion) {
    console.log('❌ Limpieza cancelada');
    return;
  }
  
  const confirmacion2 = confirm(
    '⚠️ ÚLTIMA ADVERTENCIA: Esta acción NO se puede deshacer.\n\n' +
    '¿Confirmas que tienes un backup y la migración fue exitosa?'
  );
  
  if (!confirmacion2) {
    console.log('❌ Limpieza cancelada');
    return;
  }
  
  console.log('🧹 Limpiando localStorage...');
  
  const keysEliminadas = [];
  
  // Eliminar keys específicas del sistema
  const keysASistema = [
    'vendedores_sistema',
    'uesg_pedidos',
    'ventas_data',
    'uesg_productos_metadata',
    'auth_data'
  ];
  
  keysASistema.forEach(key => {
    if (localStorage.getItem(key)) {
      localStorage.removeItem(key);
      keysEliminadas.push(key);
      console.log(`✅ Eliminado: ${key}`);
    }
  });
  
  console.log(`\n✅ Limpieza completada. Keys eliminadas: ${keysEliminadas.length}`);
  console.log('💡 localStorage ahora solo se usará para cache temporal');
  
  return keysEliminadas;
};

// Exportar funciones al scope global
window.backupLocalStorage = backupLocalStorage;
window.restaurarLocalStorage = restaurarLocalStorage;
window.analizarDatos = analizarDatos;
window.limpiarLocalStorage = limpiarLocalStorage;

// Mostrar ayuda
console.log(`
╔════════════════════════════════════════════════════════════════╗
║          🔧 HERRAMIENTAS DE MIGRACIÓN - localStorage          ║
╠════════════════════════════════════════════════════════════════╣
║                                                                ║
║  Funciones disponibles:                                        ║
║                                                                ║
║  1️⃣  backupLocalStorage()                                     ║
║      → Exporta todo localStorage a JSON                        ║
║      → Descarga archivo automáticamente                        ║
║      → Uso: backupLocalStorage()                               ║
║                                                                ║
║  2️⃣  analizarDatos()                                          ║
║      → Analiza integridad de datos                             ║
║      → Detecta duplicados e inconsistencias                    ║
║      → Uso: analizarDatos()                                    ║
║                                                                ║
║  3️⃣  restaurarLocalStorage(backupData)                        ║
║      → Restaura localStorage desde backup                      ║
║      → Uso: restaurarLocalStorage(miBackup)                    ║
║                                                                ║
║  4️⃣  limpiarLocalStorage()                                    ║
║      → ELIMINA datos de localStorage (con confirmación)        ║
║      → Uso: limpiarLocalStorage()                              ║
║                                                                ║
║  📖 Documentación completa:                                    ║
║      → SUPABASE_MIGRATION_PLAN.md                              ║
║                                                                ║
╚════════════════════════════════════════════════════════════════╝

💡 Comando recomendado para empezar:

   backupLocalStorage()

`);

// Ejecutar automáticamente (opcional, comentar si no se desea)
// backupLocalStorage();
