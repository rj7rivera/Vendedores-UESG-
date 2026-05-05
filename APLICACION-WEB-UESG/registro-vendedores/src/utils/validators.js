// Funciones de validación

import { MAX_FILE_SIZE, ALLOWED_FILE_TYPES } from './constants';

export const validateEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

export const validatePhone = (phone) => {
  const cleaned = phone.replace(/\D/g, '');
  return cleaned.length >= 7;
};

export const validateValue = (value) => {
  const num = parseFloat(value);
  return !isNaN(num) && num > 0;
};

export const validateFile = (file) => {
  if (!file) {
    return { valid: false, error: 'No se ha seleccionado ningún archivo' };
  }

  if (!ALLOWED_FILE_TYPES.includes(file.type)) {
    return { valid: false, error: 'Solo se permiten archivos JPG' };
  }

  if (file.size > MAX_FILE_SIZE) {
    return { valid: false, error: 'El archivo no debe superar 5MB' };
  }

  return { valid: true };
};

export const validateVenta = (venta) => {
  const errors = {};

  if (!venta.producto || venta.producto.trim() === '') {
    errors.producto = 'El producto es obligatorio';
  }

  if (!venta.valor || !validateValue(venta.valor)) {
    errors.valor = 'El valor debe ser mayor a 0';
  }

  if (!venta.cliente?.nombre || venta.cliente.nombre.trim() === '') {
    errors.clienteNombre = 'El nombre del cliente es obligatorio';
  }

  if (!venta.cliente?.direccion || venta.cliente.direccion.trim() === '') {
    errors.clienteDireccion = 'La dirección es obligatoria';
  }

  if (!venta.cliente?.telefono || !validatePhone(venta.cliente.telefono)) {
    errors.clienteTelefono = 'El teléfono debe tener al menos 7 dígitos';
  }

  if (!venta.cliente?.email || !validateEmail(venta.cliente.email)) {
    errors.clienteEmail = 'Ingrese un correo electrónico válido';
  }

  if (!venta.tipo) {
    errors.tipo = 'Seleccione un tipo de venta';
  }

  if (!venta.comprobante) {
    errors.comprobante = 'El comprobante es obligatorio';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors
  };
};
