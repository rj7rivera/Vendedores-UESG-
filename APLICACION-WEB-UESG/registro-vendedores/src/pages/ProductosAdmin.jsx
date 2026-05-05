// Página de Gestión de Productos - Administrador

import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Button, LoadingSpinner, EmptyState, Toast, Icon, Modal, LogoApp } from '../components/common';
import { ProductoCard } from '../components/productos/ProductoCard';
import { AsignarStockModal } from '../components/productos/AsignarStockModal';
import * as productosService from '../services/productosService';
import dashboardStyles from './Dashboard.module.css';
import styles from './ProductosAdmin.module.css';

export const ProductosAdmin = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();
  
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [filtroActivo, setFiltroActivo] = useState('todos');
  const [busqueda, setBusqueda] = useState('');
  const [productoSeleccionado, setProductoSeleccionado] = useState(null);
  const [showAsignarModal, setShowAsignarModal] = useState(false);
  const [showDetalleModal, setShowDetalleModal] = useState(false);
  const [stats, setStats] = useState(null);

  // Cargar productos
  const cargarProductos = useCallback(() => {
    setLoading(true);
    try {
      const data = productosService.obtenerProductos();
      setProductos(data);
      
      const estadisticas = productosService.obtenerEstadisticasProductos();
      setStats(estadisticas);
    } catch (error) {
      console.error('Error al cargar productos:', error);
      setToast({ message: 'Error al cargar productos', type: 'error' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    cargarProductos();
  }, [cargarProductos]);

  // Filtrar productos
  const productosFiltrados = productos.filter(producto => {
    // Filtro por estado
    let pasaFiltro = true;
    switch (filtroActivo) {
      case 'activos':
        pasaFiltro = producto.estado === 'ACTIVO';
        break;
      case 'agotados':
        pasaFiltro = producto.estado === 'AGOTADO';
        break;
      case 'alerta':
        pasaFiltro = producto.stockDisponible < producto.stockTotal * 0.2 && producto.estado !== 'AGOTADO';
        break;
      default:
        pasaFiltro = true;
    }

    // Búsqueda
    if (busqueda.trim() && pasaFiltro) {
      const busquedaLower = busqueda.toLowerCase();
      pasaFiltro = producto.nombre.toLowerCase().includes(busquedaLower) ||
                   (producto.descripcion && producto.descripcion.toLowerCase().includes(busquedaLower));
    }

    return pasaFiltro;
  });

  // Manejar asignación de stock
  const handleAsignar = async (asignaciones, tipoAsignacion) => {
    const result = productosService.asignarStock(
      productoSeleccionado.id,
      asignaciones,
      tipoAsignacion
    );

    if (result.success) {
      setToast({ 
        message: `✅ ${result.message}`, 
        type: 'success' 
      });
      cargarProductos();
      setShowAsignarModal(false);
    } else {
      throw new Error(result.error);
    }
  };

  // Abrir modal de asignación
  const abrirAsignarStock = (producto) => {
    if (producto.stockDisponible === 0) {
      setToast({ 
        message: 'No hay stock disponible para asignar', 
        type: 'warning' 
      });
      return;
    }
    setProductoSeleccionado(producto);
    setShowAsignarModal(true);
  };

  // Ver detalle del producto
  const verDetalle = (producto) => {
    setProductoSeleccionado(producto);
    setShowDetalleModal(true);
  };

  // Eliminar producto
  const handleEliminar = (producto) => {
    if (!window.confirm(`¿Eliminar "${producto.nombre}"?\n\nSolo puedes eliminar productos sin stock asignado.`)) {
      return;
    }

    const result = productosService.eliminarProducto(producto.id);
    
    if (result.success) {
      setToast({ message: '✅ Producto eliminado', type: 'success' });
      cargarProductos();
    } else {
      setToast({ message: `❌ ${result.error}`, type: 'error' });
    }
  };

  const handleLogout = () => {
    if (window.confirm('¿Cerrar sesión?')) {
      logout();
      navigate('/');
    }
  };

  if (loading) {
    return <LoadingSpinner message="Cargando productos..." />;
  }

  return (
    <div className={dashboardStyles['dashboard-container']}>
      {/* Header con jerarquía mejorada */}
      <header className={dashboardStyles['dashboard-header']}>
        <div className={dashboardStyles['dashboard-header-left']}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <LogoApp 
              mode="header"
              size="small"
              showText={false}
              animated={false}
            />
            <div>
              <h1 className={dashboardStyles['dashboard-title']} style={{ marginBottom: '0.25rem' }}>
                Gestión de Productos
              </h1>
              <div className={dashboardStyles['dashboard-subtitle']} style={{ opacity: 0.7 }}>
                <Icon name="shield" size={14} />
                <span>Administrador</span>
                {stats && (
                  <>
                    <span>•</span>
                    <span>{stats.totalProductos} producto{stats.totalProductos !== 1 ? 's' : ''}</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className={dashboardStyles['dashboard-header-right']}>
          <Button
            variant="outline"
            onClick={() => navigate('/admin/dashboard')}
            style={{ gap: '0.5rem' }}
          >
            <Icon name="arrow-left" size={18} />
            Dashboard
          </Button>

          <Button
            variant="ghost"
            onClick={handleLogout}
            style={{ gap: '0.5rem' }}
          >
            <Icon name="log-out" size={18} />
            Cerrar sesión
          </Button>
        </div>
      </header>

      {/* Estadísticas con diseño mejorado */}
      {stats && (
        <div className={styles.statsGrid}>
          <div className={`${styles.statCard} ${styles.statCardPrimary}`}>
            <div className={styles.statIcon}>
              <Icon name="package" size={24} />
            </div>
            <div className={styles.statContent}>
              <span className={styles.statLabel}>Total Productos</span>
              <div className={styles.statValueWrapper}>
                <span className={styles.statValue}>{stats.totalProductos}</span>
                <span className={styles.statBadge}>inventario</span>
              </div>
            </div>
          </div>

          <div className={`${styles.statCard} ${styles.statCardSuccess}`}>
            <div className={`${styles.statIcon} ${styles.statIconSuccess}`}>
              <Icon name="database" size={24} />
            </div>
            <div className={styles.statContent}>
              <span className={styles.statLabel}>Stock Total</span>
              <div className={styles.statValueWrapper}>
                <span className={styles.statValue}>{stats.stockTotal}</span>
                <span className={styles.statBadge}>unidades</span>
              </div>
            </div>
          </div>

          <div className={`${styles.statCard} ${styles.statCardInfo}`}>
            <div className={`${styles.statIcon} ${styles.statIconInfo}`}>
              <Icon name="users" size={24} />
            </div>
            <div className={styles.statContent}>
              <span className={styles.statLabel}>Stock Asignado</span>
              <div className={styles.statValueWrapper}>
                <span className={styles.statValue}>{stats.stockAsignado}</span>
                <span className={styles.statBadge}>
                  {stats.stockTotal > 0 ? Math.round((stats.stockAsignado / stats.stockTotal) * 100) : 0}%
                </span>
              </div>
            </div>
          </div>

          <div className={`${styles.statCard} ${styles.statCardWarning}`}>
            <div className={`${styles.statIcon} ${styles.statIconWarning}`}>
              <Icon name="trending-up" size={24} />
            </div>
            <div className={styles.statContent}>
              <span className={styles.statLabel}>Total Vendido</span>
              <div className={styles.statValueWrapper}>
                <span className={styles.statValue}>{stats.totalVendido}</span>
                <span className={styles.statBadge}>histórico</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filtros y búsqueda */}
      <div className={`${dashboardStyles['dashboard-filters']} ${styles.productosContent}`}>
        <div className={dashboardStyles['filter-tabs']}>
          <button
            className={`${dashboardStyles['filter-tab']} ${filtroActivo === 'todos' ? dashboardStyles.active : ''}`}
            onClick={() => setFiltroActivo('todos')}
          >
            <Icon name="grid" size={16} />
            Todos ({productos.length})
          </button>
          <button
            className={`${dashboardStyles['filter-tab']} ${filtroActivo === 'activos' ? dashboardStyles.active : ''}`}
            onClick={() => setFiltroActivo('activos')}
          >
            <Icon name="check-circle" size={16} />
            Activos ({stats?.productosActivos || 0})
          </button>
          <button
            className={`${dashboardStyles['filter-tab']} ${filtroActivo === 'alerta' ? dashboardStyles.active : ''}`}
            onClick={() => setFiltroActivo('alerta')}
          >
            <Icon name="alert-triangle" size={16} />
            Stock Bajo
          </button>
          <button
            className={`${dashboardStyles['filter-tab']} ${filtroActivo === 'agotados' ? dashboardStyles.active : ''}`}
            onClick={() => setFiltroActivo('agotados')}
          >
            <Icon name="x-circle" size={16} />
            Agotados ({stats?.productosAgotados || 0})
          </button>
        </div>

        <div className={dashboardStyles['search-box']}>
          <Icon name="search" size={18} />
          <input
            type="text"
            placeholder="Buscar producto..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>
      </div>

      {/* Grid de productos */}
      {productosFiltrados.length === 0 ? (
        <div className={styles.emptyStateWrapper}>
          <EmptyState
            icon="package"
            title={
              busqueda 
                ? '🔍 No encontramos resultados' 
                : filtroActivo !== 'todos'
                  ? `No hay productos ${filtroActivo === 'activos' ? 'activos' : filtroActivo === 'alerta' ? 'con stock bajo' : 'agotados'}`
                  : '📦 Tu inventario está vacío'
            }
            message={
              busqueda 
                ? `No hay productos que coincidan con "${busqueda}"` 
                : filtroActivo !== 'todos'
                  ? 'Cambia los filtros para ver otros productos'
                  : '¡Empieza creando tu primer producto! Es rápido y sencillo.'
            }
          >
            {!busqueda && filtroActivo === 'todos' && (
              <div className={styles.emptyActions}>
                <Button 
                  variant="primary"
                  onClick={() => navigate('/admin/productos/nuevo')}
                  style={{ 
                    gap: '0.5rem', 
                    padding: '0.875rem 2rem',
                    fontSize: '1rem',
                    boxShadow: '0 4px 12px rgba(37, 99, 235, 0.3)'
                  }}
                >
                  <Icon name="plus" size={20} />
                  Crear mi primer producto
                </Button>
                <p className={styles.emptyHint}>
                  <Icon name="info" size={14} />
                  Los productos te permiten gestionar inventario y asignar stock a vendedores
                </p>
              </div>
            )}
          </EmptyState>
        </div>
      ) : (
        <div className={`${dashboardStyles['cards-grid']} ${styles.productosContent}`}>
          {productosFiltrados.map(producto => (
            <ProductoCard
              key={producto.id}
              producto={producto}
              onClick={verDetalle}
              onAsignar={abrirAsignarStock}
              onEliminar={handleEliminar}
            />
          ))}
        </div>
      )}

      {/* Modal de Asignación */}
      {showAsignarModal && productoSeleccionado && (
        <AsignarStockModal
          show={showAsignarModal}
          onClose={() => setShowAsignarModal(false)}
          producto={productoSeleccionado}
          onAsignar={handleAsignar}
        />
      )}

      {/* Modal de Detalle */}
      {showDetalleModal && productoSeleccionado && (
        <Modal
          show={showDetalleModal}
          onClose={() => setShowDetalleModal(false)}
          title={productoSeleccionado.nombre}
        >
          <div className={styles.detalleProducto}>
            <div className={styles.detalleSection}>
              <h4>Stock</h4>
              <div className={styles.detalleGrid}>
                <div>
                  <span>Total:</span>
                  <strong>{productoSeleccionado.stockTotal}</strong>
                </div>
                <div>
                  <span>Asignado:</span>
                  <strong>{productoSeleccionado.stockAsignado}</strong>
                </div>
                <div>
                  <span>Disponible:</span>
                  <strong>{productoSeleccionado.stockDisponible}</strong>
                </div>
              </div>
            </div>

            <div className={styles.detalleSection}>
              <h4>Asignaciones ({productoSeleccionado.asignaciones.length})</h4>
              {productoSeleccionado.asignaciones.length > 0 ? (
                <div className={styles.asignacionesList}>
                  {productoSeleccionado.asignaciones.map((asig, index) => (
                    <div key={index} className={styles.asignacionItem}>
                      <div className={styles.asignacionVendedor}>
                        <Icon name="user" size={16} />
                        <span>{asig.vendedorNombre}</span>
                      </div>
                      <div className={styles.asignacionStats}>
                        <span>Asignado: <strong>{asig.cantidad}</strong></span>
                        <span>Vendido: <strong className={styles.vendido}>{asig.vendido}</strong></span>
                        <span>Restante: <strong className={styles.restante}>{asig.restante}</strong></span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className={styles.noAsignaciones}>Sin asignaciones aún</p>
              )}
            </div>
          </div>
        </Modal>
      )}

      {/* Toast */}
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

export default ProductosAdmin;
