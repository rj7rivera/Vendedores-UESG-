// Componente para instalar la PWA en dispositivos móviles

import { useState, useEffect, useMemo } from 'react';
import { Button, Icon, Modal } from './';
import styles from './InstallPWA.module.css';

export const InstallPWA = () => {
  // Detectar iOS y si está instalada (useMemo para cálculo inicial)
  const isIOS = useMemo(() => 
    /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream,
    []
  );
  
  const isInstalled = useMemo(() => 
    window.matchMedia('(display-mode: standalone)').matches 
      || window.navigator.standalone 
      || document.referrer.includes('android-app://'),
    []
  );

  // Estado inicial ya considera iOS
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showInstallButton, setShowInstallButton] = useState(!isInstalled && isIOS);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    // Si ya está instalada, no configurar listeners
    if (isInstalled) {
      return;
    }

    // Listener para el evento beforeinstallprompt (Android/Chrome)
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowInstallButton(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // Listener para cuando la app se instala
    const handleAppInstalled = () => {
      setShowInstallButton(false);
      console.log('✅ PWA instalada correctamente');
    };
    
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, [isInstalled]);

  const handleInstallClick = async () => {
    if (isIOS) {
      // En iOS mostrar instrucciones manuales
      setShowModal(true);
      return;
    }

    if (!deferredPrompt) {
      // Si no hay prompt disponible, mostrar instrucciones
      setShowModal(true);
      return;
    }

    // Mostrar el prompt de instalación nativo (Android/Chrome)
    deferredPrompt.prompt();
    
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === 'accepted') {
      console.log('✅ Usuario aceptó instalar la PWA');
      setShowInstallButton(false);
    } else {
      console.log('❌ Usuario rechazó instalar la PWA');
    }
    
    setDeferredPrompt(null);
  };

  // No mostrar nada si ya está instalado o no debe mostrarse
  if (isInstalled || !showInstallButton) {
    return null;
  }

  return (
    <>
      {/* Botón de instalación */}
      <Button
        variant="secondary"
        onClick={handleInstallClick}
        className={styles.installButton}
        icon="smartphone"
      >
        📱 Instalar App
      </Button>

      {/* Modal con instrucciones */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="📱 Instalar Registros App"
        className={styles.installModal}
      >
        <div className={styles.modalContent}>
          {isIOS ? (
            // Instrucciones para iOS Safari
            <div className={styles.instructions}>
              <div className={styles.instructionsHeader}>
                <Icon name="info" size={48} />
                <h3>Instrucciones para iOS</h3>
                <p>Safari no permite instalación automática</p>
              </div>

              <ol className={styles.stepsList}>
                <li>
                  <div className={styles.stepIcon}>1️⃣</div>
                  <div>
                    <strong>Toca el botón de compartir</strong>
                    <p>En la barra inferior de Safari (ícono de compartir ⬆️)</p>
                  </div>
                </li>
                <li>
                  <div className={styles.stepIcon}>2️⃣</div>
                  <div>
                    <strong>Selecciona "Añadir a pantalla de inicio"</strong>
                    <p>Desplázate hacia abajo en el menú</p>
                  </div>
                </li>
                <li>
                  <div className={styles.stepIcon}>3️⃣</div>
                  <div>
                    <strong>Confirma la instalación</strong>
                    <p>Toca "Añadir" en la esquina superior derecha</p>
                  </div>
                </li>
                <li>
                  <div className={styles.stepIcon}>✅</div>
                  <div>
                    <strong>¡Listo!</strong>
                    <p>El ícono aparecerá en tu pantalla de inicio</p>
                  </div>
                </li>
              </ol>

              <div className={styles.benefits}>
                <h4>✨ Beneficios de instalar:</h4>
                <ul>
                  <li>🚀 Acceso rápido desde tu pantalla de inicio</li>
                  <li>📱 Experiencia de app nativa</li>
                  <li>⚡ Mejor rendimiento</li>
                  <li>🔔 Notificaciones (próximamente)</li>
                </ul>
              </div>
            </div>
          ) : (
            // Instrucciones generales para otros navegadores
            <div className={styles.instructions}>
              <div className={styles.instructionsHeader}>
                <Icon name="smartphone" size={48} />
                <h3>Instalar aplicación</h3>
                <p>Convierte Registros App en una aplicación móvil</p>
              </div>

              <div className={styles.androidInstructions}>
                <h4>📱 Android (Chrome/Edge)</h4>
                <ol>
                  <li>Toca el menú (⋮) en la esquina superior derecha</li>
                  <li>Selecciona "Instalar aplicación" o "Añadir a pantalla de inicio"</li>
                  <li>Confirma la instalación</li>
                </ol>
              </div>

              <div className={styles.desktopInstructions}>
                <h4>💻 Escritorio (Chrome/Edge)</h4>
                <ol>
                  <li>Busca el ícono ➕ en la barra de direcciones</li>
                  <li>Click en "Instalar Registros App"</li>
                  <li>Confirma la instalación</li>
                </ol>
              </div>

              <div className={styles.benefits}>
                <h4>✨ Ventajas de la app instalada:</h4>
                <ul>
                  <li>🚀 Lanzamiento instantáneo</li>
                  <li>📱 Funciona como app nativa</li>
                  <li>⚡ Carga más rápida</li>
                  <li>💾 Funciona sin conexión (próximamente)</li>
                  <li>🔔 Recibe notificaciones</li>
                </ul>
              </div>
            </div>
          )}

          <div className={styles.modalActions}>
            <Button
              variant="secondary"
              onClick={() => setShowModal(false)}
            >
              Entendido
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default InstallPWA;
