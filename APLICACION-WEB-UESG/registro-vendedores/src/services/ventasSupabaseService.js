// Servicio de gestión de ventas con Supabase
import { supabase } from '../lib/supabaseClient';

export async function registrarVentaSupabase(ventaData) {
  // Mapeo de campos para la tabla ventas
  const venta = {
    vendedor_id: ventaData.vendedor_id,
    pedido_id: ventaData.pedido_id || null, // ✅ MEJORA: Vincular venta con pedido
    cliente_nombre: ventaData.cliente.nombre,
    cliente_direccion: ventaData.cliente.direccion,
    cliente_telefono: ventaData.cliente.telefono,
    cliente_email: ventaData.cliente.email,
    fecha: new Date().toISOString(),
    total: ventaData.total,
    observacion: ventaData.observacion,
    comprobante: ventaData.comprobante || null // base64 o null
  };

  const { data, error } = await supabase
    .from('ventas')
    .insert([venta])
    .select();

  return { data, error };
}

export async function registrarVentaDetalleSupabase(detalles, ventaId) {
  // detalles: array de { pedido_detalle_id, cantidad, precio_unitario }
  const detallesMapeados = detalles.map(d => ({
    venta_id: ventaId,
    pedido_detalle_id: d.pedido_detalle_id,
    cantidad: d.cantidad,
    precio_unitario: d.precio_unitario
  }));

  const { data, error } = await supabase
    .from('venta_detalle')
    .insert(detallesMapeados)
    .select();

  return { data, error };
}

export async function registrarMovimientoInventarioSupabase(movimiento) {
  // movimiento: { usuario_id, producto_id, tipo, cantidad, motivo }
  const mov = {
    usuario_id: movimiento.usuario_id,
    producto_id: movimiento.producto_id,
    tipo: movimiento.tipo,
    cantidad: movimiento.cantidad,
    motivo: movimiento.motivo || null,
    created_at: new Date().toISOString()
  };

  const { data, error } = await supabase
    .from('movimientos_inventario')
    .insert([mov])
    .select();

  return { data, error };
}
