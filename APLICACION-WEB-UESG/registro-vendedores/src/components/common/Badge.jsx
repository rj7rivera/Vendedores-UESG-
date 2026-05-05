// Componente Badge para estados

import styles from './Common.module.css';
import { ESTADOS_VENTA } from '../../utils/constants';

export const Badge = ({ estado }) => {
  const badgeClass = estado === ESTADOS_VENTA.PENDIENTE 
    ? styles['badge-pendiente'] 
    : styles['badge-visto'];
  
  const icon = estado === ESTADOS_VENTA.PENDIENTE ? '🕒' : '✅';
  
  return (
    <span className={`${styles.badge} ${badgeClass}`}>
      {icon} {estado}
    </span>
  );
};
