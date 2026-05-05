// Página de Incentivos - Admin

import { IncentivosAdmin } from '../components/admin/IncentivosAdmin';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Button, Icon } from '../components/common';
import styles from './Dashboard.module.css';

export const IncentivosPage = () => {
  const navigate = useNavigate();
  const { logout, user } = useAuth();

  const handleLogout = () => {
    if (window.confirm('¿Cerrar sesión?')) {
      logout();
      navigate('/');
    }
  };

  return (
    <div className={styles['dashboard-container']}>
      {/* Header */}
      <header className={styles['dashboard-header']}>
        <div className={styles['dashboard-header-left']}>
          <h1 className={styles['dashboard-title']}>
            💰 Incentivos
          </h1>
          <div className={styles['dashboard-subtitle']}>
            <Icon name="user-check" size={14} />
            {user?.nombre || 'Administrador'}
          </div>
        </div>

        <div className={styles['dashboard-header-right']}>
          <Button
            variant="outline"
            onClick={() => navigate('/admin/dashboard')}
            style={{ gap: '0.5rem' }}
          >
            <Icon name="arrow-left" size={18} />
            Dashboard
          </Button>

          <Button
            variant="ghost"
            onClick={handleLogout}
            style={{ gap: '0.5rem' }}
          >
            <Icon name="log-out" size={18} />
            Cerrar sesión
          </Button>
        </div>
      </header>

      {/* Contenido */}
      <main>
        <IncentivosAdmin />
      </main>
    </div>
  );
};
