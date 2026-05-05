// Demo Page - Loader Showcase (solo para desarrollo)

import { useState } from 'react';
import { Loader } from '../components/common/Loader';
import { Button } from '../components/common';

/**
 * Página de demostración del Loader
 * Solo para desarrollo - NO incluir en producción
 */
export const LoaderDemoPage = () => {
  const [showSplash, setShowSplash] = useState(false);
  const [showOverlay, setShowOverlay] = useState(false);
  const [showInline, setShowInline] = useState(false);

  const testSplash = () => {
    setShowSplash(true);
    setTimeout(() => setShowSplash(false), 3000);
  };

  const testOverlay = () => {
    setShowOverlay(true);
    setTimeout(() => setShowOverlay(false), 3000);
  };

  const testInline = () => {
    setShowInline(true);
    setTimeout(() => setShowInline(false), 3000);
  };

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: 'var(--bg-primary)',
      padding: '3rem',
      color: 'var(--text-primary)'
    }}>
      <h1 style={{ marginBottom: '2rem', textAlign: 'center' }}>
        🎨 Loader Showcase
      </h1>

      <div style={{ 
        display: 'flex', 
        flexDirection: 'column', 
        gap: '2rem',
        maxWidth: '800px',
        margin: '0 auto'
      }}>
        
        {/* Tipo Splash */}
        <div style={{ 
          background: 'var(--bg-secondary)', 
          padding: '2rem', 
          borderRadius: '1rem',
          border: '1px solid var(--border-color)'
        }}>
          <h2>Tipo: Splash (Fullscreen)</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>
            Pantalla completa con fondo sólido. Ideal para inicio de app.
          </p>
          <Button onClick={testSplash}>
            Probar Splash Loader
          </Button>
        </div>

        {/* Tipo Overlay */}
        <div style={{ 
          background: 'var(--bg-secondary)', 
          padding: '2rem', 
          borderRadius: '1rem',
          border: '1px solid var(--border-color)'
        }}>
          <h2>Tipo: Overlay</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>
            Overlay semitransparente sobre contenido. Ideal para operaciones.
          </p>
          <Button onClick={testOverlay}>
            Probar Overlay Loader
          </Button>
        </div>

        {/* Tipo Inline */}
        <div style={{ 
          background: 'var(--bg-secondary)', 
          padding: '2rem', 
          borderRadius: '1rem',
          border: '1px solid var(--border-color)',
          position: 'relative',
          minHeight: '300px'
        }}>
          <h2>Tipo: Inline</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>
            Loader contenido en sección específica.
          </p>
          <Button onClick={testInline}>
            Probar Inline Loader
          </Button>

          {showInline && (
            <Loader 
              show={true} 
              message="Cargando datos de esta sección..."
              type="inline"
              fullScreen={false}
            />
          )}
        </div>

      </div>

      {/* Loaders activos */}
      <Loader show={showSplash} message="Loader tipo Splash" type="splash" />
      <Loader show={showOverlay} message="Loader tipo Overlay" type="overlay" />
    </div>
  );
};

export default LoaderDemoPage;
