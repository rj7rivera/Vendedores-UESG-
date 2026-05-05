// EJEMPLO: Cómo agregar botón de Logout a tus dashboards

import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Button, Icon } from '../components/common';

export const EjemploConLogout = () => {
  const navigate = useNavigate();
  const { logout, user } = useAuth();

  const handleLogout = () => {
    if (confirm('¿Estás seguro de que deseas cerrar sesión?')) {
      logout();
      navigate('/', { replace: true });
    }
  };

  return (
    <div>
      {/* Header con información del usuario y logout */}
      <header style={styles.header}>
        <div style={styles.userInfo}>
          <Icon name="user" size={20} />
          <span>
            {user?.nombre || 'Usuario'} {user?.apellidos || ''}
          </span>
          {user?.rol && (
            <span style={styles.badge}>
              {user.rol === 'ADMINISTRADOR' ? 'Admin' : 'Vendedor'}
            </span>
          )}
        </div>

        <Button
          variant="outline"
          onClick={handleLogout}
          style={styles.logoutButton}
        >
          <Icon name="log-out" size={18} />
          Cerrar sesión
        </Button>
      </header>

      {/* Contenido de tu dashboard */}
      <main>
        {/* Tu contenido aquí */}
      </main>
    </div>
  );
};

// Estilos inline de ejemplo (puedes usar CSS Modules)
const styles = {
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1rem 2rem',
    background: 'var(--bg-surface)',
    borderBottom: '1px solid var(--border-color)'
  },
  userInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    color: 'var(--text-primary)',
    fontSize: 'var(--font-body)'
  },
  badge: {
    padding: '0.25rem 0.75rem',
    background: 'var(--color-primary)',
    borderRadius: 'var(--radius-full)',
    fontSize: 'var(--font-tiny)',
    fontWeight: 'var(--weight-semibold)',
    textTransform: 'uppercase'
  },
  logoutButton: {
    gap: '0.5rem'
  }
};

// ============================================
// OPCIÓN 2: Solo botón de logout simple
// ============================================

export const LogoutButtonSimple = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <button onClick={handleLogout} className="logout-btn">
      <Icon name="log-out" size={18} />
      Salir
    </button>
  );
};

// ============================================
// OPCIÓN 3: Componente reutilizable Header
// ============================================

export const DashboardHeader = ({ title, children }) => {
  const navigate = useNavigate();
  const { logout, user } = useAuth();

  const handleLogout = () => {
    if (confirm('¿Cerrar sesión?')) {
      logout();
      navigate('/');
    }
  };

  return (
    <header className="dashboard-header">
      <div className="header-left">
        <h1>{title}</h1>
        <span className="user-badge">
          {user?.nombre} - {user?.rol}
        </span>
      </div>
      
      <div className="header-right">
        {children}
        <Button variant="ghost" onClick={handleLogout}>
          <Icon name="log-out" size={18} />
          Cerrar sesión
        </Button>
      </div>
    </header>
  );
};

// Uso:
// <DashboardHeader title="Mi Dashboard">
//   <Button>Otra acción</Button>
// </DashboardHeader>
