// Dashboard del Administrador - Diseño Profesional

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useVentas } from '../contexts/useVentas';
import { Button, LoadingSpinner, EmptyState, Toast, Icon, LogoApp, InstallPWA } from '../components/common';
import { RegistroCard } from '../components/ventas/RegistroCard';
import { useExportExcel } from '../hooks/useExportExcel';
import { formatCurrency } from '../utils/formatters';
import { ESTADOS_VENTA } from '../utils/constants';
import { obtenerVendedoresSupabase } from '../services/vendedoresService';
import dashboardStyles from './Dashboard.module.css';

export const AdminDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuth();
  const { ventas, loading, obtenerEstadisticas, cambiarEstado, eliminarVenta } = useVentas();
  const { exportarExcel } = useExportExcel();
  
  // Inicializar filtros con useMemo para evitar setState en useEffect
  const filtrosIniciales = useMemo(() => ({
    vendedorId: location.state?.filtroVendedorId || '',
    estado: []
  }), [location.state?.filtroVendedorId]);

  const [ventasFiltradas, setVentasFiltradas] = useState([]);
  const [filtroActivo, setFiltroActivo] = useState('todos');
  const [busqueda, setBusqueda] = useState('');
  const [filtros, setFiltros] = useState(filtrosIniciales);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [toast, setToast] = useState(null);
  const [vendedoresList, setVendedoresList] = useState([]);

  // Cargar vendedores desde Supabase
  useEffect(() => {
    const cargarVendedores = async () => {
      try {
        const resultado = await obtenerVendedoresSupabase();
        if (resultado.success) {
          setVendedoresList(resultado.data || []);
        } else {
          setVendedoresList([]);
        }
      } catch (error) {
        console.error('Error cargando vendedores:', error);
        setVendedoresList([]);
      }
    };
    cargarVendedores();
  }, []);

  // Mostrar toast si viene desde gestión de vendedores
  useEffect(() => {
    if (location.state?.nombreVendedor) {
      // Usar setTimeout para evitar setState en useEffect
      setTimeout(() => {
        setToast({
          message: `📊 Mostrando ventas de: ${location.state.nombreVendedor}`,
          type: 'info'
        });
      }, 0);

      // Limpiar el state para que no se aplique en próximas navegaciones
      setTimeout(() => {
        window.history.replaceState({}, document.title);
      }, 100);
    }
  }, [location.state?.nombreVendedor]);

  const aplicarFiltros = useCallback(() => {
    let resultado = [...ventas];

    // Filtro de vendedor
    if (filtros.vendedorId) {
      resultado = resultado.filter(v => v.vendedor.id === filtros.vendedorId);
    }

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
        v.vendedor.nombre.toLowerCase().includes(busquedaLower) ||
        v.cliente.telefono.includes(busqueda)
      );
    }

    setVentasFiltradas(resultado);
  }, [ventas, filtroActivo, busqueda, filtros]);

  useEffect(() => {
    // Llama a aplicarFiltros de forma asíncrona para evitar el warning de React
    setTimeout(() => {
      aplicarFiltros();
    }, 0);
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
    navigate(`/admin/venta/${venta.id}`);
  };

  const handleMarcarVisto = async (ventaId) => {
    const result = await cambiarEstado(ventaId, ESTADOS_VENTA.VISTO);
    if (result.success) {
      setToast({ message: result.message, type: 'success' });
    } else {
      setToast({ message: result.message, type: 'error' });
    }
  };

  const handleExportarExcel = async () => {
    const mesActual = new Date().getMonth() + 1;
    const anioActual = new Date().getFullYear();
    
    const result = await exportarExcel(mesActual, anioActual, filtros.vendedorId || 'todos');
    
    if (result.success) {
      setToast({ message: result.message, type: 'success' });
    } else {
      setToast({ message: result.message, type: 'error' });
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleEditar = (venta) => {
    navigate(`/admin/editar-venta/${venta.id}`);
  };

  const handleEliminar = async (ventaId) => {
    const result = await eliminarVenta(ventaId);
    if (result.success) {
      setToast({ message: 'Venta eliminada correctamente', type: 'success' });
    } else {
      setToast({ message: 'Error al eliminar: ' + result.message, type: 'error' });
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
              <Icon name="shield" size={16} />
              Administrador
            </span>
            <span>•</span>
            <span>{stats.pendientes} pendientes</span>
          </div>
        </div>
        <div className={dashboardStyles['dashboard-header-right']}>
          <Button 
            variant="secondary" 
            onClick={() => navigate('/admin/vendedores')}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          >
            <Icon name="briefcase" size={18} />
            Vendedores
          </Button>

          <Button 
            variant="productos" 
            onClick={() => navigate('/admin/pedidos')}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          >
            <Icon name="clipboard" size={18} />
            Pedidos
          </Button>

          <Button 
            variant="primary" 
            onClick={() => navigate('/admin/incentivos')}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          >
            <Icon name="trending-up" size={18} />
            Incentivos
          </Button>

          <Button 
            variant="success" 
            onClick={handleExportarExcel}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          >
            <Icon name="excel" size={18} />
            Excel
          </Button>

          <InstallPWA />
          
          <div className={dashboardStyles['user-menu']}>
            <button 
              className={dashboardStyles['user-button']}
              onClick={() => setShowUserMenu(!showUserMenu)}
            >
              <div className={dashboardStyles['user-avatar']}>
                <Icon name="shield" size={20} />
              </div>
              <div className={dashboardStyles['user-info']}>
                <div className={dashboardStyles['user-name']}>Administrador</div>
                <div className={dashboardStyles['user-role']}>Admin</div>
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
              placeholder="Buscar por vendedor, producto, cliente..."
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

          <div className={dashboardStyles['filter-actions']}>
            <select
              value={filtros.vendedorId}
              onChange={(e) => setFiltros(prev => ({ ...prev, vendedorId: e.target.value }))}
              style={{
                padding: '0.625rem 1rem',
                background: 'var(--bg-surface)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-md)',
                color: 'var(--text-primary)',
                fontSize: 'var(--font-small)',
                fontWeight: 'var(--weight-semibold)',
                cursor: 'pointer'
              }}
            >
              <option value="">Todos los vendedores</option>
              {vendedoresList.map(v => (
                <option key={v.id} value={v.id}>
                  {v.nombres || v.nombre} {v.apellidos || ''}
                </option>
              ))}
            </select>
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
            />
          ) : (
            <div className={dashboardStyles['registros-grid']}>
              {ventasFiltradas.map(venta => (
                <RegistroCard
                  key={venta.id}
                  venta={venta}
                  onClick={handleVentaClick}
                  showVendedor={true}
                  onMarcarVisto={handleMarcarVisto}
                  canMarkAsViewed={true}
                  canEdit={true}
                  onEditar={handleEditar}
                  onEliminar={handleEliminar}
                />
              ))}
            </div>
          )}
        </div>
      </div>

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
