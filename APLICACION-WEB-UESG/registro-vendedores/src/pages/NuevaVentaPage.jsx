// Página para crear nueva venta

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useVentas } from '../contexts/useVentas';
import { FormVenta } from '../components/forms/FormVenta';
import { Toast, Icon } from '../components/common';
import styles from './FormPage.module.css';

export const NuevaVentaPage = () => {
  const navigate = useNavigate();
  const { agregarVenta, loading } = useVentas();
  const [toast, setToast] = useState(null);

  const handleSubmit = async (ventaData) => {
    const result = await agregarVenta(ventaData);
    
    if (result.success) {
      setToast({ message: result.message, type: 'success' });
      
      setTimeout(() => {
        navigate(-1);
      }, 1500);
    } else {
      setToast({ message: result.message, type: 'error' });
    }
  };

  const handleCancel = () => {
    navigate(-1);
  };

  const handleBack = () => {
    navigate(-1);
  };

  return (
    <div className={styles['form-page-container']}>
      <header className={styles['form-page-header']}>
        <div className={styles['form-page-header-left']}>
          <button className={styles['back-button']} onClick={handleBack}>
            <Icon name="arrow-left" size={20} />
          </button>
          <div>
            <h1 className={styles['form-page-title']}>Registrar Nueva Venta</h1>
            <p className={styles['form-page-subtitle']}>Complete todos los campos obligatorios</p>
          </div>
        </div>
      </header>

      <div className={styles['form-page-content']}>
        <div className={styles['form-card']}>
          <FormVenta
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            loading={loading}
          />
        </div>
      </div>

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
};
