// Configuración del cliente de Supabase
import { createClient } from '@supabase/supabase-js';

// Validar que las variables de entorno estén configuradas
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Error: Faltan credenciales de Supabase en .env');
  console.error('Configura VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY');
}

// Crear cliente de Supabase
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    storage: window.localStorage,
    storageKey: 'uesg-auth-token',
  },
  db: {
    schema: 'public'
  },
  global: {
    headers: {
      'x-app-name': 'UESG Ventas'
    }
  }
});

// DEBUG: imprimir configuración básica y envolver fetch REST para loguear URL/headers
try {
  console.log('[DEBUG supabase] VITE_SUPABASE_URL present:', !!supabaseUrl, 'VITE_SUPABASE_ANON_KEY present:', !!supabaseAnonKey);
  // envolver el fetch usado por el cliente REST de supabase para mostrar peticiones
  if (supabase && supabase.rest && typeof supabase.rest.fetch === 'function') {
    const origFetch = supabase.rest.fetch.bind(supabase.rest);
    supabase.rest.fetch = async (input, init) => {
      try {
        const url = (input && input.url) ? input.url : input;
        console.log('[DEBUG supabase.rest.fetch] Request URL:', url);
        if (init && init.headers) console.log('[DEBUG supabase.rest.fetch] Request headers:', init.headers);
      } catch (e) {
        console.warn('[DEBUG supabase] Error logging fetch args', e);
      }
      return origFetch(input, init);
    };
  } else {
    console.log('[DEBUG supabase] supabase.rest.fetch not found - no wrapper applied');
  }
} catch (err) {
  console.warn('[DEBUG supabase] Error setting up debug wrapper', err);
}

// Helper para verificar la conexión
export const testConnection = async () => {
  try {
    const { data, error } = await supabase.from('profiles').select('count');
    if (error) throw error;
    console.log('✅ Conexión a Supabase exitosa');
    return true;
  } catch (error) {
    console.error('❌ Error de conexión a Supabase:', error.message);
    return false;
  }
};

export default supabase;
