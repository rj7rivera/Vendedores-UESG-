// Componente para escanear o buscar productos manualmente
// Con soporte para lectores de código de barras/QR
// ✨ NUEVA VERSIÓN: Incluye captura de descripción sin BD de productos

import { useState, useRef, useEffect } from 'react';
import PropTypes from 'prop-types';
import { Icon, Button } from '../common';
import * as pedidosService from '../../services/pedidosService';
import * as metadataService from '../../services/productosMetadataService';
import styles from './EscanearProducto.module.css';

export const EscanearProducto = ({ onProductoSeleccionado, onCancelar }) => {
  const [modoActivo, setModoActivo] = useState('escanear'); // 'escanear' | 'manual'
  const [codigoEscaneado, setCodigoEscaneado] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [resultadosBusqueda, setResultadosBusqueda] = useState([]);
  const [productoSeleccionado, setProductoSeleccionado] = useState(null);
  const [cantidad, setCantidad] = useState(1);
  const [descripcion, setDescripcion] = useState(''); // NUEVO: Descripción del producto
  const [error, setError] = useState('');
  const [escaneando, setEscaneando] = useState(false);
  const [productoEncontrado, setProductoEncontrado] = useState(false);
  const [mostrarInputDescripcion, setMostrarInputDescripcion] = useState(false); // NUEVO
  
  const inputEscaneoRef = useRef(null);
  const inputBusquedaRef = useRef(null);
  const inputDescripcionRef = useRef(null); // NUEVO
  const timeoutEscaneoRef = useRef(null);

  // Auto-focus en el input correspondiente
  useEffect(() => {
    if (modoActivo === 'escanear' && inputEscaneoRef.current) {
      inputEscaneoRef.current.focus();
    } else if (modoActivo === 'manual' && inputBusquedaRef.current) {
      inputBusquedaRef.current.focus();
    }
  }, [modoActivo]);

  // NUEVO: Auto-focus en input de descripción cuando se muestra
  useEffect(() => {
    if (mostrarInputDescripcion && inputDescripcionRef.current) {
      inputDescripcionRef.current.focus();
    }
  }, [mostrarInputDescripcion]);

  // Limpiar error después de 4 segundos
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(''), 4000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  // Reproducir sonido de éxito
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
    } catch (error) {
      console.warn('No se pudo reproducir sonido:', error);
    }
  };

  // Reproducir sonido de error (reservado para futuras validaciones)
  // eslint-disable-next-line no-unused-vars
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
    } catch (error) {
      // Silenciar error de audio
      console.warn('No se pudo reproducir sonido:', error);
    }
  };

  // Manejar escaneo (Enter o detección automática)
  const handleEscaneo = (e) => {
    if (e.key === 'Enter' && codigoEscaneado.trim()) {
      buscarProductoPorCodigo(codigoEscaneado.trim());
    }
  };

  // Detectar escaneo continuo (lector rápido)
  const handleInputChange = (valor) => {
    setCodigoEscaneado(valor);
    setEscaneando(true);

    // Si se detecta un código largo, buscar automáticamente
    if (timeoutEscaneoRef.current) {
      clearTimeout(timeoutEscaneoRef.current);
    }

    timeoutEscaneoRef.current = setTimeout(() => {
      setEscaneando(false);
      // Si el código tiene al menos 6 caracteres, buscar automáticamente
      if (valor.trim().length >= 6) {
        buscarProductoPorCodigo(valor.trim());
      }
    }, 300); // Esperar 300ms después del último caracter
  };

  // Buscar producto por código
  const buscarProductoPorCodigo = (codigo) => {
    // ⚠️ NUEVA LÓGICA: NO buscar en BD de productos
    // Solo crear el item con el código escaneado
    
    console.log('📦 Código escaneado:', codigo);
    
    // Buscar descripción guardada anteriormente (metadata)
    const descripcionGuardada = metadataService.obtenerDescripcion(codigo);
    
    if (descripcionGuardada) {
      // Autocompletar con descripción conocida
      console.log('✅ Descripción encontrada en metadata:', descripcionGuardada);
      
      setProductoSeleccionado({
        codigoProducto: codigo,
        descripcion: descripcionGuardada
      });
      setDescripcion(descripcionGuardada);
      setMostrarInputDescripcion(false);
      playSuccessSound();
    } else {
      // Primera vez que se escanea este código: pedir descripción
      console.log('⚠️ Código nuevo sin descripción, solicitando entrada manual');
      
      setProductoSeleccionado({
        codigoProducto: codigo,
        descripcion: ''
      });
      setDescripcion('');
      setMostrarInputDescripcion(true); // Mostrar input para capturar
      playSuccessSound();
    }
    
    setError('');
    setProductoEncontrado(true);
    setCodigoEscaneado('');
    
    // Animación de éxito
    setTimeout(() => setProductoEncontrado(false), 1000);
  };

  // Buscar productos por nombre
  const handleBusqueda = (valor) => {
    setBusqueda(valor);
    
    if (valor.trim().length >= 2) {
      const resultados = pedidosService.buscarProductosPorNombre(valor);
      setResultadosBusqueda(resultados);
    } else {
      setResultadosBusqueda([]);
    }
  };

  // Seleccionar producto de la búsqueda
  const seleccionarProducto = (producto) => {
    setProductoSeleccionado(producto);
    setBusqueda('');
    setResultadosBusqueda([]);
  };

  // Cambiar cantidad
  const ajustarCantidad = (delta) => {
    const nuevaCantidad = cantidad + delta;
    if (nuevaCantidad >= 1) {
      setCantidad(nuevaCantidad);
    }
  };

  // Confirmar y agregar al pedido
  const confirmarProducto = () => {
    if (!productoSeleccionado) return;
    
    // Validar descripción
    const validacion = metadataService.validarDescripcion(descripcion);
    if (!validacion.valida) {
      setError(validacion.error);
      return;
    }
    
    // Guardar descripción en metadata si fue proporcionada
    if (descripcion.trim()) {
      metadataService.guardarDescripcion(
        productoSeleccionado.codigoProducto,
        descripcion
      );
    }
    
    // Crear el producto con la estructura necesaria
    const productoParaPedido = {
      idDetalle: `PROD-${Date.now()}`,
      codigoProducto: productoSeleccionado.codigoProducto,
      descripcion: descripcion.trim(),
      cantidad: cantidad
    };
    
    console.log('✅ Producto confirmado para agregar:', productoParaPedido);
    
    onProductoSeleccionado(productoParaPedido);
    
    // Resetear
    setProductoSeleccionado(null);
    setCantidad(1);
    setDescripcion('');
    setCodigoEscaneado('');
    setBusqueda('');
    setMostrarInputDescripcion(false);
    
    // Volver a enfocar el input de escaneo
    if (modoActivo === 'escanear') {
      setTimeout(() => {
        inputEscaneoRef.current?.focus();
      }, 100);
    }
  };

  return (
    <div className={styles.escanearContainer}>
      {/* Tabs */}
      <div className={styles.escanearTabs}>
        <button
          className={`${styles.tabButton} ${modoActivo === 'escanear' ? styles.active : ''}`}
          onClick={() => setModoActivo('escanear')}
        >
          <Icon name="camera" size={18} />
          Escanear Código
        </button>
        <button
          className={`${styles.tabButton} ${modoActivo === 'manual' ? styles.active : ''}`}
          onClick={() => setModoActivo('manual')}
        >
          <Icon name="search" size={18} />
          Búsqueda Manual
        </button>
      </div>

      {/* Error global */}
      {error && (
        <div style={{
          padding: '1rem',
          background: 'rgba(239, 68, 68, 0.1)',
          border: '2px solid #EF4444',
          borderRadius: 'var(--radius-md)',
          color: '#EF4444',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          <Icon name="alert-circle" size={20} />
          <span>{error}</span>
        </div>
      )}

      {/* Panel de Escaneo */}
      {modoActivo === 'escanear' && !productoSeleccionado && (
        <div className={styles.escanearPanel}>
          <div className={`${styles.escanearIcon} ${escaneando ? styles.escaneando : ''} ${productoEncontrado ? styles.success : ''}`}>
            {productoEncontrado ? (
              <Icon name="check-circle" size={48} />
            ) : (
              <Icon name="maximize" size={48} />
            )}
          </div>
          <h3 className={styles.escanearTitle}>
            {escaneando ? '🔍 Escaneando...' : 'Escanear Código de Barras / QR'}
          </h3>
          <p className={styles.escanearSubtitle}>
            Usa el lector de código de barras o ingresa el código manualmente
          </p>
          <input
            ref={inputEscaneoRef}
            type="text"
            className={`${styles.escanearInput} ${escaneando ? styles.inputEscaneando : ''}`}
            placeholder="Apunta el lector aquí o escribe el código..."
            value={codigoEscaneado}
            onChange={(e) => handleInputChange(e.target.value)}
            onKeyDown={handleEscaneo}
            autoFocus
          />
          <div className={styles.escanearHint}>
            <Icon name="info" size={14} />
            <span>
              {escaneando 
                ? 'Leyendo código...'
                : 'Presiona Enter después de escribir o deja que el lector lo haga automáticamente'
              }
            </span>
          </div>
          
          {/* Indicador visual de estado */}
          {escaneando && (
            <div className={styles.loadingBar}>
              <div className={styles.loadingBarFill}></div>
            </div>
          )}
        </div>
      )}

      {/* Panel de Búsqueda Manual */}
      {modoActivo === 'manual' && !productoSeleccionado && (
        <div className={styles.busquedaManualPanel}>
          <div className={styles.searchBox}>
            <Icon name="search" size={18} className={styles.searchIcon} />
            <input
              ref={inputBusquedaRef}
              type="text"
              className={styles.searchInput}
              placeholder="Buscar por nombre del producto..."
              value={busqueda}
              onChange={(e) => handleBusqueda(e.target.value)}
              autoFocus
            />
          </div>

          {/* Resultados */}
          {busqueda.trim().length >= 2 && (
            <div className={styles.resultadosContainer}>
              {resultadosBusqueda.length > 0 ? (
                resultadosBusqueda.map((producto) => (
                  <div
                    key={producto.idProducto}
                    className={styles.resultadoItem}
                  >
                    <div className={styles.resultadoInfo}>
                      <div className={styles.resultadoNombre}>
                        {producto.nombreProducto}
                      </div>
                      {producto.descripcion && (
                        <div className={styles.resultadoDescripcion}>
                          {producto.descripcion}
                        </div>
                      )}
                      <div className={styles.resultadoId}>
                        ID: {producto.idProducto}
                      </div>
                    </div>
                    <button
                      className={styles.seleccionarBtn}
                      onClick={() => seleccionarProducto(producto)}
                    >
                      <Icon name="check" size={16} />
                      Seleccionar
                    </button>
                  </div>
                ))
              ) : (
                <div className={styles.noResultados}>
                  <Icon name="package" size={48} style={{ opacity: 0.3, marginBottom: '1rem' }} />
                  <p>No se encontraron productos</p>
                  <small>Intenta con otro término de búsqueda</small>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Producto Seleccionado */}
      {productoSeleccionado && (
        <div>
          <div className={styles.productoSeleccionado}>
            <div className={styles.productoHeader}>
              <div className={styles.productoDetalles}>
                <h4 style={{ marginBottom: '0.5rem' }}>
                  📦 Código: {productoSeleccionado.codigoProducto}
                </h4>
                
                {/* Campo de Descripción - NUEVO */}
                <div className={styles.descripcionContainer}>
                  <label className={styles.descripcionLabel}>
                    <Icon name="file-text" size={16} />
                    Descripción del producto
                  </label>
                  
                  {mostrarInputDescripcion || !descripcion ? (
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <input
                        ref={inputDescripcionRef}
                        type="text"
                        className={styles.descripcionInput}
                        placeholder="Ej: pantalón táctico, camisa verde, botas..."
                        value={descripcion}
                        onChange={(e) => setDescripcion(e.target.value)}
                        maxLength={metadataService.MAX_DESCRIPCION}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && descripcion.trim()) {
                            setMostrarInputDescripcion(false);
                            inputEscaneoRef.current?.focus();
                          }
                        }}
                      />
                      {descripcion.trim() && (
                        <button
                          className={styles.descripcionSaveBtn}
                          onClick={() => {
                            setMostrarInputDescripcion(false);
                            inputEscaneoRef.current?.focus();
                          }}
                          title="Guardar descripción"
                        >
                          <Icon name="check" size={16} />
                        </button>
                      )}
                    </div>
                  ) : (
                    <div style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '0.5rem',
                      padding: '0.75rem',
                      background: 'rgba(16, 185, 129, 0.1)',
                      border: '1px solid rgba(16, 185, 129, 0.3)',
                      borderRadius: 'var(--radius-md)',
                      color: 'var(--text-primary)'
                    }}>
                      <Icon name="check-circle" size={16} style={{ color: '#10b981' }} />
                      <span style={{ flex: 1 }}>{descripcion}</span>
                      <button
                        className={styles.descripcionEditBtn}
                        onClick={() => setMostrarInputDescripcion(true)}
                        title="Editar descripción"
                      >
                        <Icon name="edit-2" size={14} />
                      </button>
                    </div>
                  )}
                  
                  {/* Contador de caracteres */}
                  {mostrarInputDescripcion && (
                    <div style={{ 
                      fontSize: '0.75rem', 
                      color: 'var(--text-tertiary)',
                      marginTop: '0.25rem',
                      textAlign: 'right'
                    }}>
                      {descripcion.length} / {metadataService.MAX_DESCRIPCION}
                    </div>
                  )}
                  
                  {/* Mensaje de ayuda */}
                  {mostrarInputDescripcion && !descripcion && (
                    <div style={{
                      marginTop: '0.5rem',
                      padding: '0.75rem',
                      background: 'rgba(59, 130, 246, 0.1)',
                      border: '1px solid rgba(59, 130, 246, 0.3)',
                      borderRadius: 'var(--radius-md)',
                      fontSize: '0.85rem',
                      color: 'var(--text-secondary)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem'
                    }}>
                      <Icon name="info" size={14} />
                      <span>
                        Puedes omitir la descripción, pero se mostrará como "Sin descripción" en el pedido
                      </span>
                    </div>
                  )}
                </div>
                
                <p style={{ fontSize: '0.75rem', opacity: 0.5, marginTop: '0.75rem' }}>
                  ID: (se generará al agregar)
                </p>
              </div>
              <button
                className={styles.cambiarBtn}
                onClick={() => {
                  setProductoSeleccionado(null);
                  setCantidad(1);
                  setDescripcion('');
                  setMostrarInputDescripcion(false);
                }}
              >
                <Icon name="x" size={14} />
                Cambiar
              </button>
            </div>

            {/* Campo de Cantidad */}
            <div className={styles.cantidadContainer}>
              <label className={styles.cantidadLabel}>Cantidad a agregar:</label>
              <div className={styles.cantidadInput}>
                <button
                  className={styles.cantidadBtn}
                  onClick={() => ajustarCantidad(-1)}
                  disabled={cantidad <= 1}
                >
                  −
                </button>
                <input
                  type="number"
                  className={styles.cantidadValue}
                  value={cantidad}
                  onChange={(e) => {
                    const valor = parseInt(e.target.value) || 1;
                    if (valor >= 1) setCantidad(valor);
                  }}
                  min="1"
                />
                <button
                  className={styles.cantidadBtn}
                  onClick={() => ajustarCantidad(1)}
                >
                  +
                </button>
              </div>
            </div>
          </div>

          {/* Botones de acción */}
          <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
            <Button
              variant="primary"
              onClick={confirmarProducto}
              style={{
                flex: 1,
                padding: '1rem',
                fontSize: '1rem',
                fontWeight: 700
              }}
            >
              <Icon name="check" size={20} />
              Agregar al Pedido
            </Button>
            <Button
              variant="outline"
              onClick={onCancelar}
              style={{ padding: '1rem' }}
            >
              <Icon name="x" size={20} />
              Cancelar
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

EscanearProducto.propTypes = {
  onProductoSeleccionado: PropTypes.func.isRequired,
  onCancelar: PropTypes.func.isRequired
};

export default EscanearProducto;
