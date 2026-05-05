// Componente Loading Spinner

import styles from './Common.module.css';

export const LoadingSpinner = ({ message = 'Cargando...' }) => {
  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      justifyContent: 'center',
      padding: '2rem' 
    }}>
      <div className={styles['loading-spinner']}></div>
      {message && <p style={{ marginTop: '1rem', color: '#757575' }}>{message}</p>}
    </div>
  );
};
