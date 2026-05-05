// Servicio para obtener ventas desde Supabase
import { supabase } from '../lib/supabaseClient';

export async function obtenerVentasSupabase(vendedorId = null) {
  let query = supabase.from('ventas').select('*');
  if (vendedorId) {
    query = query.eq('vendedor_id', vendedorId);
  }
  const { data, error } = await query;
  return { data, error };
}

export async function obtenerVentasConDetallesSupabase(vendedorId = null) {
  let query = supabase
    .from('ventas')
    .select('*, venta_detalle(*)');
  if (vendedorId) {
    query = query.eq('vendedor_id', vendedorId);
  }
  const { data, error } = await query;
  return { data, error };
}
