// Componente Logo de la Aplicación - Reutilizable

import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import styles from './LogoApp.module.css';

/**
 * LogoApp - Componente reutilizable del logo oficial de Registros App
 * 
 * @param {string} mode - Modo de visualización: 'header' | 'splash' | 'login' | 'welcome'
 * @param {string} size - Tamaño: 'small' | 'medium' | 'large' | 'hero'
 * @param {boolean} showText - Mostrar texto "Registros App"
 * @param {boolean} showSubtitle - Mostrar subtítulo
 * @param {boolean} animated - Activar animación de entrada
 * @param {string} className - Clases CSS adicionales
 */
export const LogoApp = ({ 
  mode = 'header',
  size = 'medium',
  showText = true,
  showSubtitle = false,
  animated = true,
  className = ''
}) => {
  const [isVisible, setIsVisible] = useState(!animated);

  useEffect(() => {
    if (animated) {
      // Activar animación después de un pequeño delay
      const timer = setTimeout(() => setIsVisible(true), 100);
      return () => clearTimeout(timer);
    }
  }, [animated]);

  const sizeClasses = {
    small: styles.sizeSmall,
    medium: styles.sizeMedium,
    large: styles.sizeLarge,
    hero: styles.sizeHero
  };

  const modeClasses = {
    header: styles.modeHeader,
    splash: styles.modeSplash,
    login: styles.modeLogin,
    welcome: styles.modeWelcome
  };

  return (
    <div 
      className={`
        ${styles.logoContainer} 
        ${sizeClasses[size]} 
        ${modeClasses[mode]}
        ${isVisible ? styles.visible : ''}
        ${className}
      `}
    >
      {/* Logo Real */}
      <div className={styles.logoIcon}>
        <div className={styles.logoGlow}>
          <img 
            src="/LOGO.png"
            alt="Registros App Logo"
            className={styles.logoImage}
          />
        </div>
      </div>

      {/* Texto del logo */}
      {showText && (
        <div className={styles.logoText}>
          <h1 className={styles.logoTitle}>UESG</h1>
          {showSubtitle && (
            <p className={styles.logoSubtitle}>Control y gestión de ventas</p>
          )}
        </div>
      )}
    </div>
  );
};

LogoApp.propTypes = {
  mode: PropTypes.oneOf(['header', 'splash', 'login', 'welcome']),
  size: PropTypes.oneOf(['small', 'medium', 'large', 'hero']),
  showText: PropTypes.bool,
  showSubtitle: PropTypes.bool,
  animated: PropTypes.bool,
  className: PropTypes.string
};

export default LogoApp;
