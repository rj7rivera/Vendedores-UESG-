// Componente Toast para notificaciones

import { useEffect } from 'react';
import styles from './Common.module.css';

export const Toast = ({ message, type = 'success', onClose, duration = 3000 }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  const toastClass = styles[`toast-${type}`] || styles['toast-success'];

  return (
    <div className={`${styles.toast} ${toastClass}`}>
      {message}
    </div>
  );
};
