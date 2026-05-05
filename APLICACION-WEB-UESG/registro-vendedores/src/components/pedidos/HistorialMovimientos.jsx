// Componente de Historial de Movimientos - Sistema UESG
// Muestra trazabilidad completa: ASIGNACION / REPOSICION / VENTA / DEVOLUCION

import { useState, useEffect } from 'react';
import { obtenerMovimientosPedido, obtenerResumenMovimientos } from '../../services/pedidosService';
import styles from './HistorialMovimientos.module.css';

const TIPOS_ICONS = {
  ASIGNACION: '📦',
  REPOSICION: '🔄',
  VENTA: '💰',
  DEVOLUCION: '↩️'
};

const TIPOS_LABELS = {
  ASIGNACION: 'Asignación Inicial',
  REPOSICION: 'Reposición',
  VENTA: 'Venta',
  DEVOLUCION: 'Devolución'
};

const TIPOS_COLORS = {
  ASIGNACION: '#0066CC',
  REPOSICION: '#00A651',
  VENTA: '#FF6B00',
  DEVOLUCION: '#999999'
};

const HistorialMovimientos = ({ idPedido, nombreVendedor }) => {
  const [movimientos, setMovimientos] = useState([]);
  const [resumen, setResumen] = useState(null);
  const [filtroTipo, setFiltroTipo] = useState('TODOS');
  const [loading, setLoading] = useState(true);

  const cargarMovimientos = () => {
    if (!idPedido) return;

    setLoading(true);
    try {
      const movs = obtenerMovimientosPedido(idPedido);
      const res = obtenerResumenMovimientos(idPedido);

      setMovimientos(movs);
      setResumen(res);
    } catch (error) {
      console.error('Error al cargar movimientos:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarMovimientos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idPedido]);

  const movimientosFiltrados = filtroTipo === 'TODOS'
    ? movimientos
    : movimientos.filter(m => m.tipoMovimiento === filtroTipo);

  const formatearFecha = (fecha) => {
    const date = new Date(fecha);
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return <div className={styles.loading}>Cargando historial...</div>;
  }

  if (!movimientos.length) {
    return (
      <div className={styles.vacio}>
        <p>📋 Sin movimientos registrados</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {/* Resumen */}
      {resumen && (
        <div className={styles.resumen}>
          <h3>📊 Resumen del Pedido - {nombreVendedor}</h3>
          <div className={styles.resumenGrid}>
            <div className={styles.resumenCard} style={{ borderColor: TIPOS_COLORS.ASIGNACION }}>
              <div className={styles.resumenIcono}>{TIPOS_ICONS.ASIGNACION}</div>
              <div className={styles.resumenValor}>{resumen.totalAsignaciones}</div>
              <div className={styles.resumenLabel}>Asignadas</div>
            </div>
            <div className={styles.resumenCard} style={{ borderColor: TIPOS_COLORS.REPOSICION }}>
              <div className={styles.resumenIcono}>{TIPOS_ICONS.REPOSICION}</div>
              <div className={styles.resumenValor}>{resumen.totalReposiciones}</div>
              <div className={styles.resumenLabel}>Reposiciones</div>
            </div>
            <div className={styles.resumenCard} style={{ borderColor: TIPOS_COLORS.VENTA }}>
              <div className={styles.resumenIcono}>{TIPOS_ICONS.VENTA}</div>
              <div className={styles.resumenValor}>{resumen.totalVentas}</div>
              <div className={styles.resumenLabel}>Vendidas</div>
            </div>
            <div className={styles.resumenCard} style={{ borderColor: TIPOS_COLORS.DEVOLUCION }}>
              <div className={styles.resumenIcono}>{TIPOS_ICONS.DEVOLUCION}</div>
              <div className={styles.resumenValor}>{resumen.totalDevoluciones}</div>
              <div className={styles.resumenLabel}>Devueltas</div>
            </div>
            <div className={styles.resumenCard} style={{ borderColor: '#333' }}>
              <div className={styles.resumenIcono}>📦</div>
              <div className={styles.resumenValor}>{resumen.sobrante}</div>
              <div className={styles.resumenLabel}>Sobrante</div>
            </div>
          </div>
        </div>
      )}

      {/* Filtros */}
      <div className={styles.filtros}>
        <button
          className={`${styles.filtroBtn} ${filtroTipo === 'TODOS' ? styles.activo : ''}`}
          onClick={() => setFiltroTipo('TODOS')}
        >
          Todos ({movimientos.length})
        </button>
        <button
          className={`${styles.filtroBtn} ${filtroTipo === 'ASIGNACION' ? styles.activo : ''}`}
          onClick={() => setFiltroTipo('ASIGNACION')}
          style={{ borderColor: TIPOS_COLORS.ASIGNACION }}
        >
          {TIPOS_ICONS.ASIGNACION} Asignaciones ({resumen?.movimientosPorTipo?.ASIGNACION || 0})
        </button>
        <button
          className={`${styles.filtroBtn} ${filtroTipo === 'REPOSICION' ? styles.activo : ''}`}
          onClick={() => setFiltroTipo('REPOSICION')}
          style={{ borderColor: TIPOS_COLORS.REPOSICION }}
        >
          {TIPOS_ICONS.REPOSICION} Reposiciones ({resumen?.movimientosPorTipo?.REPOSICION || 0})
        </button>
        <button
          className={`${styles.filtroBtn} ${filtroTipo === 'VENTA' ? styles.activo : ''}`}
          onClick={() => setFiltroTipo('VENTA')}
          style={{ borderColor: TIPOS_COLORS.VENTA }}
        >
          {TIPOS_ICONS.VENTA} Ventas ({resumen?.movimientosPorTipo?.VENTA || 0})
        </button>
        <button
          className={`${styles.filtroBtn} ${filtroTipo === 'DEVOLUCION' ? styles.activo : ''}`}
          onClick={() => setFiltroTipo('DEVOLUCION')}
          style={{ borderColor: TIPOS_COLORS.DEVOLUCION }}
        >
          {TIPOS_ICONS.DEVOLUCION} Devoluciones ({resumen?.movimientosPorTipo?.DEVOLUCION || 0})
        </button>
      </div>

      {/* Lista de movimientos */}
      <div className={styles.movimientos}>
        {movimientosFiltrados.map((mov, index) => (
          <div
            key={mov.idMovimiento || index}
            className={styles.movimientoCard}
            style={{ borderLeftColor: TIPOS_COLORS[mov.tipoMovimiento] }}
          >
            <div className={styles.movimientoHeader}>
              <div className={styles.movimientoTipo}>
                <span className={styles.movimientoIcono}>{TIPOS_ICONS[mov.tipoMovimiento]}</span>
                <span className={styles.movimientoLabel}>{TIPOS_LABELS[mov.tipoMovimiento]}</span>
              </div>
              <div className={styles.movimientoFecha}>{formatearFecha(mov.fecha)}</div>
            </div>
            <div className={styles.movimientoBody}>
              <div className={styles.movimientoProducto}>
                <strong>{mov.nombreProducto}</strong>
              </div>
              <div className={styles.movimientoCantidad}>
                Cantidad: <strong>{mov.cantidad}</strong> unidad{mov.cantidad !== 1 ? 'es' : ''}
              </div>
              {mov.metadatos?.stockAnterior !== undefined && (
                <div className={styles.movimientoDetalle}>
                  Stock: {mov.metadatos.stockAnterior} → {mov.metadatos.stockNuevo}
                </div>
              )}
              {mov.metadatos?.tipoCierre && (
                <div className={styles.movimientoDetalle}>
                  Cierre: {mov.metadatos.tipoCierre}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {movimientosFiltrados.length === 0 && (
        <div className={styles.vacio}>
          <p>No hay movimientos de tipo: {TIPOS_LABELS[filtroTipo]}</p>
        </div>
      )}
    </div>
  );
};

export default HistorialMovimientos;
