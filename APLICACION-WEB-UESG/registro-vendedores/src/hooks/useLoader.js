// Hook personalizado para controlar el Loader en operaciones asíncronas

import { useState, useCallback } from 'react';

/**
 * useLoader - Hook para gestionar estados de carga
 * 
 * @param {number} minDuration - Duración mínima del loader en ms (default: 500)
 * @returns {Object} { isLoading, message, showLoader, hideLoader, withLoader }
 * 
 * @example
 * const { isLoading, message, withLoader } = useLoader();
 * 
 * const handleSubmit = withLoader(
 *   async () => {
 *     await saveData();
 *   },
 *   'Guardando datos...'
 * );
 */
export const useLoader = (minDuration = 500) => {
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState(null);

  /**
   * Mostrar loader con mensaje opcional
   */
  const showLoader = useCallback((msg = null) => {
    setIsLoading(true);
    setMessage(msg);
  }, []);

  /**
   * Ocultar loader respetando duración mínima
   */
  const hideLoader = useCallback(async () => {
    await new Promise(resolve => setTimeout(resolve, minDuration));
    setIsLoading(false);
    setMessage(null);
  }, [minDuration]);

  /**
   * Wrapper para funciones asíncronas con loader automático
   * 
   * @param {Function} asyncFn - Función asíncrona a ejecutar
   * @param {string} loadingMessage - Mensaje durante la carga
   * @returns {Function} Función envuelta con manejo de loader
   */
  const withLoader = useCallback((asyncFn, loadingMessage = 'Cargando...') => {
    return async (...args) => {
      const startTime = Date.now();
      showLoader(loadingMessage);

      try {
        const result = await asyncFn(...args);
        
        // Asegurar duración mínima
        const elapsed = Date.now() - startTime;
        const remaining = Math.max(0, minDuration - elapsed);
        await new Promise(resolve => setTimeout(resolve, remaining));

        return result;
      } catch (error) {
        console.error('Error en operación con loader:', error);
        throw error;
      } finally {
        setIsLoading(false);
        setMessage(null);
      }
    };
  }, [showLoader, minDuration]);

  return {
    isLoading,
    message,
    showLoader,
    hideLoader,
    withLoader
  };
};

export default useLoader;
