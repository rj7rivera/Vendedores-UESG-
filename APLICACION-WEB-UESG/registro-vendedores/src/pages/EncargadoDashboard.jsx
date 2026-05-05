// Dashboard del Encargado - Gestión de Vendedores e Inventario

import { useState, useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useVentas } from '../contexts/useVentas';
import { Button, LoadingSpinner, EmptyState, Toast, Icon, LogoApp, InstallPWA } from '../components/common';
import { RegistroCard } from '../components/ventas/RegistroCard';
import { formatCurrency } from '../utils/formatters';
import { ESTADOS_VENTA } from '../utils/constants';
import { obtenerVendedoresSupabase } from '../services/vendedoresService';
import dashboardStyles from './Dashboard.module.css';

export const EncargadoDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuth();
  const { ventas, loading, obtenerEstadisticas, cambiarEstado, eliminarVenta } = useVentas();
  
  // Inicializar filtros
  const filtrosIniciales = useMemo(() => ({
    vendedorId: location.state?.filtroVendedorId || '',
    estado: []
  }), [location.state?.filtroVendedorId]);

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
      setTimeout(() => {
        setToast({
          message: `📊 Mostrando ventas de: ${location.state.nombreVendedor}`,
          type: 'info'
        });
      }, 0);

      setTimeout(() => {
        window.history.replaceState({}, document.title);
      }, 100);
    }
  }, [location.state?.nombreVendedor]);

  // Aplicar filtros usando useMemo en lugar de useEffect
  const ventasFiltradas = useMemo(() => {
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
        v.cliente.telefono.includes(busqueda) ||
        (v.vendedor?.nombre && v.vendedor.nombre.toLowerCase().includes(busquedaLower))
      );
    }

    return resultado;
  }, [ventas, filtroActivo, busqueda, filtros.vendedorId]);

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
    navigate(`/encargado/venta/${venta.id}`);
  };

  const handleLimpiarFiltros = () => {
    setFiltros({ vendedorId: '', estado: [] });
    setBusqueda('');
    setFiltroActivo('todos');
  };


  const handleCambiarEstadoVenta = async (ventaId, nuevoEstado) => {
    const resultado = await cambiarEstado(ventaId, nuevoEstado);
    if (resultado.success) {
      setToast({ message: resultado.message, type: 'success' });
    } else {
      setToast({ message: resultado.message, type: 'error' });
    }
  };

  const handleEliminarVenta = async (ventaId) => {
    if (!window.confirm('¿Está seguro de eliminar esta venta?')) return;
    
    const resultado = await eliminarVenta(ventaId);
    if (resultado.success) {
      setToast({ message: resultado.message, type: 'success' });
    } else {
      setToast({ message: resultado.message, type: 'error' });
    }
  };

  if (loading) {
    return (
      <div className={dashboardStyles.loadingContainer}>
        <LoadingSpinner size="large" />
        <p>Cargando dashboard del encargado...</p>
      </div>
    );
  }

  return (
    <div className={dashboardStyles.dashboard}>
      {/* Header */}
      <header className={dashboardStyles.header}>
        <div className={dashboardStyles.headerLeft}>
          <LogoApp size="small" />
          <div className={dashboardStyles.headerTitle}>
            <h1>Panel de Encargado</h1>
            <p>Supervisión y control operativo</p>
          </div>
        </div>

        <div className={dashboardStyles.headerRight}>
          <InstallPWA />
          <div className={dashboardStyles.userMenu}>
            <button 
              className={dashboardStyles.userButton}
              onClick={() => setShowUserMenu(!showUserMenu)}
            >
              <Icon name="user" size={20} />
            </button>
            {showUserMenu && (
              <div className={dashboardStyles.userDropdown}>
                <button onClick={logout}>
                  <Icon name="logout" size={18} />
                  Cerrar Sesión
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Navegación */}
      <nav className={dashboardStyles.nav}>
        <Button 
          variant="ghost" 
          leftIcon="chart-line"
          onClick={() => navigate('/encargado/dashboard')}
          className={dashboardStyles.navActive}
        >
          Dashboard
        </Button>
        <Button 
          variant="ghost" 
          leftIcon="users"
          onClick={() => navigate('/encargado/vendedores')}
        >
          Vendedores
        </Button>
        <Button 
          variant="ghost" 
          leftIcon="shopping-cart"
          onClick={() => navigate('/encargado/pedidos')}
        >
          Pedidos
        </Button>
      </nav>

      {/* Estadísticas */}
      <div className={dashboardStyles.statsGrid}>
        <div className={dashboardStyles.statCard}>
          <Icon name="dollar-sign" className={dashboardStyles.statIcon} />
          <div className={dashboardStyles.statContent}>
            <span className={dashboardStyles.statLabel}>Total Ventas</span>
            <span className={dashboardStyles.statValue}>{formatCurrency(stats.totalValor)}</span>
          </div>
        </div>

        <div className={dashboardStyles.statCard}>
          <Icon name="trending-up" className={dashboardStyles.statIcon} />
          <div className={dashboardStyles.statContent}>
            <span className={dashboardStyles.statLabel}>Registros</span>
            <span className={dashboardStyles.statValue}>{stats.total}</span>
          </div>
        </div>

        <div className={dashboardStyles.statCard}>
          <Icon name="clock" className={dashboardStyles.statIcon} />
          <div className={dashboardStyles.statContent}>
            <span className={dashboardStyles.statLabel}>Pendientes</span>
            <span className={dashboardStyles.statValue}>{stats.pendientes}</span>
          </div>
        </div>

        <div className={dashboardStyles.statCard}>
          <Icon name="check-circle" className={dashboardStyles.statIcon} />
          <div className={dashboardStyles.statContent}>
            <span className={dashboardStyles.statLabel}>Revisadas</span>
            <span className={dashboardStyles.statValue}>{stats.vistos}</span>
          </div>
        </div>
      </div>

      {/* Filtros y acciones */}
      <div className={dashboardStyles.filters}>
        <div className={dashboardStyles.searchBox}>
          <Icon name="search" size={20} />
          <input
            type="text"
            placeholder="Buscar cliente, producto o teléfono..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>

        <select
          className={dashboardStyles.filterSelect}
          value={filtros.vendedorId}
          onChange={(e) => setFiltros({ ...filtros, vendedorId: e.target.value })}
        >
          <option value="">Todos los vendedores</option>
          {vendedoresList.map(v => (
            <option key={v.id} value={v.id}>
              {v.nombres} {v.apellidos}
            </option>
          ))}
        </select>

        {(filtros.vendedorId || busqueda) && (
          <Button variant="ghost" onClick={handleLimpiarFiltros}>
            <Icon name="x" size={18} />
            Limpiar filtros
          </Button>
        )}

      </div>

      {/* Pestañas */}
      <div className={dashboardStyles.tabs}>
        <button
          className={filtroActivo === 'todos' ? dashboardStyles.tabActive : ''}
          onClick={() => setFiltroActivo('todos')}
        >
          Todas ({contadores.todos})
        </button>
        <button
          className={filtroActivo === 'hoy' ? dashboardStyles.tabActive : ''}
          onClick={() => setFiltroActivo('hoy')}
        >
          Hoy ({contadores.hoy})
        </button>
        <button
          className={filtroActivo === 'semana' ? dashboardStyles.tabActive : ''}
          onClick={() => setFiltroActivo('semana')}
        >
          Esta Semana ({contadores.semana})
        </button>
        <button
          className={filtroActivo === 'pendientes' ? dashboardStyles.tabActive : ''}
          onClick={() => setFiltroActivo('pendientes')}
        >
          Pendientes ({contadores.pendientes})
        </button>
        <button
          className={filtroActivo === 'vistos' ? dashboardStyles.tabActive : ''}
          onClick={() => setFiltroActivo('vistos')}
        >
          Revisadas ({contadores.vistos})
        </button>
      </div>

      {/* Lista de ventas */}
      <div className={dashboardStyles.ventasList}>
        {ventasFiltradas.length === 0 ? (
          <EmptyState
            icon="inbox"
            title="No hay ventas"
            description={
              filtros.vendedorId || busqueda
                ? "No se encontraron ventas con los filtros aplicados"
                : "Aún no hay ventas registradas en este período"
            }
            action={
              (filtros.vendedorId || busqueda) && (
                <Button variant="primary" onClick={handleLimpiarFiltros}>
                  Limpiar filtros
                </Button>
              )
            }
          />
        ) : (
          ventasFiltradas.map(venta => (
            <RegistroCard
              key={venta.id}
              venta={venta}
              onClick={() => handleVentaClick(venta)}
              onCambiarEstado={handleCambiarEstadoVenta}
              onEliminar={handleEliminarVenta}
              mostrarVendedor={true}
            />
          ))
        )}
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

export default EncargadoDashboard;
