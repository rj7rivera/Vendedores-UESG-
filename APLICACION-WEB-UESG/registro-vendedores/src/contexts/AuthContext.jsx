// Context de Autenticación con Supabase

import { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { ROLES } from '../utils/constants';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState(null);

  useEffect(() => {
    // Obtener sesión inicial de Supabase
    const initializeAuth = async () => {
      try {
        // Obtener sesión actual
        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (error) throw error;
        
        if (session) {
          // Cargar perfil del usuario
          const { data: perfil, error: perfilError } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .single();
          
          if (perfilError) throw perfilError;
          
          setSession(session);
          setUser({
            id: perfil.id,
            email: perfil.email,
            nombre: `${perfil.nombres} ${perfil.apellidos}`,
            nombres: perfil.nombres,
            apellidos: perfil.apellidos,
            rol: perfil.rol,
            activo: perfil.activo,
            telefono: perfil.telefono || ''
          });
        }
      } catch (error) {
        console.error('Error al inicializar autenticación:', error.message);
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();

    // Escuchar cambios en la sesión
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('🔔 Auth event:', event);
      
      // NO hacer nada aquí para evitar conflictos con el login manual
      // El login() ya se encarga de setear el user y session
      if (event === 'SIGNED_OUT') {
        console.log('👋 Usuario cerró sesión');
        setSession(null);
        setUser(null);
      }
    });

    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  // Login con Supabase
  const login = async (email, password) => {
    try {
      console.log('🔐 Iniciando login...');
      setLoading(true);
      
      // Iniciar sesión con Supabase
      console.log('🔐 Llamando a signInWithPassword...');
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      console.log('🔐 Respuesta de signInWithPassword:', { hasData: !!data, error });

      if (error) throw error;

      // Obtener perfil del usuario
      console.log('🔐 Obteniendo perfil del usuario...');
      const { data: perfil, error: perfilError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .single();

      console.log('🔐 Perfil obtenido:', { perfil, perfilError });

      if (perfilError) throw perfilError;

      // Verificar que el usuario esté activo
      if (!perfil.activo) {
        throw new Error('Usuario inactivo. Contacte al administrador.');
      }

      console.log('✅ Login exitoso, seteando usuario...');
      
      setSession(data.session);
      setUser({
        id: perfil.id,
        email: perfil.email,
        nombre: `${perfil.nombres} ${perfil.apellidos}`,
        nombres: perfil.nombres,
        apellidos: perfil.apellidos,
        rol: perfil.rol,
        activo: perfil.activo,
        telefono: perfil.telefono || ''
      });

      console.log('✅ Usuario seteado correctamente');

      return { success: true, user: perfil };
    } catch (error) {
      console.error('❌ Error en login:', error.message);
      return { success: false, error: error.message };
    } finally {
      console.log('🔐 Finalizando login, setLoading(false)');
      setLoading(false);
    }
  };

  // Logout
  const logout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      
      setUser(null);
      setSession(null);
    } catch (error) {
      console.error('Error en logout:', error.message);
    }
  };

  const isVendedor = () => {
    return user?.rol === ROLES.VENDEDOR;
  };

  const isEncargado = () => {
    return user?.rol === ROLES.ENCARGADO;
  };

  const isAdministrador = () => {
    return user?.rol === ROLES.ADMINISTRADOR || user?.rol === 'ADMIN';
  };

  const value = {
    user,
    session,
    loading,
    login,
    logout,
    isVendedor,
    isEncargado,
    isAdministrador,
    isAuthenticated: !!user
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  return context;
};
