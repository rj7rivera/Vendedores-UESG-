import { useEffect, useState } from 'react';

export function InstallPWAButton() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallClick = () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then(() => setDeferredPrompt(null));
    }
  };

  if (!deferredPrompt) return null;

  return (
    <button onClick={handleInstallClick} style={{ position: 'fixed', bottom: 20, right: 20, zIndex: 1000, background: '#2563EB', color: 'white', border: 'none', borderRadius: 8, padding: '12px 20px', fontSize: 16, boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }}>
      Instalar Aplicación
    </button>
  );
}
