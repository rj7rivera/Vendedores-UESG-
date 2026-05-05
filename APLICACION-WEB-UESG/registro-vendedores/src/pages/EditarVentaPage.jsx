// Página para editar venta existente

import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useVentas } from '../contexts/useVentas';
import { FormVenta } from '../components/forms/FormVenta';
import { Toast, Icon, LoadingSpinner } from '../components/common';
import styles from './FormPage.module.css';

export const EditarVentaPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { obtenerVenta, actualizarVenta, loading } = useVentas();
  const [venta, setVenta] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const ventaData = obtenerVenta(id);
    if (ventaData) {
      setVenta(ventaData);
    } else {
      setToast({ message: 'Venta no encontrada', type: 'error' });
      setTimeout(() => navigate(-1), 1500);
    }
  }, [id, obtenerVenta, navigate]);

  const handleSubmit = async (ventaData) => {
    const result = await actualizarVenta(id, ventaData);
    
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

  if (!venta) {
    return <LoadingSpinner message="Cargando venta..." />;
  }

  return (
    <div className={styles['form-page-container']}>
      <header className={styles['form-page-header']}>
        <div className={styles['form-page-header-left']}>
          <button className={styles['back-button']} onClick={handleBack}>
            <Icon name="arrow-left" size={20} />
          </button>
          <div>
            <h1 className={styles['form-page-title']}>Editar Venta</h1>
            <p className={styles['form-page-subtitle']}>Modifique los campos necesarios</p>
          </div>
        </div>
      </header>

      <div className={styles['form-page-content']}>
        <div className={styles['form-card']}>
          <FormVenta
            ventaInicial={venta}
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            loading={loading}
            modoEdicion={true}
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
