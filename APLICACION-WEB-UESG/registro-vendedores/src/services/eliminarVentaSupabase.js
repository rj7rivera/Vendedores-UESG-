// Servicio para eliminar ventas desde Supabase
import { supabase } from '../lib/supabaseClient';

export async function eliminarVentaSupabase(ventaId) {
  const { error } = await supabase.from('ventas').delete().eq('id', ventaId);
  return { error };
}
