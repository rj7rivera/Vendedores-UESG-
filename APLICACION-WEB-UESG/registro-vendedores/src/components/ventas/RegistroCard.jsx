// Card de Registro Mejorado - Diseño Profesional

import { Badge } from '../common';
import { Icon } from '../common';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { ESTADOS_VENTA } from '../../utils/constants';
import styles from './RegistroCard.module.css';

export const RegistroCard = ({ 
  venta, 
  onClick, 
  showVendedor = false,
  onMarcarVisto = null,
  canMarkAsViewed = false,
  onEditar = null,
  onEliminar = null,
  canEdit = false
}) => {
  const estadoClass = venta.estado === ESTADOS_VENTA.PENDIENTE 
    ? styles.pendiente 
    : styles.visto;

  const handleMarcarVisto = (e) => {
    e.stopPropagation();
    if (onMarcarVisto) {
      onMarcarVisto(venta.id);
    }
  };

  const handleEditar = (e) => {
    e.stopPropagation();
    if (onEditar) {
      onEditar(venta);
    }
  };

  const handleEliminar = (e) => {
    e.stopPropagation();
    if (onEliminar && window.confirm('¿Estás seguro de eliminar esta venta?')) {
      onEliminar(venta.id);
    }
  };

  return (
    <div 
      className={`${styles['registro-card']} ${estadoClass}`}
      onClick={() => onClick(venta)}
    >
      {/* Header */}
      <div className={styles['registro-header']}>
        <div className={styles['registro-header-left']}>
          <div className={styles['registro-meta']}>
            {showVendedor && (
              <span className={styles['registro-vendedor']} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <Icon name="user" size={14} />
                {venta.vendedor?.id ?? 'Sin vendedor'}
              </span>
            )}
            <span className={styles['registro-fecha']}>
              {formatDate(venta.fecha)}
            </span>
          </div>
          <h3 className={styles['registro-cliente']}>{venta.cliente?.nombre ?? 'Sin nombre'}</h3>
        </div>
        <div className={styles['registro-header-right']}>
          <Badge estado={venta.estado} />
        </div>
      </div>

      {/* Content */}
      <div className={styles['registro-content']}>
        <div className={styles['registro-details']}>
          <div className={styles['registro-detail-row']}>
            <span className={styles['registro-detail-icon']}>
              <Icon name="map-pin" size={16} />
            </span>
            <span className={styles['registro-detail-label']}>Dirección:</span>
            <span className={styles['registro-detail-value']}>{venta.cliente?.direccion ?? 'Sin dirección'}</span>
          </div>
          <div className={styles['registro-detail-row']}>
            <span className={styles['registro-detail-icon']}>
              <Icon name="phone" size={16} />
            </span>
            <span className={styles['registro-detail-label']}>Teléfono:</span>
            <span className={styles['registro-detail-value']}>{venta.cliente?.telefono ?? 'Sin teléfono'}</span>
          </div>
          <div className={styles['registro-detail-row']}>
            <span className={styles['registro-detail-icon']}>
              <Icon name="mail" size={16} />
            </span>
            <span className={styles['registro-detail-label']}>Email:</span>
            <span className={styles['registro-detail-value']}>{venta.cliente?.email ?? 'Sin email'}</span>
          </div>
        </div>

        <div className={styles['registro-valor-section']}>
          <span className={styles['registro-valor-label']}>Valor</span>
          <div className={styles['registro-valor']}>
            {formatCurrency(venta.total)}
          </div>
          <span className={styles['registro-tipo']}>
            {venta.tipo === 'CLIENTE' ? 'C' : 'R'}
          </span>
        </div>
      </div>

      {/* Footer */}
      <div className={styles['registro-footer']}>
        <div className={styles['registro-actions']}>
          {canMarkAsViewed && venta.estado === ESTADOS_VENTA.PENDIENTE && (
            <button 
              className={`${styles['registro-action-btn']} ${styles.primary}`}
              onClick={handleMarcarVisto}
              style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}
            >
              <Icon name="check" size={16} />
              Marcar visto
            </button>
          )}
          {canEdit && onEditar && (
            <button 
              className={`${styles['registro-action-btn']} ${styles.edit}`}
              onClick={handleEditar}
              style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}
            >
              <Icon name="edit" size={16} />
              Editar
            </button>
          )}
          {canEdit && onEliminar && (
            <button 
              className={`${styles['registro-action-btn']} ${styles.danger}`}
              onClick={handleEliminar}
              style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}
            >
              <Icon name="trash" size={16} />
              Eliminar
            </button>
          )}
        </div>
        <a 
          href="#" 
          className={styles['registro-ver-detalles']}
          onClick={(e) => {
            e.preventDefault();
            onClick(venta);
          }}
        >
          Ver detalles →
        </a>
      </div>
    </div>
  );
};
