// Modal de Asignación de Stock - Distribución a Vendedores

import { useState, useEffect, useMemo, useCallback } from 'react';
import PropTypes from 'prop-types';
import { Modal, Button, Icon } from '../common';
import { obtenerVendedoresSupabase } from '../../services/vendedoresService';
import styles from './AsignarStockModal.module.css';

export const AsignarStockModal = ({ 
  show, 
  onClose, 
  producto, 
  onAsignar 
}) => {
  const [tipoAsignacion, setTipoAsignacion] = useState('AUTO'); // AUTO | MANUAL
  const [vendedoresSeleccionados, setVendedoresSeleccionados] = useState([]);
  const [asignacionesManual, setAsignacionesManual] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [vendedores, setVendedores] = useState([]);

  // Cargar vendedores desde Supabase
  useEffect(() => {
    const cargarVendedores = async () => {
      try {
        const resultado = await obtenerVendedoresSupabase();
        if (resultado.success) {
          setVendedores(resultado.data || []);
        } else {
          setVendedores([]);
        }
      } catch (error) {
        console.error('Error cargando vendedores:', error);
        setVendedores([]);
      }
    };
    cargarVendedores();
  }, []);

  // Calcular distribución automática
  const calcularDistribucionAuto = useCallback(() => {
    if (vendedoresSeleccionados.length === 0) return {};

    const cantidadPorVendedor = Math.floor(
      producto.stockDisponible / vendedoresSeleccionados.length
    );
    const sobrante = producto.stockDisponible % vendedoresSeleccionados.length;

    const distribucion = {};
    vendedoresSeleccionados.forEach((id, index) => {
      // Asignar sobrante al primer vendedor
      distribucion[id] = cantidadPorVendedor + (index === 0 ? sobrante : 0);
    });

    return distribucion;
  }, [vendedoresSeleccionados, producto.stockDisponible]);

  // Actualizar distribución cuando cambia el tipo o vendedores
  useEffect(() => {
    if (tipoAsignacion === 'AUTO') {
      setAsignacionesManual(calcularDistribucionAuto());
    }
  }, [tipoAsignacion, calcularDistribucionAuto]);
  // Toggle vendedor seleccionado
  const toggleVendedor = (vendedorId) => {
    setVendedoresSeleccionados(prev => {
      if (prev.includes(vendedorId)) {
        // Remover
        const nuevos = prev.filter(id => id !== vendedorId);
        // Limpiar asignación manual
        const { [vendedorId]: _, ...resto } = asignacionesManual;
        setAsignacionesManual(resto);
        return nuevos;
      } else {
        // Agregar
        return [...prev, vendedorId];
      }
    });
    setError('');
  };

  // Cambiar cantidad manual
  const cambiarCantidadManual = (vendedorId, cantidad) => {
    const valor = parseInt(cantidad) || 0;
    setAsignacionesManual(prev => ({
      ...prev,
      [vendedorId]: valor
    }));
    setError('');
  };

  // Validar y calcular totales
  const totalAsignado = Object.values(asignacionesManual).reduce((sum, val) => sum + val, 0);
  const esValido = totalAsignado <= producto.stockDisponible && totalAsignado > 0;

  // Manejar asignación
  const handleAsignar = async () => {
    // Validar
    if (vendedoresSeleccionados.length === 0) {
      setError('Selecciona al menos un vendedor');
      return;
    }

    if (totalAsignado === 0) {
      setError('Debes asignar al menos 1 unidad');
      return;
    }

    if (totalAsignado > producto.stockDisponible) {
      setError(`Stock insuficiente. Disponible: ${producto.stockDisponible}`);
      return;
    }

    // Preparar asignaciones
    const asignaciones = vendedoresSeleccionados.map(vendedorId => {
      const vendedor = vendedores.find(v => v.id === vendedorId);
      return {
        vendedorId: vendedorId,
        vendedorNombre: `${vendedor.nombres || vendedor.nombre} ${vendedor.apellidos || ''}`.trim(),
        cantidad: asignacionesManual[vendedorId] || 0
      };
    }).filter(a => a.cantidad > 0);

    setLoading(true);
    setError('');

    try {
      await onAsignar(asignaciones, tipoAsignacion);
      onClose();
    } catch (err) {
      setError(err.message || 'Error al asignar stock');
    } finally {
      setLoading(false);
    }
  };

  // Reset al abrir/cerrar
  useEffect(() => {
    if (show) {
      setVendedoresSeleccionados([]);
      setAsignacionesManual({});
      setTipoAsignacion('AUTO');
      setError('');
    }
  }, [show]);

  return (
    <Modal
      show={show}
      onClose={onClose}
      title="Asignar Stock a Vendedores"
      maxWidth="700px"
    >
      <div className={styles.modalContent}>
        {/* Info del producto */}
        <div className={styles.productoInfo}>
          <h3>{producto.nombre}</h3>
          <div className={styles.stockInfo}>
            <span>Stock disponible: <strong>{producto.stockDisponible}</strong> unidades</span>
          </div>
        </div>

        {/* Tipo de asignación */}
        <div className={styles.tipoAsignacion}>
          <label className={styles.sectionLabel}>Tipo de distribución:</label>
          <div className={styles.tipoButtons}>
            <button
              type="button"
              className={`${styles.tipoBtn} ${tipoAsignacion === 'AUTO' ? styles.active : ''}`}
              onClick={() => setTipoAsignacion('AUTO')}
            >
              <Icon name="zap" size={18} />
              Automática (equitativa)
            </button>
            <button
              type="button"
              className={`${styles.tipoBtn} ${tipoAsignacion === 'MANUAL' ? styles.active : ''}`}
              onClick={() => setTipoAsignacion('MANUAL')}
            >
              <Icon name="edit-3" size={18} />
              Manual (personalizada)
            </button>
          </div>
        </div>

        {/* Lista de vendedores */}
        <div className={styles.vendedoresSection}>
          <label className={styles.sectionLabel}>
            Seleccionar vendedores: ({vendedoresSeleccionados.length})
          </label>
          <div className={styles.vendedoresList}>
            {vendedores.map(vendedor => {
              const isSelected = vendedoresSeleccionados.includes(vendedor.id);
              const cantidad = asignacionesManual[vendedor.id] || 0;
              const nombreCompleto = `${vendedor.nombres || vendedor.nombre} ${vendedor.apellidos || ''}`.trim();

              return (
                <div 
                  key={vendedor.id}
                  className={`${styles.vendedorItem} ${isSelected ? styles.selected : ''}`}
                >
                  <div className={styles.vendedorCheck}>
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleVendedor(vendedor.id)}
                      className={styles.checkbox}
                    />
                    <span className={styles.vendedorNombre}>
                      <Icon name="user" size={16} />
                      {nombreCompleto}
                    </span>
                  </div>

                  {isSelected && (
                    <div className={styles.cantidadInput}>
                      {tipoAsignacion === 'MANUAL' ? (
                        <input
                          type="number"
                          min="0"
                          max={producto.stockDisponible}
                          value={cantidad}
                          onChange={(e) => cambiarCantidadManual(vendedor.id, e.target.value)}
                          className={styles.input}
                          placeholder="Cantidad"
                        />
                      ) : (
                        <span className={styles.cantidadAuto}>{cantidad} uds</span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Resumen */}
        {vendedoresSeleccionados.length > 0 && (
          <div className={styles.resumen}>
            <div className={styles.resumenRow}>
              <span>Total a asignar:</span>
              <span className={styles.resumenValor}>{totalAsignado} uds</span>
            </div>
            <div className={styles.resumenRow}>
              <span>Restará disponible:</span>
              <span className={styles.resumenValor}>
                {producto.stockDisponible - totalAsignado} uds
              </span>
            </div>
            {!esValido && totalAsignado > producto.stockDisponible && (
              <div className={styles.alertaError}>
                <Icon name="alert-circle" size={16} />
                Excede el stock disponible
              </div>
            )}
          </div>
        )}

        {/* Error */}
        {error && (
          <div className={styles.error}>
            <Icon name="x-circle" size={18} />
            {error}
          </div>
        )}

        {/* Acciones */}
        <div className={styles.modalActions}>
          <Button
            variant="outline"
            onClick={onClose}
            disabled={loading}
          >
            Cancelar
          </Button>
          <Button
            onClick={handleAsignar}
            disabled={!esValido || loading || vendedoresSeleccionados.length === 0}
          >
            {loading ? (
              <>
                <span className={styles.spinner}></span>
                Asignando...
              </>
            ) : (
              <>
                <Icon name="check" size={18} />
                Asignar Stock
              </>
            )}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

AsignarStockModal.propTypes = {
  show: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  producto: PropTypes.object.isRequired,
  onAsignar: PropTypes.func.isRequired
};

export default AsignarStockModal;
