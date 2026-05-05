// Página de Pedidos - Vista Vendedor

import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Button, LoadingSpinner, EmptyState, Toast, Icon, LogoApp } from '../components/common';
import * as pedidosService from '../services/pedidosService';
import { supabase } from '../lib/supabaseClient';
import dashboardStyles from './Dashboard.module.css';
import PedidosVendedorEscaneo from './PedidosVendedorEscaneo';
import styles from './PedidosVendedor.module.css';

export const PedidosVendedor = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  
  const [pedidoActivo, setPedidoActivo] = useState(null);
  const [ventanaPedidos, setVentanaPedidos] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [mostrarEscaneo, setMostrarEscaneo] = useState(false);

  // Cargar pedido activo y verificar ventana
  const cargarPedido = useCallback(async () => {
    setLoading(true);
    try {
      // Verificar ventana
      const ventana = pedidosService.verificarVentanaPedidos();
      setVentanaPedidos(ventana);
      
      // Obtener ID del vendedor
      const vendedorId = user.vendedorId || user.id;
      
      console.log('🔍 [Mi Pedido] Cargando pedido para vendedor:', {
        vendedorId,
        userName: user.nombre,
        userObject: user
      });
      
      // Cargar pedido activo (sin cicloId, que busque el ciclo activo automáticamente)
      const pedido = await pedidosService.obtenerPedidoActivo(vendedorId);
      
      console.log('📦 [Mi Pedido] Pedido encontrado:', pedido);
      
      if (pedido) {
        // Cargar productos del pedido desde pedido_detalle
        const { data: productos, error: errorProductos } = await supabase
          .from('pedido_detalle')
          .select('*')
          .eq('pedido_id', pedido.id)
          .order('created_at', { ascending: true });
        
        if (errorProductos) {
          console.error('❌ [Mi Pedido] Error al cargar productos:', errorProductos);
        }
        
        // Calcular totales
        const totalProductosDistintos = productos ? productos.length : 0;
        const totalItems = productos
          ? productos.reduce((sum, p) => sum + (p.cantidad_restante ?? (p.cantidad || 0)), 0)
          : 0;
        
        setPedidoActivo({ 
          ...pedido, 
          productos: productos || [],
          totalProductosDistintos,
          totalItems,
          idPedido: pedido.id // Compatibilidad para renderizado
        });
        
        console.log('✅ [Mi Pedido] Pedido cargado con', totalProductosDistintos, 'productos');
      } else {
        console.log('❌ [Mi Pedido] No se encontró pedido activo');
        setPedidoActivo(null);
      }
    } catch (error) {
      console.error('❌ [Mi Pedido] Error al cargar pedido:', error);
      setPedidoActivo(null);
      setToast({ 
        message: 'Error al cargar el pedido. Por favor, intenta nuevamente.', 
        type: 'error' 
      });
    } finally {
      setLoading(false);
    }
  }, [user]);

    useEffect(() => {
      if (user) {
        (async function() { await cargarPedido(); })();
      }
      // Cerrar pedidos automáticamente si pasó el día 20
      pedidosService.cerrarPedidosAutomatico();
    }, [user, cargarPedido]); // Recargar cuando cambie el usuario o la función

  useEffect(() => {
    const handleVentaRegistrada = async () => {
      await cargarPedido();
    };

    window.addEventListener('venta-registrada', handleVentaRegistrada);
    return () => window.removeEventListener('venta-registrada', handleVentaRegistrada);
  }, [cargarPedido]);




  const handleLogout = () => {
    if (window.confirm('¿Cerrar sesión?')) {
      logout();
      navigate('/');
    }
  };

  if (loading) {
    return <LoadingSpinner message="Cargando pedidos..." />;
  }

  return (
    <div className={dashboardStyles['dashboard-container']}>
      {/* Header */}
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
                Mi Pedido
              </h1>
              <div className={dashboardStyles['dashboard-subtitle']} style={{ opacity: 0.7 }}>
                <Icon name="user" size={14} />
                <span>{user.nombre}</span>
                <span>•</span>
                <span>{ventanaPedidos?.mensaje}</span>
              </div>
            </div>
          </div>


        </div>

        <div className={dashboardStyles['dashboard-header-right']}>
          <Button
            variant="outline"
            onClick={() => navigate('/vendedor/dashboard')}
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

      {/* Estado de la ventana */}
      <div className={styles.ventanaStatus}>
        <div className={`${styles.ventanaBanner} ${ventanaPedidos?.enVentana ? styles.ventanaActiva : styles.ventanaCerrada}`}>
          <Icon 
            name={ventanaPedidos?.enVentana ? "check-circle" : "x-circle"} 
            size={24} 
          />
          <div>
            <strong>
              {ventanaPedidos?.enVentana ? ' Ventana activa' : ' Ventana cerrada'}
            </strong>
            <p>{ventanaPedidos?.mensaje}</p>
          </div>
        </div>
      </div>

      {/* Contenido Principal */}
      {!pedidoActivo ? (
        // No hay pedido activo
        <div className={styles.noPedidoContainer}>
          <EmptyState
            icon="package"
            title="No tienes un pedido activo"
            message="El administrador debe asignarte un pedido para que puedas comenzar a vender. Contacta a tu supervisor."
          >
            <div className={styles.infoBox} style={{marginTop: '1.5rem', maxWidth: '500px'}}>
              <Icon name="info" size={20} />
              <div>
                <strong>Pedido asignado por Administración</strong>
                <p style={{margin: '0.5rem 0 0 0', fontSize: '0.9rem', opacity: 0.8}}>
                  Solo el administrador puede crear y asignar pedidos a los vendedores. 
                  Los pedidos se asignan del día 5 al 20 de cada mes.
                </p>
              </div>
            </div>
          </EmptyState>
        </div>
      ) : (
        // Hay pedido activo
        <div className={styles.pedidoActivoContainer}>
          {/* Banner de información del pedido asignado */}
          <div className={styles.infoPedidoAsignado} style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            padding: '1.5rem',
            borderRadius: '12px',
            marginBottom: '1.5rem',
            color: 'white',
            boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.75rem' }}>
              <Icon name="check-circle" size={24} />
              <h3 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 600 }}>
                Pedido asignado por Administración
              </h3>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginTop: '1rem' }}>
              <div>
                <div style={{ opacity: 0.9, fontSize: '0.85rem', marginBottom: '0.25rem' }}>Vendedor</div>
                <div style={{ fontSize: '1.1rem', fontWeight: 600 }}>{pedidoActivo.nombreVendedor}</div>
              </div>
              <div>
                <div style={{ opacity: 0.9, fontSize: '0.85rem', marginBottom: '0.25rem' }}>ID Pedido</div>
                <div style={{ fontSize: '1.1rem', fontWeight: 600, fontFamily: 'monospace' }}>{pedidoActivo.idPedido}</div>
              </div>
              <div>
                <div style={{ opacity: 0.9, fontSize: '0.85rem', marginBottom: '0.25rem' }}>Estado</div>
                <div style={{ fontSize: '1.1rem', fontWeight: 600 }}>
                  {(pedidoActivo.estado === 'ABIERTO' || pedidoActivo.estado === 'CONFIRMADO') ? 'Activo' : 'Cerrado'}
                </div>
              </div>
            </div>
          </div>

          {/* Resumen del pedido */}
          <div className={styles.resumenPedido}>
            <div className={styles.resumenCard}>
              <Icon name="calendar" size={20} />
              <div>
                <span className={styles.resumenLabel}>Fecha de creación</span>
                <strong className={styles.resumenValue}>
                  {new Date(pedidoActivo.fechaCreacion).toLocaleDateString('es-ES', {
                    day: '2-digit',
                    month: 'long',
                    year: 'numeric'
                  })}
                </strong>
              </div>
            </div>

            <div className={styles.resumenCard}>
              <Icon name="package" size={20} />
              <div>
                <span className={styles.resumenLabel}>Productos distintos</span>
                <strong className={styles.resumenValue}>
                  {pedidoActivo.totalProductosDistintos}
                </strong>
              </div>
            </div>

            <div className={styles.resumenCard}>
              <Icon name="layers" size={20} />
              <div>
                <span className={styles.resumenLabel}>Total de unidades</span>
                <strong className={styles.resumenValue}>
                  {pedidoActivo.totalItems}
                </strong>
              </div>
            </div>

            <div className={styles.resumenCard}>
              <Icon name="check-circle" size={20} />
              <div>
                <span className={styles.resumenLabel}>Estado</span>
                <strong className={`${styles.resumenValue} ${
                  pedidoActivo.estado === 'ABIERTO' 
                    ? styles.estadoAbierto 
                    : styles.estadoCerrado
                }`}>
                  {pedidoActivo.estado}
                </strong>
              </div>
            </div>
          </div>

          {/* Acciones */}
          {pedidoActivo.estado === 'ABIERTO' && (
            <div className={styles.accionesContainer}>
              <div className={styles.infoBox} style={{marginBottom: '1rem'}}>
                <Icon name="info" size={18} />
                <div>
                  <strong>Stock de venta</strong>
                  <p style={{margin: '0.25rem 0 0 0', fontSize: '0.9rem'}}>
                    Este es tu inventario asignado. Solo puedes vender las prendas que aparecen en esta lista.
                  </p>
                </div>
              </div>
              <button
                className={styles.btnEscanear}
                style={{marginTop: '1rem', padding: '1rem', fontWeight: 'bold', fontSize: '1rem'}}
                onClick={() => setMostrarEscaneo(true)}
              >
                <Icon name="barcode" size={20} /> Escanear y agregar producto
              </button>
              {mostrarEscaneo && (
                <PedidosVendedorEscaneo
                  pedidoActivo={pedidoActivo}
                  onProductoAgregado={(pedidoActualizado) => {
                    setPedidoActivo(pedidoActualizado);
                    setMostrarEscaneo(false);
                  }}
                />
              )}
            </div>
          )}

          {/* Banner de pedido cerrado con devoluciones */}
          {pedidoActivo.estado === 'CERRADO' && (
            <div style={{
              background: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)',
              padding: '1.5rem',
              borderRadius: '12px',
              marginBottom: '1.5rem',
              color: 'white',
              boxShadow: '0 4px 12px rgba(251, 191, 36, 0.3)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.75rem' }}>
                <Icon name="alert-circle" size={24} />
                <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 600 }}>
                  Pedido cerrado - Ciclo finalizado
                </h3>
              </div>
              <p style={{ margin: '0.5rem 0', fontSize: '0.95rem', opacity: 0.95 }}>
                El pedido se cerró el {new Date(pedidoActivo.fechaCierre).toLocaleDateString('es-ES')}. 
                Las prendas no vendidas han sido devueltas automáticamente. 
                Consulta el historial de movimientos para ver el detalle completo.
              </p>
            </div>
          )}

          {/* Lista de productos */}
          {Array.isArray(pedidoActivo.productos) && pedidoActivo.productos.length > 0 ? (
            <div className={styles.productosContainer}>
              <h3 className={styles.productosTitle}>
                <Icon name="list" size={20} />
                Productos en mi pedido
              </h3>
              <div className={styles.productosTable}>
                <div className={styles.productosTableHeader}>
                  <div>ID</div>
                  <div>Código</div>
                  <div>Descripción</div>
                  <div>Stock Asignado</div>
                  <div>Stock Restante</div>
                  <div>Tipo</div>
                </div>
                {pedidoActivo.productos.map((producto) => {
                  // Compatibilidad: usar codigoProducto (nuevo) o idProducto (legacy)
                  const codigo = producto.codigoProducto || producto.idProducto;
                  const idDetalle = producto.idDetalle || producto.idProducto;
                  const descripcion = producto.descripcion || producto.nombreProducto || '';
                  // ✅ MEJORA: Mostrar stock restante real
                  const stockRestante = producto.cantidad_restante ?? producto.cantidad ?? 0;
                  // Usar idDetalle como key única si existe, si no, usar código
                  return (
                    <div key={idDetalle || codigo} className={styles.productosTableRow}>
                      <div className={styles.productoId} title={idDetalle}>
                        {idDetalle ? idDetalle.substring(0, 12) : ''}...
                      </div>
                      <div className={styles.productoNombre}>
                        <strong style={{ fontFamily: 'monospace', color: 'var(--color-primary)' }}>
                          {codigo}
                        </strong>
                      </div>
                      <div className={styles.productoDescripcion}>
                        {descripcion ? (
                          <span>{descripcion}</span>
                        ) : (
                          <span style={{ 
                            opacity: 0.5, 
                            fontStyle: 'italic',
                            fontSize: '0.85rem'
                          }}>
                            Sin descripción
                          </span>
                        )}
                      </div>
                      <div className={styles.productoCantidad}>
                        <span className={styles.cantidadBadge} style={{
                          background: 'rgba(59, 130, 246, 0.15)',
                          color: 'rgb(59, 130, 246)',
                          fontWeight: 500
                        }}>
                          {producto.cantidadInicial || stockRestante} uds
                        </span>
                      </div>
                      <div className={styles.productoCantidad}>
                        <span className={styles.cantidadBadge} style={{
                          background: stockRestante > 5 ? 'var(--color-success)' : 
                                     stockRestante > 0 ? 'var(--color-warning)' : 
                                     'var(--color-error)',
                          fontWeight: 600
                        }}>
                          {stockRestante} uds
                        </span>
                      </div>
                      <div className={styles.productoTipo}>
                        <span style={{
                          padding: '0.25rem 0.5rem',
                          borderRadius: '6px',
                          fontSize: '0.75rem',
                          fontWeight: 500,
                          background: producto.tipoMovimiento === 'PEDIDO' ? 
                                     'rgba(59, 130, 246, 0.15)' : 
                                     'rgba(16, 185, 129, 0.15)',
                          color: producto.tipoMovimiento === 'PEDIDO' ? 
                                 'rgb(59, 130, 246)' : 
                                 'rgb(16, 185, 129)'
                        }}>
                          {producto.tipoMovimiento === 'PEDIDO' ? 'Pedido Inicial' : 'Reposición'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <EmptyState
              icon="inbox"
              title="Pedido vacío"
              message="Agrega productos a tu pedido usando el botón de arriba"
            />
          )}
        </div>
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

export default PedidosVendedor;
