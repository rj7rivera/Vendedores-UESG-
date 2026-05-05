// Página de bienvenida y selección de rol - Diseño Profesional

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ROLES } from '../utils/constants';
import { obtenerVendedoresSupabase } from '../services/vendedoresService';
import { Button, Icon, LogoApp, InstallPWA } from '../components/common';
import styles from './WelcomePage.module.css';

export const WelcomePage = () => {
  const [selectedRole, setSelectedRole] = useState(null);
  const [selectedVendor, setSelectedVendor] = useState('');
  const [vendedores, setVendedores] = useState([]);
  const navigate = useNavigate();

  // Cargar vendedores desde Supabase
  useEffect(() => {
    const cargarVendedores = async () => {
      try {
        const resultado = await obtenerVendedoresSupabase();
        if (resultado.success) {
          setVendedores(resultado.data || []);
        } else {
          setVendedores([]);
        }
      } catch (error) {
        console.error('Error cargando vendedores:', error);
        setVendedores([]);
      }
    };
    cargarVendedores();
  }, []);

  const handleRoleSelect = (role) => {
    setSelectedRole(role);
    
    // Redirigir al login con rol preseleccionado
    navigate('/login', { state: { role } });
  };

  const handleVendorContinue = () => {
    if (selectedVendor) {
      // Redirigir al login con rol y vendedor preseleccionado
      navigate('/login', { state: { role: ROLES.VENDEDOR, vendedorId: selectedVendor } });
    }
  };

  return (
    <div className={styles['welcome-container']}>
      <div className={styles['welcome-card']}>
        <div className={styles['welcome-header']}>
          <LogoApp 
            mode="welcome"
            size="hero"
            showText={true}
            showSubtitle={true}
            animated={true}
          />
        </div>

        <div className={styles['role-selection']}>
          <div
            className={`${styles['role-card']} ${selectedRole === ROLES.ADMINISTRADOR ? styles.selected : ''}`}
            onClick={() => handleRoleSelect(ROLES.ADMINISTRADOR)}
          >
            <div className={styles['role-icon']}>
              <Icon name="shield" size={40} />
            </div>
            <h3 className={styles['role-title']}>Administrador</h3>
            <p className={styles['role-description']}>Acceso completo</p>
          </div>

          <div
            className={`${styles['role-card']} ${selectedRole === ROLES.ENCARGADO ? styles.selected : ''}`}
            onClick={() => handleRoleSelect(ROLES.ENCARGADO)}
          >
            <div className={styles['role-icon']}>
              <Icon name="briefcase" size={40} />
            </div>
            <h3 className={styles['role-title']}>Encargado</h3>
            <p className={styles['role-description']}>Supervisión operativa</p>
          </div>

          <div
            className={`${styles['role-card']} ${selectedRole === ROLES.VENDEDOR ? styles.selected : ''}`}
            onClick={() => handleRoleSelect(ROLES.VENDEDOR)}
          >
            <div className={styles['role-icon']}>
              <Icon name="user" size={40} />
            </div>
            <h3 className={styles['role-title']}>Vendedor</h3>
            <p className={styles['role-description']}>Ver mis ventas</p>
          </div>
        </div>

        {selectedRole === ROLES.VENDEDOR && (
          <div className={styles['vendor-selector']}>
            <label htmlFor="vendedor-select" className={styles['vendor-selector-label']}>
              ID de Vendedor
            </label>
            <select
              id="vendedor-select"
              value={selectedVendor}
              onChange={(e) => setSelectedVendor(e.target.value)}
            >
              <option value="">Selecciona tu ID</option>
              {vendedores.map(v => (
                <option key={v.id} value={v.id}>
                  {v.id} - {v.nombres || v.nombre} {v.apellidos || ''}
                </option>
              ))}
            </select>
            <div className={styles['continue-button']}>
              <Button
                variant="primary"
                onClick={handleVendorContinue}
                disabled={!selectedVendor}
              >
                Ingresar →
              </Button>
            </div>
          </div>
        )}

        {/* Botón de instalación PWA */}
        <div className={styles['install-section']}>
          <InstallPWA />
        </div>
      </div>
    </div>
  );
};
