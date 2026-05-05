// Formulario para crear/editar vendedores

import { useState, useMemo } from 'react';
import { validarCedula } from '../../utils/validaciones';
import { obtenerRolesPermitidos } from '../../services/usersService';
import { useAuth } from '../../contexts/AuthContext';
import { Button, Icon } from '../common';
import styles from './VendedorForm.module.css';

const TIPOS_VENDEDOR = [
  { value: 'INTERNO', label: 'Interno' },
  { value: 'EXTERNO', label: 'Externo' },
  { value: 'FREELANCE', label: 'Freelance' }
];

export const VendedorForm = ({ 
  vendedorInicial = null, 
  onSubmit, 
  onLimpiar,
  loading = false 
}) => {
  const { user } = useAuth();
  
  // Obtener roles permitidos según el usuario actual
  const rolesPermitidos = useMemo(() => {
    return obtenerRolesPermitidos(user?.rol);
  }, [user?.rol]);
  // Inicializar datos
  const datosIniciales = useMemo(() => {
    if (vendedorInicial) {
      return {
        nombres: vendedorInicial.nombres || '',
        apellidos: vendedorInicial.apellidos || '',
        cedula: vendedorInicial.cedula || '',
        telefono: vendedorInicial.telefono || '',
        email: vendedorInicial.email || '',
        direccion: vendedorInicial.direccion || '',
        tipoVendedor: vendedorInicial.tipoVendedor || 'INTERNO',
        estado: vendedorInicial.estado !== undefined ? vendedorInicial.estado : true,
        activo: vendedorInicial.activo !== undefined ? vendedorInicial.activo : true,
        fechaIngreso: vendedorInicial.fechaIngreso || new Date().toISOString().split('T')[0],
        observaciones: vendedorInicial.observaciones || '',
        password: '' // No mostrar contraseña en edición
      };
    }
    return {
      nombres: '',
      apellidos: '',
      cedula: '',
      telefono: '',
      email: '',
      direccion: '',
      tipoVendedor: 'INTERNO',
      estado: true,
      activo: true,
      fechaIngreso: new Date().toISOString().split('T')[0],
      observaciones: '',
      password: '' // Contraseña para nuevos vendedores
    };
  }, [vendedorInicial]);

  const [formData, setFormData] = useState(datosIniciales);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  // Validar email
  const validarEmail = (email) => {
    if (!email) return true; // Email es opcional
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };

  // Validar teléfono
  const validarTelefono = (telefono) => {
    const limpiar = telefono.replace(/\D/g, '');
    return limpiar.length >= 7;
  };

  // Validar campo individual
  const validarCampo = (name, value) => {
    let error = '';

    switch (name) {
      case 'nombres':
        if (!value.trim()) error = 'Los nombres son obligatorios';
        else if (value.trim().length < 2) error = 'Mínimo 2 caracteres';
        break;
      
      case 'apellidos':
        if (!value.trim()) error = 'Los apellidos son obligatorios';
        else if (value.trim().length < 2) error = 'Mínimo 2 caracteres';
        break;
      
      case 'cedula':
        if (!value.trim()) error = 'La cédula es obligatoria';
        else if (!validarCedula(value)) error = 'Cédula debe tener 10 dígitos';
        break;
      
      case 'telefono':
        if (!value.trim()) error = 'El teléfono es obligatorio';
        else if (!validarTelefono(value)) error = 'Mínimo 7 dígitos';
        break;
      
      case 'email':
        if (!value.trim()) error = 'El email es obligatorio';
        else if (!validarEmail(value)) error = 'Email inválido';
        break;
      
      case 'password':
        if (!vendedorInicial && !value.trim()) {
          error = 'La contraseña es obligatoria para nuevos vendedores';
        } else if (value && value.length < 8) {
          error = 'La contraseña debe tener al menos 8 caracteres';
        }
        break;

      case 'rol':
        if (!value) error = 'El rol es obligatorio';
        break;
      
      default:
        break;
    }

    return error;
  };

  // Manejar cambios en inputs
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const newValue = type === 'checkbox' ? checked : value;

    setFormData(prev => ({
      ...prev,
      [name]: newValue
    }));

    // Validar si el campo ya fue tocado
    if (touched[name]) {
      const error = validarCampo(name, newValue);
      setErrors(prev => ({
        ...prev,
        [name]: error
      }));
    }
  };

  // Manejar blur (cuando sale del input)
  const handleBlur = (e) => {
    const { name, value } = e.target;
    
    setTouched(prev => ({
      ...prev,
      [name]: true
    }));

    const error = validarCampo(name, value);
    setErrors(prev => ({
      ...prev,
      [name]: error
    }));
  };

  // Validar formulario completo
  const validarFormulario = () => {
    const nuevosErrors = {};

    Object.keys(formData).forEach(key => {
      const error = validarCampo(key, formData[key]);
      if (error) nuevosErrors[key] = error;
    });

    setErrors(nuevosErrors);
    setTouched({
      nombres: true,
      apellidos: true,
      cedula: true,
      telefono: true,
      email: true
    });

    return Object.keys(nuevosErrors).length === 0;
  };

  // Enviar formulario
  const handleSubmit = (e) => {
    e.preventDefault();

    if (validarFormulario()) {
      onSubmit(formData);
    }
  };

  // Limpiar formulario
  const handleLimpiar = () => {
    setFormData(datosIniciales);
    setErrors({});
    setTouched({});
    if (onLimpiar) onLimpiar();
  };

  // Verificar si hay errores
  const tieneErrores = Object.values(errors).some(error => error !== '');

  return (
    <form className={styles['vendedor-form']} onSubmit={handleSubmit}>
      {/* Sección: Datos Personales */}
      <div className={styles['form-section']}>
        <h3 className={styles['section-title']}>
          <Icon name="user" size={20} />
          Datos Personales
        </h3>

        <div className={styles['form-grid']}>
          <div className={styles['form-group']}>
            <label className={styles['form-label']}>
              Nombres <span className={styles.required}>*</span>
            </label>
            <input
              type="text"
              name="nombres"
              value={formData.nombres}
              onChange={handleChange}
              onBlur={handleBlur}
              className={`${styles['form-input']} ${errors.nombres && touched.nombres ? styles.error : ''}`}
              placeholder="Ej: Juan Carlos"
              autoComplete="given-name"
            />
            {errors.nombres && touched.nombres && (
              <span className={styles['error-message']}>{errors.nombres}</span>
            )}
          </div>

          <div className={styles['form-group']}>
            <label className={styles['form-label']}>
              Apellidos <span className={styles.required}>*</span>
            </label>
            <input
              type="text"
              name="apellidos"
              value={formData.apellidos}
              onChange={handleChange}
              onBlur={handleBlur}
              className={`${styles['form-input']} ${errors.apellidos && touched.apellidos ? styles.error : ''}`}
              placeholder="Ej: Pérez Gómez"
              autoComplete="family-name"
            />
            {errors.apellidos && touched.apellidos && (
              <span className={styles['error-message']}>{errors.apellidos}</span>
            )}
          </div>

          <div className={styles['form-group']}>
            <label className={styles['form-label']}>
              Cédula <span className={styles.required}>*</span>
            </label>
            <input
              type="text"
              name="cedula"
              value={formData.cedula}
              onChange={handleChange}
              onBlur={handleBlur}
              className={`${styles['form-input']} ${errors.cedula && touched.cedula ? styles.error : ''}`}
              placeholder="10 dígitos"
              maxLength="10"
            />
            {errors.cedula && touched.cedula && (
              <span className={styles['error-message']}>{errors.cedula}</span>
            )}
          </div>

          <div className={styles['form-group']}>
            <label className={styles['form-label']}>
              Fecha de Ingreso
            </label>
            <input
              type="date"
              name="fechaIngreso"
              value={formData.fechaIngreso}
              onChange={handleChange}
              className={styles['form-input']}
            />
          </div>
        </div>
      </div>

      {/* Sección: Contacto */}
      <div className={styles['form-section']}>
        <h3 className={styles['section-title']}>
          <Icon name="phone" size={20} />
          Información de Contacto
        </h3>

        <div className={styles['form-grid']}>
          <div className={styles['form-group']}>
            <label className={styles['form-label']}>
              Teléfono <span className={styles.required}>*</span>
            </label>
            <input
              type="tel"
              name="telefono"
              value={formData.telefono}
              onChange={handleChange}
              onBlur={handleBlur}
              className={`${styles['form-input']} ${errors.telefono && touched.telefono ? styles.error : ''}`}
              placeholder="Ej: 0987654321"
              autoComplete="tel"
            />
            {errors.telefono && touched.telefono && (
              <span className={styles['error-message']}>{errors.telefono}</span>
            )}
          </div>

          <div className={styles['form-group']}>
            <label className={styles['form-label']}>
              Email <span className={styles.required}>*</span>
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              onBlur={handleBlur}
              className={`${styles['form-input']} ${errors.email && touched.email ? styles.error : ''}`}
              placeholder="Ej: vendedor@email.com"
              autoComplete="email"
              required
            />
            {errors.email && touched.email && (
              <span className={styles['error-message']}>{errors.email}</span>
            )}
          </div>


          {!vendedorInicial && (
            <>
              <div className={styles['form-group']}>
                <label className={styles['form-label']}>
                  Contraseña <span className={styles.required}>*</span>
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={`${styles['form-input']} ${errors.password && touched.password ? styles.error : ''}`}
                  placeholder="Mínimo 8 caracteres"
                  autoComplete="new-password"
                  minLength="8"
                  required
                />
                {errors.password && touched.password && (
                  <span className={styles['error-message']}>{errors.password}</span>
                )}
                <small className={styles['form-hint']}>
                  Esta contraseña permitirá al vendedor iniciar sesión en el sistema
                </small>
              </div>
              <div className={styles['form-group']}>
                <label className={styles['form-label']}>
                  Rol <span className={styles.required}>*</span>
                </label>
                <select
                  name="rol"
                  value={formData.rol || ''}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={`${styles['form-select']} ${errors.rol && touched.rol ? styles.error : ''}`}
                  required
                >
                  <option value="">Selecciona un rol</option>
                  {rolesPermitidos.map(rol => (
                    <option key={rol.value} value={rol.value}>
                      {rol.label}
                    </option>
                  ))}
                </select>
                {errors.rol && touched.rol && (
                  <span className={styles['error-message']}>{errors.rol}</span>
                )}
              </div>
            </>
          )}

          <div className={`${styles['form-group']} ${styles['full-width']}`}>
            <label className={styles['form-label']}>
              Dirección <span className={styles.optional}>(opcional)</span>
            </label>
            <input
              type="text"
              name="direccion"
              value={formData.direccion}
              onChange={handleChange}
              className={styles['form-input']}
              placeholder="Ej: Av. Principal 123 y Secundaria"
              autoComplete="street-address"
            />
          </div>
        </div>
      </div>

      {/* Sección: Estado y Tipo */}
      <div className={styles['form-section']}>
        <h3 className={styles['section-title']}>
          <Icon name="settings" size={20} />
          Configuración del Vendedor
        </h3>

        <div className={styles['form-grid']}>
          <div className={styles['form-group']}>
            <label className={styles['form-label']}>
              Tipo de Vendedor
            </label>
            <select
              name="tipoVendedor"
              value={formData.tipoVendedor}
              onChange={handleChange}
              className={styles['form-select']}
            >
              {TIPOS_VENDEDOR.map(tipo => (
                <option key={tipo.value} value={tipo.value}>
                  {tipo.label}
                </option>
              ))}
            </select>
          </div>

          <div className={styles['form-group']}>
            <label className={styles['form-label']}>Estado</label>
            <div className={styles['switch-container']}>
              <label className={styles.switch}>
                <input
                  type="checkbox"
                  name="estado"
                  checked={formData.estado}
                  onChange={handleChange}
                />
                <span className={styles.slider}></span>
              </label>
              <span className={styles['switch-label']}>
                {formData.estado ? 'Activo' : 'Inactivo'}
              </span>
            </div>
          </div>

          <div className={`${styles['form-group']} ${styles['full-width']}`}>
            <label className={styles['form-label']}>
              Observaciones <span className={styles.optional}>(opcional)</span>
            </label>
            <textarea
              name="observaciones"
              value={formData.observaciones}
              onChange={handleChange}
              className={styles['form-textarea']}
              rows="3"
              placeholder="Notas adicionales sobre el vendedor..."
            />
          </div>
        </div>
      </div>

      {/* Botones de acción */}
      <div className={styles['form-actions']}>
        <Button 
          type="button" 
          variant="secondary" 
          onClick={handleLimpiar}
        >
          <Icon name="x" size={18} />
          Limpiar
        </Button>
        <Button 
          type="submit" 
          variant="primary" 
          disabled={tieneErrores || loading}
        >
          <Icon name="save" size={18} />
          {vendedorInicial ? 'Actualizar Vendedor' : 'Guardar Vendedor'}
        </Button>
      </div>
    </form>
  );
};
