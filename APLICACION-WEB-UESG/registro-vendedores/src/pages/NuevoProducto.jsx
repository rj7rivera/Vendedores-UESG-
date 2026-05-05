// Formulario de Nuevo Producto

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Button, Icon } from '../components/common';
import * as productosService from '../services/productosService';
import styles from './NuevoProducto.module.css';
import dashboardStyles from './Dashboard.module.css';

export const NuevoProducto = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  
  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
    stockTotal: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Limpiar error del campo
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validarFormulario = () => {
    const newErrors = {};

    if (!formData.nombre.trim()) {
      newErrors.nombre = 'El nombre es obligatorio';
    }

    const stock = parseInt(formData.stockTotal);
    if (!formData.stockTotal || isNaN(stock) || stock <= 0) {
      newErrors.stockTotal = 'Ingresa un stock válido mayor a 0';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validarFormulario()) {
      return;
    }

    setLoading(true);

    try {
      const producto = {
        nombre: formData.nombre.trim(),
        descripcion: formData.descripcion.trim(),
        stockTotal: parseInt(formData.stockTotal)
      };

      const result = productosService.guardarProducto(producto);

      if (result.success) {
        navigate('/admin/productos', {
          state: { toast: { message: '✅ Producto creado correctamente', type: 'success' } }
        });
      } else {
        setErrors({ general: result.error });
      }
    } catch {
      setErrors({ general: 'Error al guardar el producto' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={dashboardStyles['dashboard-container']}>
      {/* Header */}
      <header className={dashboardStyles['dashboard-header']}>
        <div className={dashboardStyles['dashboard-header-left']}>
          <h1 className={dashboardStyles['dashboard-title']}>
            📦 Nuevo Producto
          </h1>
          <div className={dashboardStyles['dashboard-subtitle']}>
            <Icon name="user-check" size={14} />
            {user?.nombre || 'Administrador'}
          </div>
        </div>

        <div className={dashboardStyles['dashboard-header-right']}>
          <Button
            variant="outline"
            onClick={() => navigate('/admin/productos')}
          >
            <Icon name="arrow-left" size={18} />
            Volver
          </Button>

          <Button
            variant="ghost"
            onClick={() => {
              if (window.confirm('¿Cerrar sesión?')) {
                logout();
                navigate('/');
              }
            }}
          >
            <Icon name="log-out" size={18} />
            Cerrar sesión
          </Button>
        </div>
      </header>

      {/* Formulario */}
      <div className={styles.formContainer}>
        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.formSection}>
            <h3 className={styles.sectionTitle}>Información del Producto</h3>

            <div className={styles.formGroup}>
              <label htmlFor="nombre" className={styles.label}>
                Nombre del Producto *
              </label>
              <input
                type="text"
                id="nombre"
                name="nombre"
                value={formData.nombre}
                onChange={handleChange}
                className={`${styles.input} ${errors.nombre ? styles.inputError : ''}`}
                placeholder="Ej: Camiseta UESG"
                autoFocus
              />
              {errors.nombre && (
                <span className={styles.errorText}>{errors.nombre}</span>
              )}
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="descripcion" className={styles.label}>
                Descripción (opcional)
              </label>
              <textarea
                id="descripcion"
                name="descripcion"
                value={formData.descripcion}
                onChange={handleChange}
                className={styles.textarea}
                placeholder="Descripción detallada del producto..."
                rows={4}
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="stockTotal" className={styles.label}>
                Stock Total *
              </label>
              <input
                type="number"
                id="stockTotal"
                name="stockTotal"
                value={formData.stockTotal}
                onChange={handleChange}
                className={`${styles.input} ${errors.stockTotal ? styles.inputError : ''}`}
                placeholder="Ej: 100"
                min="1"
              />
              {errors.stockTotal && (
                <span className={styles.errorText}>{errors.stockTotal}</span>
              )}
              <span className={styles.helpText}>
                Cantidad total de unidades disponibles
              </span>
            </div>
          </div>

          {errors.general && (
            <div className={styles.errorAlert}>
              <Icon name="alert-circle" size={18} />
              {errors.general}
            </div>
          )}

          <div className={styles.formActions}>
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/admin/productos')}
              disabled={loading}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className={styles.spinner}></span>
                  Guardando...
                </>
              ) : (
                <>
                  <Icon name="check" size={18} />
                  Crear Producto
                </>
              )}
            </Button>
          </div>
        </form>

        <div className={styles.infoPanel}>
          <div className={styles.infoCard}>
            <Icon name="info" size={24} />
            <h4>¿Cómo funciona?</h4>
            <ol>
              <li>Crea el producto con el stock total</li>
              <li>Asigna unidades a los vendedores</li>
              <li>Los vendedores solo pueden vender su stock asignado</li>
              <li>Al finalizar el mes, registra las devoluciones</li>
            </ol>
          </div>

          <div className={styles.infoCard}>
            <Icon name="check-circle" size={24} />
            <h4>Buenas prácticas</h4>
            <ul>
              <li>Usa nombres descriptivos y cortos</li>
              <li>Verifica el stock antes de crearlo</li>
              <li>Asigna stock de manera equitativa</li>
              <li>Registra devoluciones puntualmente</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NuevoProducto;
