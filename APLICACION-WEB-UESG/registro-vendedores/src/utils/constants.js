// Constantes del sistema

export const ROLES = {
  VENDEDOR: 'VENDEDOR',
  ENCARGADO: 'ENCARGADO',
  ADMINISTRADOR: 'ADMIN', // Debe coincidir con el ENUM en Supabase
  ADMIN: 'ADMIN' // Alias para compatibilidad
};

export const ESTADOS_VENTA = {
  PENDIENTE: 'PENDIENTE',
  VISTO: 'VISTO'
};

export const TIPOS_VENTA = {
  CLIENTE: 'CLIENTE',
  R: 'R'
};

export const FORMATO_FECHA = 'DD/MM/YYYY';

export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
export const ALLOWED_FILE_TYPES = ['image/jpeg', 'image/jpg'];

export const MENSAJES = {
  EXITO: {
    VENTA_REGISTRADA: '✅ Venta registrada correctamente',
    VENTA_VALIDADA: '✅ Venta validada correctamente',
    EXCEL_GENERADO: '✅ Excel generado y descargado',
    DIRECCION_COPIADA: '✅ Dirección copiada al portapapeles'
  },
  ERROR: {
    CAMPOS_INCOMPLETOS: '⚠️ Complete todos los campos obligatorios',
    ARCHIVO_NO_JPG: '❌ Solo se permiten archivos JPG',
    ARCHIVO_MUY_GRANDE: '❌ El archivo no debe superar 5MB',
    EMAIL_INVALIDO: '❌ Ingrese un correo electrónico válido',
    VALOR_INVALIDO: '❌ El valor debe ser mayor a 0',
    NO_HAY_VENTAS: 'ℹ️ No hay ventas en el período seleccionado'
  }
};



export const MESES = [
  { value: 1, label: 'Enero' },
  { value: 2, label: 'Febrero' },
  { value: 3, label: 'Marzo' },
  { value: 4, label: 'Abril' },
  { value: 5, label: 'Mayo' },
  { value: 6, label: 'Junio' },
  { value: 7, label: 'Julio' },
  { value: 8, label: 'Agosto' },
  { value: 9, label: 'Septiembre' },
  { value: 10, label: 'Octubre' },
  { value: 11, label: 'Noviembre' },
  { value: 12, label: 'Diciembre' }
];
