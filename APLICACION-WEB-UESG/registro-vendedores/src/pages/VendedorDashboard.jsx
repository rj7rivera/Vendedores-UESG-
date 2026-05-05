// Dashboard del Vendedor

import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useVentas } from '../contexts/useVentas';
import { Button, LoadingSpinner, EmptyState, Icon, LogoApp, InstallPWA } from '../components/common';
import { RegistroCard } from '../components/ventas/RegistroCard';
import { formatCurrency } from '../utils/formatters';
import { ESTADOS_VENTA } from '../utils/constants';
import dashboardStyles from './Dashboard.module.css';

export const VendedorDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { ventas, loading, obtenerEstadisticas, eliminarVenta } = useVentas();
  const [ventasFiltradas, setVentasFiltradas] = useState([]);
  const [filtroActivo, setFiltroActivo] = useState('todos');
  const [busqueda, setBusqueda] = useState('');
  const [showUserMenu, setShowUserMenu] = useState(false);

  const aplicarFiltros = useCallback(() => {
    let resultado = [...ventas];

    // Filtro por pestaña activa
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    
    const inicioSemana = new Date(hoy);
    inicioSemana.setDate(hoy.getDate() - hoy.getDay());

    switch (filtroActivo) {
      case 'hoy':
        resultado = resultado.filter(v => {
          const fecha = new Date(v.fecha);
          fecha.setHours(0, 0, 0, 0);
          return fecha.getTime() === hoy.getTime();
        });
        break;
      case 'semana':
        resultado = resultado.filter(v => {
          const fecha = new Date(v.fecha);
          return fecha >= inicioSemana;
        });
        break;
      case 'pendientes':
        resultado = resultado.filter(v => v.estado === ESTADOS_VENTA.PENDIENTE);
        break;
      case 'vistos':
        resultado = resultado.filter(v => v.estado === ESTADOS_VENTA.VISTO);
        break;
    }

    // Búsqueda
    if (busqueda.trim()) {
      const busquedaLower = busqueda.toLowerCase();
      resultado = resultado.filter(v =>
        v.cliente.nombre.toLowerCase().includes(busquedaLower) ||
        v.producto.toLowerCase().includes(busquedaLower) ||
        v.cliente.telefono.includes(busqueda)
      );
    }

    setVentasFiltradas(resultado);
  }, [ventas, filtroActivo, busqueda]);

  useEffect(() => {
    aplicarFiltros();
  }, [aplicarFiltros]);

  const stats = obtenerEstadisticas();

  const contadores = {
    hoy: ventas.filter(v => {
      const fecha = new Date(v.fecha);
      const hoy = new Date();
      fecha.setHours(0, 0, 0, 0);
      hoy.setHours(0, 0, 0, 0);
      return fecha.getTime() === hoy.getTime();
    }).length,
    semana: ventas.filter(v => {
      const fecha = new Date(v.fecha);
      const hoy = new Date();
      const inicioSemana = new Date(hoy);
      inicioSemana.setDate(hoy.getDate() - hoy.getDay());
      return fecha >= inicioSemana;
    }).length,
    pendientes: stats.pendientes,
    vistos: stats.vistos,
    todos: stats.total
  };

  const handleVentaClick = (venta) => {
    navigate(`/vendedor/venta/${venta.id}`);
  };

  const handleNuevaVenta = () => {
    navigate('/vendedor/nueva-venta');
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleEditar = (venta) => {
    navigate(`/vendedor/editar-venta/${venta.id}`);
  };

  const handleEliminar = async (ventaId) => {
    const result = await eliminarVenta(ventaId);
    if (result.success) {
      alert('Venta eliminada correctamente');
    } else {
      alert('Error al eliminar la venta: ' + result.message);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Cargando ventas..." />;
  }

  return (
    <div className={dashboardStyles['dashboard-container']}>
      {/* Header Profesional */}
      <header className={dashboardStyles['dashboard-header']}>
        <div className={dashboardStyles['dashboard-header-left']}>
          <LogoApp 
            mode="header"
            size="medium"
            showText={true}
            showSubtitle={false}
            animated={false}
          />
          <div className={dashboardStyles['dashboard-subtitle']}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
              <Icon name="user" size={16} />
              {user.vendedorNombre}
            </span>
            <span>•</span>
            <span>{stats.pendientes} pendientes</span>
          </div>
        </div>
        <div className={dashboardStyles['dashboard-header-right']}>
          <Button 
            variant="primary" 
            onClick={handleNuevaVenta}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          >
            <Icon name="plus" size={18} />
            Nuevo
          </Button>

          <Button
            variant="secondary"
            onClick={() => navigate('/vendedor/pedidos')}
            style={{ gap: '0.5rem' }}
          >
            <Icon name="clipboard" size={18} />
            Mi Pedido
          </Button>

          <InstallPWA />
          
          <div className={dashboardStyles['user-menu']}>
            <button 
              className={dashboardStyles['user-button']}
              onClick={() => setShowUserMenu(!showUserMenu)}
            >
              <div className={dashboardStyles['user-avatar']}>
                <Icon name="user" size={20} />
              </div>
              <div className={dashboardStyles['user-info']}>
                <div className={dashboardStyles['user-name']}>{user.vendedorNombre}</div>
                <div className={dashboardStyles['user-role']}>Vendedor</div>
              </div>
            </button>
            
            {showUserMenu && (
              <div className={dashboardStyles['user-dropdown']}>
                <div 
                  className={`${dashboardStyles['user-dropdown-item']} ${dashboardStyles.danger}`}
                  onClick={handleLogout}
                >
                  <Icon name="logout" size={16} style={{ marginRight: '0.5rem' }} />
                  Cerrar sesión
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className={dashboardStyles['dashboard-content']}>
        {/* Barra de Búsqueda */}
        <div className={dashboardStyles['search-section']}>
          <div className={dashboardStyles['search-bar']}>
            <span className={dashboardStyles['search-icon']}>
              <Icon name="search" size={20} />
            </span>
            <input
              type="text"
              className={dashboardStyles['search-input']}
              placeholder="Buscar por producto, cliente..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>
        </div>

        {/* Filtros por Pestañas */}
        <div className={dashboardStyles['filters-section']}>
          <div className={dashboardStyles['filter-tabs']}>
            <button 
              className={`${dashboardStyles['filter-tab']} ${filtroActivo === 'hoy' ? dashboardStyles.active : ''}`}
              onClick={() => setFiltroActivo('hoy')}
            >
              Hoy
              <span className={dashboardStyles['filter-tab-badge']}>{contadores.hoy}</span>
            </button>
            <button 
              className={`${dashboardStyles['filter-tab']} ${filtroActivo === 'semana' ? dashboardStyles.active : ''}`}
              onClick={() => setFiltroActivo('semana')}
            >
              Semana
              <span className={dashboardStyles['filter-tab-badge']}>{contadores.semana}</span>
            </button>
            <button 
              className={`${dashboardStyles['filter-tab']} ${filtroActivo === 'pendientes' ? dashboardStyles.active : ''}`}
              onClick={() => setFiltroActivo('pendientes')}
            >
              Pendientes
              <span className={dashboardStyles['filter-tab-badge']}>{contadores.pendientes}</span>
            </button>
            <button 
              className={`${dashboardStyles['filter-tab']} ${filtroActivo === 'vistos' ? dashboardStyles.active : ''}`}
              onClick={() => setFiltroActivo('vistos')}
            >
              Vistos
              <span className={dashboardStyles['filter-tab-badge']}>{contadores.vistos}</span>
            </button>
            <button 
              className={`${dashboardStyles['filter-tab']} ${filtroActivo === 'todos' ? dashboardStyles.active : ''}`}
              onClick={() => setFiltroActivo('todos')}
            >
              Todos
              <span className={dashboardStyles['filter-tab-badge']}>{contadores.todos}</span>
            </button>
          </div>
        </div>

        {/* Estadísticas */}
        <div className={dashboardStyles['stats-grid']}>
          <div className={dashboardStyles['stat-card']}>
            <div className={dashboardStyles['stat-header']}>
              <div className={dashboardStyles['stat-icon']}>
                <Icon name="bar-chart" size={24} />
              </div>
            </div>
            <div className={dashboardStyles['stat-value']}>{stats.total}</div>
            <div className={dashboardStyles['stat-label']}>Total Registros</div>
          </div>
          <div className={dashboardStyles['stat-card']}>
            <div className={dashboardStyles['stat-header']}>
              <div className={dashboardStyles['stat-icon']}>
                <Icon name="clock" size={24} />
              </div>
            </div>
            <div className={dashboardStyles['stat-value']}>{stats.pendientes}</div>
            <div className={dashboardStyles['stat-label']}>Pendientes</div>
          </div>
          <div className={dashboardStyles['stat-card']}>
            <div className={dashboardStyles['stat-header']}>
              <div className={dashboardStyles['stat-icon']}>
                <Icon name="check-circle" size={24} />
              </div>
            </div>
            <div className={dashboardStyles['stat-value']}>{stats.vistos}</div>
            <div className={dashboardStyles['stat-label']}>Validados</div>
          </div>
          <div className={dashboardStyles['stat-card']}>
            <div className={dashboardStyles['stat-header']}>
              <div className={dashboardStyles['stat-icon']}>
                <Icon name="banknote" size={24} />
              </div>
            </div>
            <div className={dashboardStyles['stat-value']} style={{ fontSize: '1.5rem' }}>
              {formatCurrency(stats.valorTotal)}
            </div>
            <div className={dashboardStyles['stat-label']}>Valor Total</div>
          </div>
        </div>

        {/* Lista de Registros */}
        <div className={dashboardStyles['registros-section']}>
          <div className={dashboardStyles['registros-header']}>
            <h2 className={dashboardStyles['registros-count']}>
              <span className={dashboardStyles['registros-count-number']}>
                {ventasFiltradas.length}
              </span> registros
            </h2>
          </div>

          {ventasFiltradas.length === 0 ? (
            <EmptyState
              icon="📋"
              title="No hay registros"
              description="No se encontraron registros con los filtros aplicados"
              actionLabel="Registrar Nueva Venta"
              onAction={handleNuevaVenta}
            />
          ) : (
            <div className={dashboardStyles['registros-grid']}>
              {ventasFiltradas.map(venta => (
                <RegistroCard
                  key={venta.id}
                  venta={venta}
                  onClick={handleVentaClick}
                  showVendedor={false}
                  canMarkAsViewed={false}
                  canEdit={true}
                  onEditar={handleEditar}
                  onEliminar={handleEliminar}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
