// Componente Card de Venta

import { Badge } from '../common';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { ESTADOS_VENTA } from '../../utils/constants';
import styles from './VentaCard.module.css';

export const VentaCard = ({ venta, onClick, showVendedor = false }) => {
  const estadoClass = venta.estado === ESTADOS_VENTA.PENDIENTE 
    ? styles.pendiente 
    : styles.visto;

  return (
    <div 
      className={`${styles['venta-card']} ${estadoClass}`}
      onClick={() => onClick(venta)}
    >
      <div className={styles['venta-card-header']}>
        <h3 className={styles['venta-card-cliente']}>{venta.cliente.nombre}</h3>
        <Badge estado={venta.estado} />
      </div>

      <div className={styles['venta-card-body']}>
        <div className={styles['venta-card-row']}>
          <span className={styles['venta-card-label']}>Producto:</span>
          <span className={styles['venta-card-value']}>{venta.producto}</span>
        </div>

        <div className={styles['venta-card-row']}>
          <span className={styles['venta-card-label']}>Valor:</span>
          <span className={styles['venta-card-valor']}>
            {formatCurrency(venta.valor)}
          </span>
        </div>

        <div className={styles['venta-card-row']}>
          <span className={styles['venta-card-label']}>Tipo:</span>
          <span className={styles['venta-card-value']}>
            {venta.tipo === 'CLIENTE' ? 'Cliente' : 'R'}
          </span>
        </div>
      </div>

      <div className={styles['venta-card-footer']}>
        {showVendedor && (
          <div className={styles['venta-card-vendedor']}>
            <span>👤</span>
            <span>{venta.vendedor.nombre}</span>
          </div>
        )}
        <span>📅 {formatDate(venta.fecha)}</span>
      </div>
    </div>
  );
};
