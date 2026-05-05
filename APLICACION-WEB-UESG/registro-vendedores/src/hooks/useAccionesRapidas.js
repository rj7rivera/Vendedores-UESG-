// Custom hook para acciones rápidas

import { MENSAJES } from '../utils/constants';

export const useAccionesRapidas = () => {
  const llamar = (telefono) => {
    if (!telefono) return;
    
    // En dispositivos móviles abre la app de teléfono
    // En desktop, muestra el número
    window.location.href = `tel:${telefono}`;
  };

  const enviarEmail = (correo, nombreCliente = '') => {
    if (!correo) return;
    
    const subject = encodeURIComponent('Consulta sobre venta');
    const body = encodeURIComponent(`Hola ${nombreCliente},\n\n`);
    
    window.location.href = `mailto:${correo}?subject=${subject}&body=${body}`;
  };

  const copiarDireccion = async (direccion) => {
    if (!direccion) return { success: false };
    
    try {
      await navigator.clipboard.writeText(direccion);
      return {
        success: true,
        message: MENSAJES.EXITO.DIRECCION_COPIADA
      };
    } catch (error) {
      console.error('Error al copiar:', error);
      return {
        success: false,
        message: 'No se pudo copiar la dirección'
      };
    }
  };

  return {
    llamar,
    enviarEmail,
    copiarDireccion
  };
};
