// Loader Profesional - Sistema de Carga Global

import { useEffect, useState, useMemo } from 'react';
import PropTypes from 'prop-types';
import styles from './Loader.module.css';

/**
 * Loader - Componente de carga profesional y moderno
 * 
 * @param {boolean} show - Mostrar/ocultar loader
 * @param {string} message - Mensaje personalizado durante carga
 * @param {string} type - Tipo: 'splash' | 'overlay' | 'inline'
 * @param {boolean} fullScreen - Ocupar toda la pantalla
 */
export const Loader = ({ 
  show = false, 
  message = null,
  type = 'splash',
  fullScreen = true
}) => {
  const [isVisible, setIsVisible] = useState(show);
  const [isAnimating, setIsAnimating] = useState(false);
  const [messageIndex, setMessageIndex] = useState(0);

  // Mensajes rotativos profesionales
  const defaultMessages = useMemo(() => [
    'Cargando información...',
    'Preparando tu panel...',
    'Validando sesión...',
    'Configurando sistema...'
  ], []);

  // Determinar mensaje actual
  const currentMessage = message || defaultMessages[messageIndex];

  // Controlar visibilidad y animación
  useEffect(() => {
    if (show) {
      const visibleTimer = setTimeout(() => setIsVisible(true), 50);
      const animatingTimer = setTimeout(() => setIsAnimating(true), 100);
      
      return () => {
        clearTimeout(visibleTimer);
        clearTimeout(animatingTimer);
      };
    } else {
      const animatingTimer = setTimeout(() => setIsAnimating(false), 0);
      const visibleTimer = setTimeout(() => setIsVisible(false), 350);
      
      return () => {
        clearTimeout(animatingTimer);
        clearTimeout(visibleTimer);
      };
    }
  }, [show]);

  // Rotar mensajes automáticos
  useEffect(() => {
    if (!message && show) {
      const interval = setInterval(() => {
        setMessageIndex(prev => (prev + 1) % defaultMessages.length);
      }, 2500);

      return () => clearInterval(interval);
    }
    // Reset al desmontar o cambiar mensaje
    return () => setMessageIndex(0);
  }, [message, show, defaultMessages.length]);

  if (!isVisible) return null;

  const containerClasses = `
    ${styles.loaderContainer}
    ${styles[`type-${type}`]}
    ${fullScreen ? styles.fullScreen : ''}
    ${isAnimating ? styles.active : ''}
  `;

  return (
    <div className={containerClasses}>
      {/* Overlay con efecto blur */}
      <div className={styles.overlay}></div>

      {/* Contenido del loader */}
      <div className={styles.loaderContent}>
        
        {/* Logo con animación */}
        <div className={styles.logoWrapper}>
          <div className={styles.logoGlow}></div>
          <div className={styles.logoContainer}>
            <img 
              src="/LOGO.png"
              alt="UESG Logo"
              className={styles.logoImage}
              draggable="false"
            />
          </div>
        </div>

        {/* Texto del sistema */}
        <div className={styles.brandText}>
          <h1 className={styles.brandTitle}>UESG</h1>
          <p className={styles.brandSubtitle}>Control y gestión de ventas</p>
        </div>

        {/* Barra de progreso animada */}
        <div className={styles.progressContainer}>
          <div className={styles.progressBar}>
            <div className={styles.progressFill}></div>
          </div>
        </div>

        {/* Mensaje de carga */}
        {currentMessage && (
          <p className={styles.loadingMessage}>
            <span className={styles.messageText}>{currentMessage}</span>
          </p>
        )}

        {/* Indicador de puntos */}
        <div className={styles.dotsIndicator}>
          <span className={styles.dot}></span>
          <span className={styles.dot}></span>
          <span className={styles.dot}></span>
        </div>
      </div>
    </div>
  );
};

Loader.propTypes = {
  show: PropTypes.bool,
  message: PropTypes.string,
  type: PropTypes.oneOf(['splash', 'overlay', 'inline']),
  fullScreen: PropTypes.bool
};

export default Loader;
