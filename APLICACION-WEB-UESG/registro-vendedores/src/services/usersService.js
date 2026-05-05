// Servicio para gestión de usuarios - Método Directo
// Crea usuarios usando signUp y actualiza profiles automáticamente

import { supabase } from '../lib/supabaseClient';

/**
 * Crear usuario con rol - Método Alternativo sin Edge Functions
 * Usa signUp + inserción directa en profiles
 * 
 * @param {Object} payload - Datos del usuario
 * @param {string} payload.email - Email del usuario
 * @param {string} payload.password - Contraseña (min 8 caracteres)
 * @param {string} payload.nombres - Nombres
 * @param {string} payload.apellidos - Apellidos
 * @param {string} payload.rol - Rol: 'VENDEDOR', 'ENCARGADO' o 'ADMIN'
 * @param {string} [payload.telefono] - Teléfono
 * @param {string} [payload.direccion] - Dirección
 * @param {string} [payload.estado] - Estado
 * @param {boolean} [payload.activo] - Usuario activo/inactivo
 * @returns {Promise<{success: boolean, data?: Object, error?: string}>}
 */
export const crearUsuarioConRol = async (payload) => {
  try {
    console.log('📤 Creando usuario con método directo:', {
      ...payload,
      password: '***' // No loguear contraseña
    });

    // Validaciones básicas
    if (!payload.email || !payload.email.trim()) {
      return {
        success: false,
        error: 'El email es obligatorio'
      };
    }

    if (!payload.password || payload.password.length < 8) {
      return {
        success: false,
        error: 'La contraseña debe tener al menos 8 caracteres'
      };
    }

    if (!payload.nombres || !payload.nombres.trim()) {
      return {
        success: false,
        error: 'Los nombres son obligatorios'
      };
    }

    if (!payload.apellidos || !payload.apellidos.trim()) {
      return {
        success: false,
        error: 'Los apellidos son obligatorios'
      };
    }

    if (!payload.rol || !['VENDEDOR', 'ENCARGADO', 'ADMIN'].includes(payload.rol)) {
      return {
        success: false,
        error: 'El rol es obligatorio y debe ser válido (VENDEDOR, ENCARGADO o ADMIN)'
      };
    }

    const email = payload.email.trim().toLowerCase();

    // PASO 1: Crear usuario en Auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: email,
      password: payload.password,
      options: {
        data: {
          nombres: payload.nombres.trim(),
          apellidos: payload.apellidos.trim(),
          rol: payload.rol,
          telefono: payload.telefono?.trim() || null
        }
      }
    });

    if (authError) {
      console.error('❌ Error en Auth signUp:', authError);
      return {
        success: false,
        error: authError.message || 'Error al crear el usuario en Auth'
      };
    }

    if (!authData.user) {
      return {
        success: false,
        error: 'No se pudo crear el usuario'
      };
    }

    console.log('✅ Usuario creado en Auth:', authData.user.id);

    // PASO 2: Crear/actualizar perfil en profiles
    // Solo usar columnas que existen en la tabla
    const profileData = {
      id: authData.user.id,
      email: email,
      nombres: payload.nombres.trim(),
      apellidos: payload.apellidos.trim(),
      rol: payload.rol,
      activo: true, // activo es boolean
      estado: 'true', // estado es TEXT, no boolean
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    // Agregar campos opcionales solo si vienen en el payload
    if (payload.telefono?.trim()) {
      profileData.telefono = payload.telefono.trim();
    }
    
    if (payload.direccion?.trim()) {
      profileData.direccion = payload.direccion.trim();
    }

    const { data: profileResult, error: profileError } = await supabase
      .from('profiles')
      .upsert(profileData, { onConflict: 'id' })
      .select()
      .single();

    if (profileError) {
      console.error('❌ Error al crear perfil:', profileError);
      // Usuario creado en Auth pero falló profiles
      return {
        success: false,
        error: `Usuario creado en Auth pero error en perfil: ${profileError.message}`
      };
    }

    console.log('✅ Perfil creado exitosamente:', profileResult);

    return {
      success: true,
      data: {
        user: authData.user,
        profile: profileResult
      }
    };

  } catch (error) {
    console.error('❌ Error al crear usuario:', error);
    return {
      success: false,
      error: error.message || 'Error de conexión al crear el usuario'
    };
  }
};

/**
 * Obtener roles permitidos según el rol del usuario actual
 * ADMIN puede crear: VENDEDOR, ENCARGADO
 * ENCARGADO puede crear: VENDEDOR
 * 
 * @param {string} rolActual - Rol del usuario actual ('ADMIN' o 'ENCARGADO')
 * @returns {Array<{value: string, label: string}>}
 */
export const obtenerRolesPermitidos = (rolActual) => {
  if (rolActual === 'ADMIN' || rolActual === 'ADMINISTRADOR') {
    return [
      { value: 'VENDEDOR', label: 'VENDEDOR' },
      { value: 'ENCARGADO', label: 'ENCARGADO' }
    ];
  }
  
  if (rolActual === 'ENCARGADO') {
    return [
      { value: 'VENDEDOR', label: 'VENDEDOR' }
    ];
  }
  
  // Por defecto, solo VENDEDOR
  return [
    { value: 'VENDEDOR', label: 'VENDEDOR' }
  ];
};
