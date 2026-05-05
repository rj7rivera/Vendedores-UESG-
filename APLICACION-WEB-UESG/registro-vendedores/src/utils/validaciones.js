// Utilidades de validación

/**
 * Validar número de cédula ecuatoriana (10 dígitos)
 * @param {string} cedula - Número de cédula
 * @returns {boolean} - true si es válida
 */
export const validarCedula = (cedula) => {
  if (!cedula || typeof cedula !== 'string') return false;
  
  // Eliminar espacios y guiones
  const cedulaLimpia = cedula.replace(/[\s-]/g, '');
  
  // Debe tener exactamente 10 dígitos
  if (!/^\d{10}$/.test(cedulaLimpia)) return false;
  
  return true;
};

/**
 * Validar email
 * @param {string} email
 * @returns {boolean}
 */
export const validarEmail = (email) => {
  if (!email) return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validar teléfono ecuatoriano (10 dígitos)
 * @param {string} telefono
 * @returns {boolean}
 */
export const validarTelefono = (telefono) => {
  if (!telefono) return false;
  const telefonoLimpio = telefono.replace(/[\s-()]/g, '');
  return /^\d{10}$/.test(telefonoLimpio);
};

/**
 * Validar contraseña (mínimo 8 caracteres)
 * @param {string} password
 * @returns {boolean}
 */
export const validarPassword = (password) => {
  return password && password.length >= 8;
};
