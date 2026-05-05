import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabaseClient';
import { obtenerVendedoresSupabase } from '../services/vendedoresService';
import { ROLES } from '../utils/constants';
import { Button, Icon, LogoApp, Loader } from '../components/common';
import styles from './LoginPage.module.css';

// Página de Login Premium - Estilo "Registros App"

export const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, user, login } = useAuth();

  // Obtener rol preseleccionado desde WelcomePage
  const preselectedRole = location.state?.role || null;
  const preselectedVendor = location.state?.vendedorId || '';

  // Estado del formulario
  const [selectedRole, setSelectedRole] = useState(preselectedRole || ROLES.ADMINISTRADOR);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  // Ahora vendedorId será el email del vendedor seleccionado
  const [vendedorId, setVendedorId] = useState(preselectedVendor);
  const [pin, setPin] = useState('');

  // Estado de UI
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);
  const [vendedores, setVendedores] = useState([]);

  // Detectar CapsLock
  const handleKeyDown = (e) => {
    if (e.getModifierState && e.getModifierState('CapsLock')) {
      setCapsLockOn(true);
    } else {
      setCapsLockOn(false);
    }
  };
  
  // Cargar vendedores desde Supabase cuando el rol seleccionado es VENDEDOR
  useEffect(() => {
    const cargarVendedores = async () => {
      if (selectedRole === ROLES.VENDEDOR) {
        const resultado = await obtenerVendedoresSupabase(['VENDEDOR']);
        if (resultado.success && resultado.data.length > 0) {
          setVendedores(resultado.data.filter(v => v.activo !== false));
        } else {
          setVendedores([]);
        }
      }
    };
    cargarVendedores();
  }, [selectedRole]);
  useEffect(() => {
    setError('');
  }, [email, password, vendedorId, pin, selectedRole]);

  // Validación de formulario
  const isFormValid = () => {
    if (selectedRole === ROLES.ADMINISTRADOR || selectedRole === ROLES.ENCARGADO) {
      return email.trim() !== '' && password.length >= 6;
    } else {
      return vendedorId.trim() !== '' && pin.length >= 8;
    }
  };

  // Manejar submit adaptado a login real con Supabase
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isFormValid()) {
      setError('Por favor completa todos los campos obligatorios');
      return;
    }
    setLoading(true);
    setError('');
    try {
      if (selectedRole === ROLES.ADMINISTRADOR || selectedRole === ROLES.ENCARGADO) {
        // Login real con Supabase para admin y encargado
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password
        });
        if (error) {
          console.log('Supabase login error:', error);
          setError(error.message || 'Credenciales inválidas');
          const form = document.querySelector(`.${styles['login-form']}`);
          if (form) {
            form.classList.add(styles['shake']);
            setTimeout(() => form.classList.remove(styles['shake']), 500);
          }
          setLoading(false);
          return;
        }
      } else {
        // Login real con contexto para vendedor
        const { success, error } = await login(vendedorId, pin);
        if (!success) {
          console.log('AuthContext login error:', error);
          setError(error || 'Credenciales inválidas');
          const form = document.querySelector(`.${styles['login-form']}`);
          if (form) {
            form.classList.add(styles['shake']);
            setTimeout(() => form.classList.remove(styles['shake']), 500);
          }
          setLoading(false);
          return;
        }
      }
      // Cargar perfil y rol
      const { data: { user } } = await supabase.auth.getUser();
      const { data: perfil } = await supabase
        .from('profiles')
        .select('id, email, rol')
        .eq('id', user.id)
        .single();
      // Redirección por rol
      if (perfil.rol === 'ADMIN') {
        navigate('/admin/dashboard', { replace: true });
      } else if (perfil.rol === 'ENCARGADO') {
        navigate('/encargado/dashboard', { replace: true });
      } else if (perfil.rol === 'VENDEDOR') {
        console.log('Perfil de vendedor:', perfil);
        navigate('/vendedor/dashboard', { replace: true });
      } else {
        setError('Rol no autorizado');
      }
    } catch (error) {
      setError('Error de conexión. Intenta nuevamente.');
      console.error('Error en login:', error);
    } finally {
      setLoading(false);
    }
  };

  // Manejar cambio de rol
  const handleRoleChange = (role) => {
    setSelectedRole(role);
    setError('');
    // Limpiar campos
    setEmail('');
    setPassword('');
    setVendedorId('');
    setPin('');
  };

  return (
    <div className={styles['login-container']}>
      <div className={styles['login-card']}>
        {/* Header con Logo */}
        <div className={styles['login-header']}>
          <LogoApp 
            mode="login"
            size="large"
            showText={true}
            showSubtitle={false}
            animated={true}
          />
          <p className={styles['login-subtitle']}>
            Ingresa tus credenciales para continuar
          </p>
        </div>

        {/* Selector de rol */}
        <div className={`${styles['role-badge-container']} ${styles['role-segmented']}`} role="tablist" aria-label="Seleccionar rol">
          <button
            type="button"
            role="tab"
            aria-pressed={selectedRole === ROLES.ADMINISTRADOR}
            tabIndex={0}
            className={`${styles['role-badge']} ${selectedRole === ROLES.ADMINISTRADOR ? styles.active : ''}`}
            onClick={() => handleRoleChange(ROLES.ADMINISTRADOR)}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleRoleChange(ROLES.ADMINISTRADOR); } }}
          >
            <Icon name="shield" size={16} />
            Administrador
          </button>
          <button
            type="button"
            role="tab"
            aria-pressed={selectedRole === ROLES.ENCARGADO}
            tabIndex={0}
            className={`${styles['role-badge']} ${selectedRole === ROLES.ENCARGADO ? styles.active : ''}`}
            onClick={() => handleRoleChange(ROLES.ENCARGADO)}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleRoleChange(ROLES.ENCARGADO); } }}
          >
            <Icon name="briefcase" size={16} />
            Encargado
          </button>
          <button
            type="button"
            role="tab"
            aria-pressed={selectedRole === ROLES.VENDEDOR}
            tabIndex={0}
            className={`${styles['role-badge']} ${selectedRole === ROLES.VENDEDOR ? styles.active : ''}`}
            onClick={() => handleRoleChange(ROLES.VENDEDOR)}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleRoleChange(ROLES.VENDEDOR); } }}
          >
            <Icon name="user" size={16} />
            Vendedor
          </button>
        </div>

        {/* Formulario */}
        <form className={styles['login-form']} onSubmit={handleSubmit}>
          {selectedRole === ROLES.ADMINISTRADOR || selectedRole === ROLES.ENCARGADO ? (
            <>
              {/* Email */}
              <div className={styles['form-group']}>
                <label htmlFor="email" className={styles['form-label']}>
                  Correo electrónico
                </label>
                <div className={styles['input-wrapper']}>
                  <Icon name="mail" size={20} className={styles['input-icon']} />
                  <input
                    id="email"
                    type="email"
                    className={styles['form-input']}
                    placeholder="admin@demo.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onKeyDown={handleKeyDown}
                    autoFocus
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div className={styles['form-group']}>
                <label htmlFor="password" className={styles['form-label']}>
                  Contraseña
                </label>
                <div className={styles['input-wrapper']}>
                  <Icon name="lock" size={20} className={styles['input-icon']} />
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    className={styles['form-input']}
                    placeholder="••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onKeyDown={handleKeyDown}
                    required
                  />
                  <button
                    type="button"
                    className={styles['password-toggle']}
                    onClick={() => setShowPassword(!showPassword)}
                    tabIndex={-1}
                  >
                    <Icon name={showPassword ? 'eye-off' : 'eye'} size={18} />
                  </button>
                </div>
                {capsLockOn && (
                  <div className={styles['caps-warning']}>
                    <Icon name="alert-circle" size={14} />
                    Mayúsculas activadas
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              {/* Vendedor ID */}
              <div className={styles['form-group']}>
                <label htmlFor="vendedor-id" className={styles['form-label']}>
                  ID de Vendedor
                </label>
                <div className={styles['input-wrapper']}>
                  <Icon name="user" size={20} className={styles['input-icon']} />
                  <select
                    id="vendedor-id"
                    className={styles['form-select']}
                    value={vendedorId}
                    onChange={(e) => setVendedorId(e.target.value)}
                    autoFocus
                    required
                  >
                    <option value="">Selecciona tu usuario</option>
                    {vendedores.map(v => (
                      <option key={v.id} value={v.email}>
                        {v.email} - {v.nombres || v.nombre} {v.apellidos || ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* PIN (opcional) */}
              <div className={styles['form-group']}>
                <label htmlFor="pin" className={styles['form-label']}>
                  PIN <span className={styles['optional-label']}>(opcional)</span>
                </label>
                <div className={styles['input-wrapper']}>
                  <Icon name="key" size={20} className={styles['input-icon']} />
                  <input
                    id="pin"
                    type={showPassword ? 'text' : 'password'}
                    className={styles['form-input']}
                    placeholder="••••••••"
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    minLength={8}
                    maxLength={32}
                    required
                  />
                  <button
                    type="button"
                    className={styles['password-toggle']}
                    onClick={() => setShowPassword(!showPassword)}
                    tabIndex={-1}
                  >
                    <Icon name={showPassword ? 'eye-off' : 'eye'} size={18} />
                  </button>
                </div>
              </div>
            </>
          )}

          {/* Error */}
          {error && (
            <div className={styles['error-message']}>
              <Icon name="alert-circle" size={16} />
              {error}
            </div>
          )}

          {/* Botón submit */}
          <Button
            type="submit"
            variant="primary"
            fullWidth
            disabled={!isFormValid() || loading}
            className={styles['submit-button']}
          >
            {loading ? (
              <>
                <span className={styles['spinner']}></span>
                Ingresando...
              </>
            ) : (
              <>
                <Icon name="log-in" size={20} />
                Entrar
              </>
            )}
          </Button>

          {/* Links */}
          <div className={styles['form-links']}>
            <button
              type="button"
              className={styles['link-button']}
              onClick={() => {
                if (selectedRole === ROLES.ADMINISTRADOR && isAuthenticated && user?.rol === ROLES.ADMINISTRADOR) {
                  navigate('/admin/dashboard');
                } else if (selectedRole === ROLES.VENDEDOR && isAuthenticated && user?.rol === ROLES.VENDEDOR) {
                  navigate('/vendedor/dashboard');
                } else {
                  navigate('/');
                }
              }}
            >
              <Icon name="arrow-left" size={16} />
              Volver
            </button>
            {selectedRole === ROLES.ADMINISTRADOR && (
              <button
                type="button"
                className={styles['link-button']}
                onClick={() => alert('Funcionalidad en desarrollo')}
              >
                ¿Olvidaste tu contraseña?
              </button>
            )}
          </div>
        </form>

        {/* Demo credentials hint */}
        <div className={styles['demo-hint']}>
          <p className={styles['demo-title']}>
            <Icon name="info" size={16} />
            Demo
          </p>
          <p className={styles['demo-text']}>
            {selectedRole === ROLES.ADMINISTRADOR ? (
              <>admin@demo.com / 123456</>
            ) : (
              <>Selecciona cualquier vendedor</>
            )}
          </p>
        </div>
      </div>

      {/* Loader durante autenticación */}
      <Loader 
        show={loading} 
        message={
          selectedRole === ROLES.ADMINISTRADOR
            ? 'Verificando credenciales de administrador...'
            : 'Autenticando vendedor...'
        }
        type="overlay"
      />
    </div>
  );
};
