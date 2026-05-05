// Card de Producto - Mantiene estilo consistente con VentaCard

import PropTypes from 'prop-types';
import { Icon, Button } from '../common';
import styles from './ProductoCard.module.css';

export const ProductoCard = ({ producto, onClick, esVendedor = false, onAsignar, onEliminar }) => {
  // Calcular porcentajes
  const porcentajeAsignado = producto.stockTotal > 0 
    ? Math.round((producto.stockAsignado / producto.stockTotal) * 100) 
    : 0;

  const totalVendido = producto.asignaciones.reduce((sum, a) => sum + a.vendido, 0);
  const porcentajeVendido = producto.stockAsignado > 0
    ? Math.round((totalVendido / producto.stockAsignado) * 100)
    : 0;

  // Determinar estado visual
  const getEstadoClass = () => {
    if (producto.estado === 'AGOTADO') return styles.agotado;
    if (producto.stockDisponible < producto.stockTotal * 0.2) return styles.alerta;
    return styles.activo;
  };

  // Badge de estado
  const getBadge = () => {
    if (producto.estado === 'AGOTADO') {
      return <span className={`${styles.badge} ${styles.badgeAgotado}`}>AGOTADO</span>;
    }
    if (producto.stockDisponible < producto.stockTotal * 0.2) {
      return <span className={`${styles.badge} ${styles.badgeAlerta}`}>STOCK BAJO</span>;
    }
    return <span className={`${styles.badge} ${styles.badgeActivo}`}>ACTIVO</span>;
  };

  return (
    <div 
      className={`${styles.productoCard} ${getEstadoClass()}`}
      onClick={() => onClick && onClick(producto)}
    >
      {/* Header */}
      <div className={styles.productoCardHeader}>
        <div className={styles.nombreContainer}>
          <h3 className={styles.productoNombre}>{producto.nombre}</h3>
          {getBadge()}
        </div>
      </div>

      {/* Body */}
      <div className={styles.productoCardBody}>
        {esVendedor && producto.miAsignacion ? (
          // Vista para vendedor
          <>
            <div className={styles.infoRow}>
              <span className={styles.label}>
                <Icon name="package" size={14} />
                Asignado:
              </span>
              <span className={styles.value}>{producto.miAsignacion.cantidad} uds</span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.label}>
                <Icon name="trending-up" size={14} />
                Vendido:
              </span>
              <span className={styles.valueSuccess}>{producto.miAsignacion.vendido} uds</span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.label}>
                <Icon name="box" size={14} />
                Restante:
              </span>
              <span className={styles.valueWarning}>{producto.miAsignacion.restante} uds</span>
            </div>
          </>
        ) : (
          // Vista para administrador
          <>
            <div className={styles.stockGrid}>
              <div className={styles.stockItem}>
                <Icon name="layers" size={16} className={styles.stockIcon} />
                <span className={styles.stockLabel}>Total</span>
                <span className={styles.stockValue}>{producto.stockTotal}</span>
              </div>
              <div className={styles.stockItem}>
                <Icon name="users" size={16} className={styles.stockIcon} />
                <span className={styles.stockLabel}>Asignado</span>
                <span className={styles.stockValue}>{producto.stockAsignado}</span>
              </div>
              <div className={styles.stockItem}>
                <Icon name="package" size={16} className={styles.stockIcon} />
                <span className={styles.stockLabel}>Disponible</span>
                <span className={styles.stockValue}>{producto.stockDisponible}</span>
              </div>
            </div>

            {/* Barra de progreso */}
            <div className={styles.progressContainer}>
              <div className={styles.progressLabels}>
                <span className={styles.progressLabel}>Asignado</span>
                <span className={styles.progressPercent}>{porcentajeAsignado}%</span>
              </div>
              <div className={styles.progressBar}>
                <div 
                  className={styles.progressFill}
                  style={{ width: `${porcentajeAsignado}%` }}
                ></div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Footer */}
      <div className={styles.productoCardFooter}>
        <div className={styles.footerInfo}>
          <Icon name="users" size={14} />
          <span>{producto.asignaciones.length} vendedor(es)</span>
        </div>
        {!esVendedor && (
          <div className={styles.footerInfo}>
            <Icon name="trending-up" size={14} />
            <span>{totalVendido} vendidas ({porcentajeVendido}%)</span>
          </div>
        )}
      </div>

      {/* Acciones - Solo para administrador */}
      {!esVendedor && (onAsignar || onEliminar) && (
        <div className={styles.productoCardActions}>
          {onAsignar && (
            <Button
              variant="primary"
              onClick={(e) => {
                e.stopPropagation();
                onAsignar(producto);
              }}
              disabled={producto.stockDisponible === 0}
              className={styles.btnAsignar}
            >
              <Icon name="user-plus" size={16} />
              Asignar
            </Button>
          )}
          {onEliminar && (
            <Button
              variant="danger"
              onClick={(e) => {
                e.stopPropagation();
                onEliminar(producto);
              }}
              className={styles.btnEliminar}
            >
              <Icon name="trash-2" size={16} />
              Eliminar
            </Button>
          )}
        </div>
      )}
    </div>
  );
};

ProductoCard.propTypes = {
  producto: PropTypes.object.isRequired,
  onClick: PropTypes.func,
  esVendedor: PropTypes.bool,
  onAsignar: PropTypes.func,
  onEliminar: PropTypes.func
};

export default ProductoCard;
