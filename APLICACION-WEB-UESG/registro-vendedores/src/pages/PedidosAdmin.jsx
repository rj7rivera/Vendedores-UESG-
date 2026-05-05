// Página de Pedidos - Vista Administrador con Escaneo de Etiquetas

import { useState, useEffect, useRef } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Button, LoadingSpinner, EmptyState, Toast, Icon, Modal, LogoApp } from '../components/common';
import * as pedidosService from '../services/pedidosService';
import * as metadataService from '../services/productosMetadataService';
import { obtenerVendedoresSupabase } from '../services/vendedoresService';
import dashboardStyles from './Dashboard.module.css';
import styles from './PedidosAdmin.module.css';

export const PedidosAdmin = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();
  
  const [vistaActiva, setVistaActiva] = useState('lista'); // 'lista' | 'crear'
  const [vendedores, setVendedores] = useState([]);
  const [vendedorSeleccionado, setVendedorSeleccionado] = useState('');
  const [pedidoActivo, setPedidoActivo] = useState(null);
  const [pedidos, setPedidos] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [pedidoSeleccionado, setPedidoSeleccionado] = useState(null);
  const [showDetalleModal, setShowDetalleModal] = useState(false);
  const [busqueda, setBusqueda] = useState('');
  const [ciclos, setCiclos] = useState([]); // NUEVO: ciclos disponibles
  
  // Estados para devoluciones
  const [showDevolucionModal, setShowDevolucionModal] = useState(false);
  const [pedidoParaDevolucion, setPedidoParaDevolucion] = useState(null);
  const [sobrantesPedido, setSobrantesPedido] = useState([]);
  
  // Estados para escaneo
  const [codigoEscaneado, setCodigoEscaneado] = useState('');
  const [escaneando, setEscaneando] = useState(false);
  const [ultimoProductoAgregado, setUltimoProductoAgregado] = useState(null);
  const [modoReposicion, setModoReposicion] = useState(false);  // Modo reposición (día 5-20)
  
  // NUEVO: Estados para captura de descripción
  const [codigoPendiente, setCodigoPendiente] = useState(null);
  const [descripcionProducto, setDescripcionProducto] = useState('');
  const [mostrarInputDescripcion, setMostrarInputDescripcion] = useState(false);
  
  const inputEscaneoRef = useRef(null);
  const inputDescripcionRef = useRef(null);
  const timeoutRef = useRef(null);

  // Cargar vendedores, ciclos y pedidos
  const cargarDatos = async () => {
    const vendedoresResult = await obtenerVendedoresSupabase();
    const vendedoresData = vendedoresResult.success ? vendedoresResult.data.filter(v => v.activo) : [];
    const todosPedidos = await pedidosService.obtenerTodosPedidosAdmin();
    const estadisticas = await pedidosService.obtenerEstadisticasPedidos();
    // Cargar ciclos desde Supabase
    const { data: ciclosData } = await supabase.from('ciclos_pedido').select('*');
    console.log('Ciclos cargados desde Supabase:', ciclosData);
    setVendedores(vendedoresData);
    setPedidos(todosPedidos);
    setStats(estadisticas);
    setCiclos(ciclosData || []);
    setLoading(false);
  };

  // ...existing code...

  // Removed LoadingSpinner to fix parsing error

  // ...existing code...

  useEffect(() => {
    (async () => {
      await cargarDatos();
      pedidosService.cerrarPedidosAutomatico();
    })();
  }, []);

  // Auto-focus en input de escaneo
  useEffect(() => {
    if (vistaActiva === 'crear' && pedidoActivo && inputEscaneoRef.current) {
      inputEscaneoRef.current.focus();
    }
  }, [vistaActiva, pedidoActivo]);

  // Limpiar último producto agregado
  useEffect(() => {
    if (ultimoProductoAgregado) {
      const timer = setTimeout(() => setUltimoProductoAgregado(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [ultimoProductoAgregado]);

  // Manejar selección de vendedor
  const handleSeleccionarVendedor = async (vendedorId) => {
    setVendedorSeleccionado(vendedorId);
    if (vendedorId) {
      // Buscar ciclo activo global (no depende de vendedor)
      const hoy = new Date();
      const cicloActivo = ciclos.find(c => {
        const inicio = new Date(c.fecha_inicio);
        const fin = new Date(c.fecha_fin);
        return c.estado === 'ACTIVO' && hoy >= inicio && hoy <= fin;
      });
      if (cicloActivo) {
        const pedido = await pedidosService.obtenerPedidoActivo(vendedorId, cicloActivo.id);
        setPedidoActivo(pedido);
      } else {
        setPedidoActivo(null);
      }
    } else {
      setPedidoActivo(null);
    }
  };

  // Crear pedido para vendedor seleccionado
  const handleGenerarPedido = async () => {
    if (!vendedorSeleccionado) {
      setToast({ message: ' Selecciona un vendedor primero', type: 'error' });
      return;
    }

    const vendedor = vendedores.find(v => v.id === vendedorSeleccionado);
    if (!vendedor) {
      setToast({ message: ' Vendedor no encontrado', type: 'error' });
      return;
    }

    // Buscar ciclo activo global (igual que en handleSeleccionarVendedor)
    const hoy = new Date();
    const cicloActivo = ciclos.find(c => {
      const inicio = new Date(c.fecha_inicio);
      const fin = new Date(c.fecha_fin);
      return c.estado === 'ACTIVO' && hoy >= inicio && hoy <= fin;
    });

    // Llamar a la nueva función crearPedido (sin cicloId)
    const result = await pedidosService.crearPedido(vendedor.id);

    if (result.success) {
      await cargarDatos();
      const pedidosActualizados = await pedidosService.obtenerTodosPedidosAdmin();
      // Buscar el pedido recién creado con estado BORRADOR
      const nuevoPedido = pedidosActualizados.find(p => 
        p.id === result.pedido.id || 
        (cicloActivo && p.vendedor_id === vendedor.id && p.ciclo_id === cicloActivo.id && p.estado === 'BORRADOR')
      );
      if (nuevoPedido) {
        setPedidoActivo(nuevoPedido);
        setToast({ message: ' Pedido generado exitosamente', type: 'success' });
      } else {
        setToast({ message: ' Pedido creado pero no encontrado en la base', type: 'warning' });
      }
      setTimeout(() => {
        if (inputEscaneoRef.current) {
          inputEscaneoRef.current.focus();
        }
      }, 100);
    } else {
      setToast({ message: `❌ ${result.error}`, type: 'error' });
    }
  };

  // Manejar input de escaneo
  const handleInputEscaneo = (valor) => {
    setCodigoEscaneado(valor);
    setEscaneando(true);

    // Limpiar timeout anterior
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Detección automática después de 300ms sin input
    timeoutRef.current = setTimeout(() => {
      setEscaneando(false);
      if (valor.trim().length >= 3) {
        procesarCodigoEscaneado(valor.trim());
      }
    }, 300);
  };

  // Procesar código escaneado (al presionar Enter o automático)
  const handleKeyDownEscaneo = (e) => {
    if (e.key === 'Enter' && codigoEscaneado.trim()) {
      e.preventDefault();
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      setEscaneando(false);
      procesarCodigoEscaneado(codigoEscaneado.trim());
    }
  };

  // Buscar y agregar producto
  const procesarCodigoEscaneado = (codigo) => {
    console.log(' Código escaneado:', codigo);
    
    // ✨ NUEVA LÓGICA: Buscar descripción en metadata
    const descripcionGuardada = metadataService.obtenerDescripcion(codigo);
    
    if (descripcionGuardada) {
      // Autocompletar y agregar directamente
      console.log(' Descripción encontrada:', descripcionGuardada);
      agregarProductoAlPedido(codigo, descripcionGuardada);
    } else {
      // Pedir descripción
      console.log(' Código nuevo, solicitar descripción');
      setCodigoPendiente(codigo);
      setDescripcionProducto('');
      setMostrarInputDescripcion(true);
      
      // Focus en input de descripción
      setTimeout(() => {
        if (inputDescripcionRef.current) {
          inputDescripcionRef.current.focus();
        }
      }, 100);
    }
    
    // Limpiar input de escaneo
    setCodigoEscaneado('');
  };
  
  // Nueva función: Agregar producto con código + descripción
  const agregarProductoAlPedido = async (codigo, descripcion) => {
    console.log('[agregarProductoAlPedido] llamado con:', { codigo, descripcion, pedidoActivo });
    // Validar que el pedido activo tenga un id válido y exista en la base
    if (!pedidoActivo || !pedidoActivo.id) {
      setToast({ message: '❌ No hay pedido activo válido. Por favor, genera un pedido primero.', type: 'error' });
      return;
    }

    const tipoMovimiento = modoReposicion ? 'REPOSICION' : 'PEDIDO';

    const producto = {
      codigoProducto: codigo,
      descripcion: (descripcion || '').trim(),
      cantidad: 1,
      tipoMovimiento
    };

    console.log('➕ Agregando producto:', producto);

    const result = await pedidosService.agregarProductoPedido(
      pedidoActivo.id,
      producto
    );

    if (result.success) {
      if ((descripcion || '').trim()) {
        metadataService.guardarDescripcion(codigo, descripcion);
      }

      // Recargar el pedido actualizado desde la base de datos
      const pedidoActualizado = await pedidosService.obtenerPedidoPorId(pedidoActivo.id);
      setPedidoActivo(pedidoActualizado);
      setUltimoProductoAgregado((descripcion || '').trim() ? descripcion : codigo);

      setTimeout(() => cargarDatos(), 0);

      const textoProducto = (descripcion || '').trim() ? `${descripcion} (${codigo})` : codigo;
      const mensaje = modoReposicion
        ? ` Reposición: ${textoProducto}`
        : ` ${textoProducto} agregado`;

      setToast({ message: mensaje, type: 'success' });
      playSuccessSound();

      setMostrarInputDescripcion(false);
      setCodigoPendiente(null);
      setDescripcionProducto('');
    } else {
      setToast({ message: `❌ ${result.error}`, type: 'error' });
      playErrorSound();
    }

    setTimeout(() => {
      if (inputEscaneoRef.current) {
        inputEscaneoRef.current.focus();
      }
    }, 100);
  };
  
  // Confirmar producto con descripción capturada
  const confirmarProductoConDescripcion = () => {
    if (!codigoPendiente) return;
    
    // Validar descripción
    const validacion = metadataService.validarDescripcion(descripcionProducto);
    if (!validacion.valida) {
      setToast({ message: `⚠️ ${validacion.error}`, type: 'error' });
      return;
    }
    
    agregarProductoAlPedido(codigoPendiente, descripcionProducto);
  };
  
  // Omitir descripción
  const omitirDescripcion = () => {
    if (!codigoPendiente) return;
    agregarProductoAlPedido(codigoPendiente, '');
  };

  // Sonidos de feedback
  const playSuccessSound = () => {
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.value = 800;
      oscillator.type = 'sine';
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.1);
    } catch {
      console.warn('No se pudo reproducir sonido');
    }
  };

  const playErrorSound = () => {
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.value = 200;
      oscillator.type = 'sawtooth';
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.2);
    } catch {
      console.warn('No se pudo reproducir sonido');
    }
  };

  // Modificar cantidad
  const handleCambiarCantidad = (idProducto, delta, tipoMovimiento = 'PEDIDO') => {
    const productoIndex = pedidoActivo.productos.findIndex(p => 
      p.idProducto === idProducto && p.tipoMovimiento === tipoMovimiento
    );
    if (productoIndex === -1) return;

    const nuevaCantidad = pedidoActivo.productos[productoIndex].cantidad + delta;
    
    if (nuevaCantidad <= 0) {
      // Eliminar producto
      handleEliminarProducto(idProducto, tipoMovimiento);
      return;
    }

    // Actualizar cantidad localmente para feedback inmediato
    const pedidoActualizado = { ...pedidoActivo };
    pedidoActualizado.productos = [...pedidoActivo.productos];
    pedidoActualizado.productos[productoIndex] = {
      ...pedidoActualizado.productos[productoIndex],
      cantidad: nuevaCantidad
    };
    
    // Recalcular totales inmediatamente
    pedidoActualizado.totalItems = pedidoActualizado.productos.reduce((sum, p) => sum + p.cantidad, 0);
    pedidoActualizado.unidadesPedidoInicial = pedidoActualizado.productos
      .filter(p => p.tipoMovimiento === 'PEDIDO')
      .reduce((sum, p) => sum + p.cantidad, 0);
    pedidoActualizado.unidadesReposicion = pedidoActualizado.productos
      .filter(p => p.tipoMovimiento === 'REPOSICION')
      .reduce((sum, p) => sum + p.cantidad, 0);

    setPedidoActivo(pedidoActualizado);
    
    // Guardar en DB
    const result = pedidosService.agregarProductoPedido(
      pedidoActivo.id,
      {
        ...pedidoActualizado.productos[productoIndex],
        cantidad: delta
      }
    );

    if (result.success) {
      setTimeout(() => cargarDatos(), 0);
    } else {
      // Revertir cambio si falló
      setPedidoActivo(pedidoActivo);
      setToast({ message: `❌ ${result.error}`, type: 'error' });
    }
  };

  // Eliminar producto
  const handleEliminarProducto = (idProducto, tipoMovimiento = null) => {
    const result = pedidosService.eliminarProductoPedido(
      pedidoActivo.id, 
      idProducto,
      tipoMovimiento
    );
    
    if (result.success) {
      setPedidoActivo(result.pedido);
      setToast({ message: '✅ Producto eliminado', type: 'success' });
      setTimeout(() => cargarDatos(), 0);
    } else {
      setToast({ message: `❌ ${result.error}`, type: 'error' });
    }
  };

  // Guardar pedido
  const handleGuardarPedido = () => {
    setToast({ message: '✅ Pedido guardado correctamente', type: 'success' });
    setTimeout(() => cargarDatos(), 0);
  };

  // Cerrar pedido activo
  const handleCerrarPedidoActivo = () => {
    if (!window.confirm('¿Cerrar este pedido? El stock será asignado automáticamente al vendedor.')) {
      return;
    }

    const result = pedidosService.cerrarPedidoManual(pedidoActivo.id);
    
    if (result.success) {
      setToast({ message: result.mensaje || '✅ Pedido cerrado correctamente', type: 'success' });
      setPedidoActivo(null);
      setVendedorSeleccionado('');
      setVistaActiva('lista');
      setTimeout(() => cargarDatos(), 0);
    } else {
      setToast({ message: `❌ ${result.error}`, type: 'error' });
    }
  };

  // Botón para confirmar pedido (cambiar a CONFIRMADO)
  const handleConfirmarPedido = async (pedidoId) => {
    const result = await pedidosService.confirmarPedido(pedidoId);
    if (result.success) {
      setToast({ message: '✅ Pedido confirmado correctamente', type: 'success' });
      setTimeout(() => cargarDatos(), 0);
    } else {
      setToast({ message: `❌ ${result.error}`, type: 'error' });
    }
  };

  // Filtrar pedidos
  const pedidosFiltrados = pedidos.filter(pedido => {
    if (!busqueda.trim()) return true;
    
    const busquedaLower = busqueda.toLowerCase();
    return (
      pedido.nombreVendedor.toLowerCase().includes(busquedaLower) ||
      pedido.idVendedor.toLowerCase().includes(busquedaLower) ||
      pedido.id.toLowerCase().includes(busquedaLower)
    );
  });

  // Ver detalle del pedido (carga productos desde Supabase)
  const verDetalle = async (pedido) => {
    console.log('Ver detalle clickeado:', pedido);
    // Traer el pedido completo con productos desde Supabase
    const pedidoCompleto = await pedidosService.obtenerPedidoPorId(pedido.id);
    setPedidoSeleccionado(pedidoCompleto || pedido);
    // Esperar a que React actualice el estado antes de mostrar el modal
    setTimeout(() => setShowDetalleModal(true), 0);
  };

  // Cerrar pedido manualmente
  const cerrarPedido = (pedido) => {
    const mensaje = pedido.estado === 'ABIERTO'
      ? `¿Cerrar el pedido de ${pedido.nombreVendedor}?`
      : `¿Confirmar cierre del pedido de ${pedido.nombreVendedor}?`;
      
    if (!window.confirm(mensaje)) {
      return;
    }
    
    const result = pedidosService.cerrarPedidoManual(pedido.id);
    
    if (result.success) {
      if (result.estado === 'PENDIENTE_DEVOLUCION') {
        setToast({ message: `⏸️ ${result.mensaje}`, type: 'warning' });
      } else {
        setToast({ message: result.mensaje || '✅ Pedido cerrado correctamente', type: 'success' });
      }
      setTimeout(() => cargarDatos(), 0);
    } else {
      setToast({ message: `❌ ${result.error}`, type: 'error' });
    }
  };

  // 🆕 Abrir modal de devolución
  const abrirModalDevolucion = (pedido) => {
    const sobrantes = pedidosService.obtenerSobrantesPedido(pedido.id);
    setPedidoParaDevolucion(pedido);
    setSobrantesPedido(sobrantes);
    setShowDevolucionModal(true);
  };

  // 🆕 Registrar devolución
  const handleRegistrarDevolucion = () => {
    if (!pedidoParaDevolucion) return;
    
    // Crear array de devoluciones (devolver todo el sobrante)
    const devolucion = sobrantesPedido
      .filter(s => s.sobrante > 0)
      .map(s => ({
        idProducto: s.idProducto,
        cantidadDevuelta: s.sobrante
      }));
    
    const result = pedidosService.registrarDevolucion(
      pedidoParaDevolucion.id,
      devolucion,
      'admin'
    );
    
    if (result.success) {
      setToast({ message: result.mensaje, type: 'success' });
      setShowDevolucionModal(false);
      setPedidoParaDevolucion(null);
      setSobrantesPedido([]);
      setTimeout(() => cargarDatos(), 0);
    } else {
      setToast({ message: `❌ ${result.error}`, type: 'error' });
    }
  };



  // Limpiar todos los pedidos (elimina detalles primero)
  const handleLimpiarTodosPedidos = async () => {
    if (!window.confirm('⚠️ ¿ELIMINAR TODOS LOS PEDIDOS? Esta acción no se puede deshacer. Se borrarán permanentemente del sistema.')) {
      return;
    }
    
    try {
      // Paso 1: Eliminar todas las devoluciones si existen
      const { error: errorDevoluciones } = await supabase
        .from('devoluciones')
        .delete()
        .not('id', 'is', null);
      
      if (errorDevoluciones) {
        console.error('Error eliminando devoluciones:', errorDevoluciones);
      }

      // Paso 2: Eliminar todos los detalles de pedidos
      const { error: errorDetalles } = await supabase
        .from('pedido_detalle')
        .delete()
        .not('id', 'is', null);
      
      if (errorDetalles) {
        console.error('Error eliminando detalles:', errorDetalles);
        setToast({ message: '❌ Error al eliminar detalles de pedidos', type: 'error' });
        return;
      }
      
      // Paso 3: Eliminar todos los pedidos
      const { error: errorPedidos } = await supabase
        .from('pedidos')
        .delete()
        .not('id', 'is', null);
      
      if (errorPedidos) {
        console.error('Error eliminando pedidos:', errorPedidos);
        setToast({ message: '❌ Error al eliminar pedidos: ' + (errorPedidos.message || 'Intenta nuevamente'), type: 'error' });
        return;
      }
      
      setToast({ message: '✅ Todos los pedidos han sido eliminados correctamente', type: 'success' });
      
      // Recargar datos después de la eliminación
      await new Promise(resolve => setTimeout(resolve, 800));
      await cargarDatos();
    } catch (error) {
      console.error('Error en handleLimpiarTodosPedidos:', error);
      setToast({ message: '❌ Error inesperado: ' + error.message, type: 'error' });
    }
  };

  const handleLogout = () => {
    if (window.confirm('¿Cerrar sesión?')) {
      logout();
      navigate('/');
    }
  };


  if (loading) {
    return <LoadingSpinner message="Cargando pedidos..." />;
  }
  const ventana = pedidosService.verificarVentanaPedidos();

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
                Gestión de Pedidos
              </h1>
              <div className={dashboardStyles['dashboard-subtitle']} style={{ opacity: 0.7 }}>
                <Icon name="shield" size={14} />
                <span>Administrador</span>
                {stats && (
                  <>
                    <span>•</span>
                    <span>{stats.totalPedidos} pedido{stats.totalPedidos !== 1 ? 's' : ''}</span>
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

      {/* Tabs de navegacion  */}
      <div className={styles.tabsContainer}>
        <button
          className={`${styles.tab} ${vistaActiva === 'crear' ? styles.tabActivo : ''}`}
          onClick={() => setVistaActiva('crear')}
        >
          <Icon name="plus-circle" size={18} />
          Crear/Editar Pedido
        </button>
        <button
          className={`${styles.tab} ${vistaActiva === 'lista' ? styles.tabActivo : ''}`}
          onClick={() => setVistaActiva('lista')}
        >
          <Icon name="list" size={18} />
          Lista de Pedidos
        </button>
      </div>

      {/* Contenedor con padding */}
      <div style={{ padding: '0 2rem', maxWidth: '1600px', margin: '0 auto' }}>
        {/* Estado ventana */}
        <div className={`${styles.ventanaBanner} ${ventana.enVentana ? styles.ventanaActiva : styles.ventanaCerrada}`}>
          <Icon name={ventana.enVentana ? "check-circle" : "x-circle"} size={20} />
          <span>{ventana.mensaje}</span>
        </div>

      {/* VISTA: CREAR/EDITAR PEDIDO */}
      {vistaActiva === 'crear' && (
        <div className={styles.crearPedidoContainer}>
          {/* Selector de Vendedor */}
          <div className={styles.selectorVendedor}>
            <label className={styles.selectorLabel}>
              <Icon name="user" size={18} />
              Seleccionar Vendedor
            </label>
            <select
              className={styles.selectorSelect}
              value={vendedorSeleccionado}
              onChange={(e) => handleSeleccionarVendedor(e.target.value)}
              disabled={!ventana.enVentana || vendedores.length === 0}
            >
              <option value="">
                {vendedores.length === 0 
                  ? '-- No hay vendedores activos --' 
                  : '-- Seleccione un vendedor --'}
              </option>
              {vendedores.map((vendedor) => (
                <option key={vendedor.id} value={vendedor.id}>
                  {vendedor.nombres} {vendedor.apellidos}
                </option>
              ))}
            </select>
            {vendedores.length === 0 && (
              <div className={styles.alertWarning} style={{marginTop: '0.5rem'}}>
                <Icon name="alert-circle" size={18} />
                <span>No hay vendedores activos. Por favor registra vendedores primero.</span>
              </div>
            )}
          </div>

          {/* Botón Generar Pedido */}
          {vendedorSeleccionado && !pedidoActivo && ventana.enVentana && (
            <div className={styles.generarPedidoSection}>
              <div className={styles.infoBox}>
                <Icon name="info" size={20} />
                <div>
                  <strong>No hay pedido activo</strong>
                  <p>Este vendedor no tiene un pedido creado para este ciclo. Genera uno para comenzar.</p>
                </div>
              </div>
              <Button
                variant="primary"
                onClick={handleGenerarPedido}
                style={{
                  padding: '1rem 2rem',
                  fontSize: '1.1rem',
                  gap: '0.75rem',
                  boxShadow: '0 4px 12px rgba(37, 99, 235, 0.3)'
                }}
              >
                <Icon name="plus-circle" size={22} />
                Generar Pedido
              </Button>
            </div>
          )}

          {/* Pedido Activo - Zona de Escaneo */}
          {pedidoActivo && (
            <div className={styles.pedidoActivoSection}>
              {/* Header del Pedido */}
              <div className={styles.pedidoActivoHeader}>
                <div>
                  <h2 className={styles.pedidoActivoTitulo}>
                    <Icon name="package" size={24} />
                    Pedido Activo
                  </h2>
                  <p className={styles.pedidoActivoInfo}>
                    Vendedor: <strong>{pedidoActivo.nombreVendedor}</strong> •
                    ID: {pedidoActivo.id} • 
                    Creado: {new Date(pedidoActivo.fechaCreacion).toLocaleDateString('es-ES')}
                  </p>
                </div>
                <div className={styles.pedidoActivoStats}>
                  <div className={styles.statPill}>
                    <Icon name="package" size={16} />
                    <span>{pedidoActivo.totalProductosDistintos || 0} productos</span>
                  </div>
                  <div className={styles.statPill}>
                    <Icon name="layers" size={16} />
                    <span>{pedidoActivo.totalItems || 0} unidades</span>
                  </div>
                </div>
              </div>
              
              {/* Indicador de Cupo */}
              <div className={styles.cupoIndicador}>
                <div className={styles.cupoInfo}>
                  <div className={styles.cupoLabel}>
                    <Icon name="shopping-cart" size={18} />
                    <span>Pedido Inicial: {pedidoActivo.unidadesPedidoInicial || 0} / {pedidoActivo.cupoMaximo || 40} prendas</span>
                  </div>
                  {(pedidoActivo.unidadesReposicion || 0) > 0 && (
                    <div className={styles.cupoLabel} style={{ color: '#10b981' }}>
                      <Icon name="refresh-cw" size={18} />
                      <span>Reposiciones: {pedidoActivo.unidadesReposicion} prendas</span>
                    </div>
                  )}
                </div>
                <div className={styles.cupoBarraContainer}>
                  <div 
                    className={styles.cupoBarra}
                    style={{ 
                      width: `${Math.min((pedidoActivo.unidadesPedidoInicial || 0) / (pedidoActivo.cupoMaximo || 40) * 100, 100)}%`,
                      backgroundColor: (pedidoActivo.unidadesPedidoInicial || 0) >= (pedidoActivo.cupoMaximo || 40) ? '#ef4444' : '#2563eb'
                    }}
                  />
                </div>
              </div>

              {/* Zona de Escaneo */}
              {ventana.enVentana && (
                <div className={styles.escaneoSection}>
                  <div className={styles.escaneoHeader}>
                    <div>
                      <h3 className={styles.escaneoTitulo}>
                        <Icon name="maximize" size={20} />
                        Escaneo de Etiquetas
                      </h3>
                      <p className={styles.escaneoSubtitulo}>
                        Usa el lector de código de barras o ingresa el código manualmente
                      </p>
                    </div>
                    {ultimoProductoAgregado && (
                      <div className={styles.ultimoAgregado}>
                        <Icon name="check-circle" size={18} />
                        <span>Último agregado: <strong>{ultimoProductoAgregado}</strong></span>
                      </div>
                    )}
                  </div>
                  
                  {/* Switch Modo Reposición */}
                  <div className={styles.modoReposicionContainer}>
                    <label className={styles.modoReposicionSwitch}>
                      <input 
                        type="checkbox" 
                        checked={modoReposicion}
                        onChange={(e) => setModoReposicion(e.target.checked)}
                      />
                      <span className={styles.switchSlider}></span>
                    </label>
                    <div className={styles.modoReposicionInfo}>
                      <div className={styles.modoReposicionLabel}>
                        <Icon name={modoReposicion ? "refresh-cw" : "shopping-cart"} size={18} />
                        <strong>{modoReposicion ? 'Modo Reposición' : 'Modo Pedido Inicial'}</strong>
                      </div>
                      <p className={styles.modoReposicionDesc}>
                        {modoReposicion 
                          ? 'Agregando productos como reposición (sin límite de cupo)' 
                          : `Agregando al pedido inicial (cupo: ${pedidoActivo.cupoMaximo || 40} prendas)`
                        }
                      </p>
                    </div>
                  </div>

                  <div className={styles.escaneoInputContainer}>
                    <div className={`${styles.escaneoIcon} ${escaneando ? styles.escaneandoActive : ''}`}>
                      <Icon name={escaneando ? "loader" : "maximize"} size={32} />
                    </div>
                    <input
                      ref={inputEscaneoRef}
                      type="text"
                      className={`${styles.escaneoInput} ${escaneando ? styles.inputEscaneando : ''}`}
                      placeholder="Escanea el código de barras..."
                      value={codigoEscaneado}
                      onChange={(e) => handleInputEscaneo(e.target.value)}
                      onKeyDown={handleKeyDownEscaneo}
                      autoFocus
                    />
                    <div className={styles.escaneoStatus}>
                      {escaneando ? (
                        <span className={styles.statusEscaneando}>
                          <Icon name="loader" size={14} />
                          Escaneando...
                        </span>
                      ) : (
                        <span className={styles.statusListo}>
                          <Icon name="check-circle" size={14} />
                          Listo para escanear
                        </span>
                      )}
                    </div>
                  </div>

                  <div className={styles.escaneoHint}>
                    <Icon name="info" size={14} />
                    <span>El lector agregará automáticamente los productos. También puedes escribir el código y presionar Enter.</span>
                  </div>
                  
                  {/* NUEVO: Captura de descripción */}
                  {mostrarInputDescripcion && codigoPendiente && (
                    <div style={{
                      marginTop: '1.5rem',
                      padding: '1.5rem',
                      background: 'rgba(59, 130, 246, 0.1)',
                      border: '2px solid rgba(59, 130, 246, 0.3)',
                      borderRadius: '12px',
                      animation: 'fadeIn 0.3s ease'
                    }}>
                      <div style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '0.75rem',
                        marginBottom: '1rem'
                      }}>
                        <Icon name="file-text" size={20} style={{ color: '#3b82f6' }} />
                        <div>
                          <strong style={{ fontSize: '1rem', display: 'block', marginBottom: '0.25rem' }}>
                            Código escaneado: {codigoPendiente}
                          </strong>
                          <span style={{ fontSize: '0.85rem', opacity: 0.8 }}>
                            Escribe una descripción para este producto
                          </span>
                        </div>
                      </div>
                      
                      <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                        <div style={{ flex: 1 }}>
                          <input
                            ref={inputDescripcionRef}
                            type="text"
                            placeholder="Ej: pantalón táctico, chaleco verde, botas negras..."
                            value={descripcionProducto}
                            onChange={(e) => setDescripcionProducto(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' && descripcionProducto.trim()) {
                                confirmarProductoConDescripcion();
                              } else if (e.key === 'Escape') {
                                omitirDescripcion();
                              }
                            }}
                            maxLength={metadataService.MAX_DESCRIPCION}
                            style={{
                              width: '100%',
                              padding: '0.75rem 1rem',
                              background: 'var(--bg-secondary)',
                              border: '2px solid var(--border-color)',
                              borderRadius: '8px',
                              color: 'var(--text-primary)',
                              fontSize: '1rem'
                            }}
                          />
                          <div style={{ 
                            fontSize: '0.75rem', 
                            color: 'var(--text-tertiary)',
                            marginTop: '0.25rem',
                            textAlign: 'right'
                          }}>
                            {descripcionProducto.length} / {metadataService.MAX_DESCRIPCION}
                          </div>
                        </div>
                        
                        <Button
                          variant="primary"
                          onClick={confirmarProductoConDescripcion}
                          disabled={!descripcionProducto.trim()}
                          style={{ padding: '0.75rem 1.5rem', whiteSpace: 'nowrap' }}
                        >
                          <Icon name="check" size={16} />
                          Agregar
                        </Button>
                        
                        <Button
                          variant="outline"
                          onClick={omitirDescripcion}
                          style={{ padding: '0.75rem 1rem' }}
                          title="Omitir descripción"
                        >
                          <Icon name="skip-forward" size={16} />
                        </Button>
                      </div>
                      
                      <div style={{
                        marginTop: '0.75rem',
                        padding: '0.5rem 0.75rem',
                        background: 'rgba(251, 191, 36, 0.1)',
                        border: '1px solid rgba(251, 191, 36, 0.3)',
                        borderRadius: '6px',
                        fontSize: '0.8rem',
                        color: 'var(--text-secondary)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem'
                      }}>
                        <Icon name="info" size={12} />
                        <span>
                          Presiona <kbd style={{ padding: '0.125rem 0.375rem', background: 'var(--bg-tertiary)', borderRadius: '4px' }}>Enter</kbd> para agregar 
                          o <kbd style={{ padding: '0.125rem 0.375rem', background: 'var(--bg-tertiary)', borderRadius: '4px' }}>Esc</kbd> para omitir
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Lista de Productos */}
              <div className={styles.productosSection}>
                <h3 className={styles.productosTitulo}>
                  Productos en el Pedido ({pedidoActivo?.totalProductosDistintos || 0})
                </h3>

                {pedidoActivo && pedidoActivo.productos && pedidoActivo.productos.length === 0 ? (
                  <EmptyState
                    icon="inbox"
                    title="Sin productos"
                    message="Escanea etiquetas para agregar productos a este pedido"
                  />
                ) : (
                  pedidoActivo && pedidoActivo.productos && (
                    <>
                      <div className={styles.productosLista}>
                        {(pedidoActivo.productos || []).map((producto, index) => {
                          const codigo = producto.codigoProducto || producto.idProducto;
                          // Si no hay descripción, mostrar 'Sin descripción'
                          const descripcion = producto.descripcion && producto.descripcion.trim() ? producto.descripcion : (producto.nombreProducto && producto.nombreProducto.trim() ? producto.nombreProducto : 'Sin descripción');
                          const idDetalle = producto.idDetalle || producto.idProducto;
                          return (
                            <div
                              key={`${idDetalle}-${producto.tipoMovimiento || 'PEDIDO'}-${index}`}
                              className={styles.productoItem}
                            >
                              <div className={styles.productoInfo}>
                                <div className={styles.productoNombre}>
                                  <Icon name="package" size={18} />
                                  <strong style={{ fontFamily: 'monospace', color: 'var(--color-primary)' }}>
                                    {codigo}
                                  </strong>
                                  {producto.tipoMovimiento === 'REPOSICION' && (
                                    <span className={styles.badgeReposicion}>
                                      <Icon name="refresh-cw" size={12} />
                                      Reposición
                                    </span>
                                  )}
                                </div>
                                <div className={styles.productoDetalles}>
                                  <span className={styles.productoId}>ID: {idDetalle}</span>
                                  <>
                                    <span>•</span>
                                    <span className={styles.productoDesc} style={!producto.descripcion || !producto.descripcion.trim() ? { opacity: 0.5, fontStyle: 'italic' } : {}}>
                                      {descripcion}
                                    </span>
                                  </>
                                </div>
                              </div>
                              <div className={styles.productoAcciones}>
                                <div className={styles.cantidadControl}>
                                  <button
                                    className={styles.cantidadBtn}
                                    onClick={() => handleCambiarCantidad(codigo, -1, producto.tipoMovimiento)}
                                    disabled={!ventana.enVentana}
                                  >
                                    −
                                  </button>
                                  <span className={styles.cantidadValor}>{producto.cantidad}</span>
                                  <button
                                    className={styles.cantidadBtn}
                                    onClick={() => handleCambiarCantidad(codigo, 1, producto.tipoMovimiento)}
                                    disabled={!ventana.enVentana}
                                  >
                                    +
                                  </button>
                                </div>
                                <button
                                  className={styles.eliminarBtn}
                                  onClick={() => handleEliminarProducto(codigo, producto.tipoMovimiento)}
                                  disabled={!ventana.enVentana}
                                  title="Eliminar producto"
                                >
                                  <Icon name="trash-2" size={18} />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      {pedidoActivo.productos.length > 0 && (
                        <div className={styles.accionesPedido}>
                          <Button
                            variant="primary"
                            onClick={handleGuardarPedido}
                            style={{ gap: '0.5rem' }}
                          >
                            <Icon name="save" size={18} />
                            Guardar Pedido
                          </Button>
                          <Button
                            variant="danger"
                            onClick={handleCerrarPedidoActivo}
                            style={{ gap: '0.5rem' }}
                          >
                            <Icon name="x-circle" size={18} />
                            Cerrar Pedido
                          </Button>
                        </div>
                      )}
                    </>
                  )
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* VISTA: LISTA DE PEDIDOS */}
      {vistaActiva === 'lista' && (
        <>
          {/* Estadísticas */}
          {stats && (
            <div className={styles.statsGrid}>
              <div className={styles.statCard}>
                <Icon name="package" size={28} className={styles.statIcon} />
                <div>
                  <span className={styles.statLabel}>Total Pedidos</span>
                  <strong className={styles.statValue}>{stats.totalPedidos}</strong>
                </div>
              </div>

              <div className={styles.statCard}>
                <Icon name="check-circle" size={28} className={`${styles.statIcon} ${styles.iconSuccess}`} />
                <div>
                  <span className={styles.statLabel}>Abiertos</span>
                  <strong className={`${styles.statValue} ${styles.valueSuccess}`}>{stats.pedidosAbiertos}</strong>
                </div>
              </div>

              <div className={styles.statCard}>
                <Icon name="clock" size={28} className={`${styles.statIcon} ${styles.iconWarning}`} />
                <div>
                  <span className={styles.statLabel}>Pend. Devolución</span>
                  <strong className={`${styles.statValue} ${styles.valueWarning}`}>{stats.pedidosPendientes || 0}</strong>
                </div>
              </div>

              <div className={styles.statCard}>
                <Icon name="x-circle" size={28} className={`${styles.statIcon} ${styles.iconDanger}`} />
                <div>
                  <span className={styles.statLabel}>Cerrados</span>
                  <strong className={`${styles.statValue} ${styles.valueDanger}`}>{stats.pedidosCerrados}</strong>
                </div>
              </div>
            </div>
          )}

          {/* Búsqueda */}
          <div className={styles.searchContainer}>
            <div className={styles.searchBox}>
              <Icon name="search" size={18} className={styles.searchIcon} />
              <input
                type="text"
                placeholder="Buscar por vendedor o ID de pedido..."
                className={styles.searchInput}
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
              />
            </div>
            <Button
              variant="outline"
              onClick={handleLimpiarTodosPedidos}
              style={{ 
                gap: '0.5rem',
                borderColor: '#ef4444',
                color: '#ef4444'
              }}
            >
              <Icon name="trash-2" size={18} />
              Limpiar Todos
            </Button>
          </div>

          {/* Lista de pedidos */}
          {pedidosFiltrados.length === 0 ? (
            <EmptyState
              icon="inbox"
              title="No hay pedidos"
              message={
                busqueda.trim()
                  ? 'No se encontraron pedidos con ese criterio'
                  : 'Aún no hay pedidos registrados en el sistema'
              }
            />
          ) : (
            <div className={styles.pedidosGrid}>
              {pedidosFiltrados.map((pedido) => (
                <div key={pedido.id} className={styles.pedidoCard}>
                  {/* Header */}
                  <div className={styles.pedidoCardHeader}>
                    <div>
                      <h3 className={styles.vendedorNombre}>{pedido.nombreVendedor}</h3>
                      <p className={styles.pedidoId}>ID: {pedido.id}</p>
                    </div>
                    <span className={`${styles.estadoBadge} ${
                      pedido.estado === 'ABIERTO' ? styles.estadoAbierto : 
                      pedido.estado === 'PENDIENTE_DEVOLUCION' ? styles.estadoPendiente :
                      styles.estadoCerrado
                    }`}>
                      {pedido.estado === 'PENDIENTE_DEVOLUCION' ? 'PEND. DEV.' : pedido.estado}
                    </span>
                  </div>

                  {/* Stats */}
                  <div className={styles.pedidoStats}>
                    <div className={styles.statItem}>
                      <Icon name="calendar" size={16} />
                      <span>
                        {new Date(pedido.fechaCreacion).toLocaleDateString('es-ES', {
                          day: '2-digit',
                          month: 'short'
                        })}
                      </span>
                    </div>
                    <div className={styles.statItem}>
                      <Icon name="package" size={16} />
                      <span>{pedido.totalProductosDistintos} productos</span>
                    </div>
                    <div className={styles.statItem}>
                      <Icon name="layers" size={16} />
                      <span>{pedido.totalItems} unidades</span>
                    </div>
                  </div>

                  {/* Acciones */}
                  <div className={styles.pedidoActions}>
                    <Button
                      variant="outline"
                      size="small"
                      onClick={async () => await verDetalle(pedido)}
                      style={{ flex: 1 }}
                    >
                      <Icon name="eye" size={16} />
                      Ver Detalle
                    </Button>
                    
                    {pedido.estado === 'ABIERTO' && (
                      <Button
                        variant="danger"
                        size="small"
                        onClick={() => cerrarPedido(pedido)}
                      >
                        <Icon name="x" size={16} />
                        Cerrar
                      </Button>
                    )}
                    
                    {pedido.estado === 'PENDIENTE_DEVOLUCION' && (
                      <Button
                        variant="warning"
                        size="small"
                        onClick={() => abrirModalDevolucion(pedido)}
                      >
                        <Icon name="rotate-ccw" size={16} />
                        Devolución
                      </Button>
                    )}

                    {pedido.estado === 'BORRADOR' && (
                      <Button
                        variant="success"
                        size="small"
                        onClick={() => handleConfirmarPedido(pedido.id)}
                        style={{ marginLeft: '0.5rem' }}
                      >
                        <Icon name="check-circle" size={16} />
                        Confirmar
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      </div>{/* Fin contenedor con padding */}

      {/* Modal de Detalle */}
      {showDetalleModal && pedidoSeleccionado && (
        <Modal
          isOpen={showDetalleModal}
          onClose={() => setShowDetalleModal(false)}
          title={`Pedido de ${pedidoSeleccionado.nombreVendedor}`}
          maxWidth="800px"
        >
          <div className={styles.detalleModal}>
            {/* Info del pedido */}
            <div className={styles.detalleInfo}>
              <div className={styles.detalleRow}>
                <span>ID Pedido:</span>
                <strong>{pedidoSeleccionado.id}</strong>
              </div>
              <div className={styles.detalleRow}>
                <span>Vendedor:</span>
                <strong>{pedidoSeleccionado.nombreVendedor}</strong>
              </div>
              <div className={styles.detalleRow}>
                <span>Fecha de creación:</span>
                <strong>
                  {new Date(pedidoSeleccionado.fechaCreacion).toLocaleString('es-ES')}
                </strong>
              </div>
              <div className={styles.detalleRow}>
                <span>Estado:</span>
                <span className={`${styles.estadoBadge} ${
                  pedidoSeleccionado.estado === 'ABIERTO' ? styles.estadoAbierto : styles.estadoCerrado
                }`}>
                  {pedidoSeleccionado.estado}
                </span>
              </div>
            </div>

            {/* Tabla de productos */}
            <div className={styles.detalleProductos}>
              <h4>Productos ({pedidoSeleccionado.totalProductosDistintos})</h4>
              {pedidoSeleccionado.productos.length > 0 ? (
                <div className={styles.detalleTabla}>
                  <div className={styles.detalleTablaHeader}>
                    <div>ID</div>
                    <div>Producto</div>
                    <div>Descripción</div>
                    <div>Cantidad</div>
                  </div>
                  {pedidoSeleccionado.productos.map((producto) => (
                    <div key={producto.idProducto} className={styles.detalleTablaRow}>
                      <div className={styles.productoIdCell}>{producto.idProducto}</div>
                      <div className={styles.productoNombreCell}>{producto.nombreProducto}</div>
                      <div className={styles.productoDescCell}>{(producto.descripcion && producto.descripcion.trim()) ? producto.descripcion : 'Sin descripción'}</div>
                      <div className={styles.productoCantCell}>
                        <span className={styles.cantidadBadge}>{producto.cantidad} uds</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className={styles.sinProductos}>Sin productos agregados</p>
              )}
            </div>

            {/* Total */}
            <div className={styles.detalleTotal}>
              <strong>Total de unidades:</strong>
              <span className={styles.totalValue}>{pedidoSeleccionado.totalItems}</span>
            </div>
          </div>
        </Modal>
      )}

      {/* 🆕 Modal de Devolución */}
      {showDevolucionModal && pedidoParaDevolucion && (
        <Modal
          show={showDevolucionModal}
          onClose={() => {
            setShowDevolucionModal(false);
            setPedidoParaDevolucion(null);
            setSobrantesPedido([]);
          }}
          title={`Registrar Devolución - ${pedidoParaDevolucion.nombreVendedor}`}
          size="large"
        >
          <div className={styles.devolucionModal}>
            {/* Advertencia */}
            <div className={styles.alertaDevolucion}>
              <Icon name="alert-triangle" size={24} />
              <div>
                <strong>Confirmar devolución de sobrantes</strong>
                <p>Se devolverán las siguientes prendas al inventario central y el pedido se cerrará definitivamente.</p>
              </div>
            </div>

            {/* Tabla de sobrantes */}
            <div className={styles.detalleProductos}>
              <h4>Productos a devolver ({sobrantesPedido.length})</h4>
              <div className={styles.detalleTabla}>
                <div className={styles.detalleTablaHeader}>
                  <div>Producto</div>
                  <div>Asignado</div>
                  <div>Vendido</div>
                  <div>Sobrante</div>
                </div>
                {sobrantesPedido.map((producto) => (
                  <div key={producto.idProducto} className={styles.detalleTablaRow}>
                    <div className={styles.productoNombreCell}>{producto.nombreProducto}</div>
                    <div>{producto.asignado} uds</div>
                    <div>{producto.vendido} uds</div>
                    <div>
                      <span className={styles.cantidadBadge} style={{ background: 'rgba(245, 158, 11, 0.2)', color: '#f59e0b' }}>
                        {producto.sobrante} uds
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Total a devolver */}
            <div className={styles.detalleTotal}>
              <strong>Total prendas a devolver:</strong>
              <span className={styles.totalValue} style={{ color: '#f59e0b' }}>
                {sobrantesPedido.reduce((sum, p) => sum + p.sobrante, 0)} unidades
              </span>
            </div>

            {/* Acciones */}
            <div className={styles.accionesPedido}>
              <Button
                variant="outline"
                onClick={() => {
                  setShowDevolucionModal(false);
                  setPedidoParaDevolucion(null);
                  setSobrantesPedido([]);
                }}
              >
                Cancelar
              </Button>
              <Button
                variant="success"
                onClick={handleRegistrarDevolucion}
                style={{ gap: '0.5rem' }}
              >
                <Icon name="check" size={18} />
                Confirmar Devolución
              </Button>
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

export default PedidosAdmin;
