// Listar vendedores activos para el select del login
export const listarVendedoresParaLogin = async () => {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, nombres, apellidos, email, rol, estado')
    .eq('rol', 'VENDEDOR')
    .eq('estado', true);
  return { data, error };
};
/**
 * Actualizar vendedor existente en profiles
 */
export const actualizarVendedorSupabase = async (id, datosVendedor) => {
  try {
    const { nombres, apellidos, telefono, direccion, rol, estado, activo } = datosVendedor;
    const { data, error } = await supabase
      .from('profiles')
      .update({
        nombres,
        apellidos,
        telefono,
        direccion,
        rol,
        estado,
        activo,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return {
      success: true,
      data
    };
  } catch (error) {
    console.error('Error al actualizar vendedor:', error);
    return {
      success: false,
      error: error.message
    };
  }
};
// Servicio de Vendedores con Supabase

import { supabase } from '../lib/supabaseClient';

/**
 * Obtener todos los vendedores
 */
export const obtenerVendedoresSupabase = async (roles = ['VENDEDOR']) => {
  try {
    console.log('🔵 [obtenerVendedoresSupabase] Iniciando. Roles:', roles);

    // Utilizar .in para traer perfiles que coincidan con cualquiera de los roles solicitados
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .in('rol', roles)
      .order('created_at', { ascending: false });

    console.log('🔵 [obtenerVendedoresSupabase] Respuesta:', {
      totalVendedores: data?.length,
      data,
      error
    });

    if (error) throw error;

    // Filtrar por estado: true, 'true' o 'ACTIVO' (acepta booleano y texto)
    const filtrados = (data || []).filter(v =>
      v.estado === true || v.estado === 'true' || v.estado === 'ACTIVO' || v.activo === true || v.activo === 'true'
    );
    return {
      success: true,
      data: filtrados
    };
  } catch (error) {
    console.error('❌ [obtenerVendedoresSupabase] Error:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

// Sanitización y validación de email
function limpiarYValidarEmail(email) {
  let limpio = (email ?? '')
    .trim()
    .replace(/['"]/g, '')
    .replace(/\s+/g, '')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .toLowerCase();
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const esValido = regex.test(limpio);
  console.log('Email enviado a signUp:', JSON.stringify(limpio), 'Valido:', esValido);
  return { limpio, esValido };
}

/**
 * Crear nuevo usuario en Supabase Auth y asegurar fila en profiles
 */
export const crearVendedorSupabase = async (datosVendedor) => {
  try {
    console.log(' Iniciando creación de usuario (Auth + profiles):', datosVendedor);
    const {
      nombres,
      apellidos,
      telefono,
      email,
      password,
      rol = 'VENDEDOR',
      direccion = '',
      estado = true
    } = datosVendedor;

    // Sanitizar y validar email
    const { limpio: emailLimpio, esValido } = limpiarYValidarEmail(email);
    if (!nombres || !apellidos || !emailLimpio || !password || !rol) {
      throw new Error('Todos los campos son obligatorios (incluyendo rol)');
    }
    if (!esValido) {
      throw new Error('Correo electrónico inválido');
    }
    if (typeof password !== 'string' || password.length < 8) {
      throw new Error('La contraseña debe tener al menos 8 caracteres');
    }
    // TODO: Rol ENCARGADO eliminado temporalmente
    if (!['VENDEDOR', 'ADMIN'].includes(rol)) {
      throw new Error('El rol es obligatorio y debe ser válido (VENDEDOR o ADMIN)');
    }

    // 1. Crear usuario en Auth con metadata SOLO OBLIGATORIA Y VÁLIDA
    const metadata = {
      rol,
      nombres,
      apellidos
    };
    // Solo agrega cedula, telefono, direccion, estado si existen y no son null/undefined
    if (datosVendedor.cedula) metadata.cedula = datosVendedor.cedula;
    if (telefono) metadata.telefono = telefono;
    if (direccion) metadata.direccion = direccion;
    if (estado) metadata.estado = typeof estado === 'string' ? estado : (estado ? 'ACTIVO' : 'INACTIVO');

    // Email limpio y seguro para signUp
    const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
      email: emailLimpio,
      password,
      options: {
        data: metadata
      }
    });
    if (signUpError) {
      console.error(' Detalle de error en supabase.auth.signUp:', signUpError, 'Email enviado:', JSON.stringify(emailLimpio));
      throw signUpError;
    }
    const user = signUpData.user || signUpData;
    if (!user || !user.id) throw new Error('No se pudo obtener el ID del usuario creado');

    // 2. Esperar trigger, si no existe fila en profiles, hacer upsert
    await new Promise(res => setTimeout(res, 1000));
    const { data: perfil } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();
    if (!perfil) {
      const { error: upsertError } = await supabase
        .from('profiles')
        .upsert({
          id: user.id,
          email: emailLimpio,
          nombres,
          apellidos,
          telefono,
          rol,
          direccion,
          estado
        });
      if (upsertError) throw upsertError;
    }
    return {
      success: true,
      data: { id: user.id, email: emailLimpio, nombres, apellidos, telefono, rol }
    };
  } catch (error) {
    console.error(' Error al crear usuario:', error);
    if (error && error.message) {
      alert('Error Supabase: ' + error.message);
    } else {
      alert('Error Supabase: ' + JSON.stringify(error));
    }
    return {
      success: false,
      error: error.message
    };
  }
};

/**
 * Eliminar (desactivar) vendedor
 */
export const eliminarVendedorSupabase = async (id) => {
  try {
    // No eliminamos físicamente, solo desactivamos
    const { data, error } = await supabase
      .from('profiles')
      .update({ activo: false })
      .eq('id', id)
      .eq('rol', 'VENDEDOR')
      .select()
      .single();

    if (error) throw error;

    return {
      success: true,
      data
    };
  } catch (error) {
    console.error('Error al eliminar vendedor:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

/**
 * Obtener vendedor por ID
 */
export const obtenerVendedorPorId = async (id) => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;

    return {
      success: true,
      data
    };
  } catch (error) {
    console.error('Error al obtener vendedor:', error);
    return {
      success: false,
      error: error.message
    };
  }
};
