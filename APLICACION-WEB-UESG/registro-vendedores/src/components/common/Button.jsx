// Componente Button reutilizable

import styles from './Common.module.css';

export const Button = ({ 
  children, 
  variant = 'primary', 
  onClick, 
  disabled = false,
  type = 'button',
  className = '' 
}) => {
  const variantClass = styles[`button-${variant}`] || styles['button-primary'];
  
  return (
    <button
      type={type}
      className={`${styles.button} ${variantClass} ${className}`}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
};
