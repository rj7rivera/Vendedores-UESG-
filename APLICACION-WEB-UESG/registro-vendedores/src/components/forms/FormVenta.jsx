// Formulario para registrar nueva venta

import { useState, useMemo, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { validateFile } from '../../utils/validators';
import { fileToBase64 } from '../../utils/formatters';
import { TIPOS_VENTA, MENSAJES } from '../../utils/constants';
import { Button, Icon } from '../common';
import styles from './FormVenta.module.css';
import { registrarVentaSupabase, registrarVentaDetalleSupabase } from '../../services/ventasSupabaseService';
import { obtenerPedidosVendedor, descontarStockPedidoDetalle } from '../../services/pedidosService';
import { supabase } from '../../lib/supabaseClient';

export const FormVenta = ({ 
  onCancel, 
  loading = false, 
  ventaInicial = null,
  modoEdicion = false 
}) => {
  const { isVendedor, user } = useAuth();
  const [productosDisponibles, setProductosDisponibles] = useState([]);
  const [pedidoActivo, setPedidoActivo] = useState(null);

  useEffect(() => {
    const cargarPedidoYProductos = async () => {
      if (isVendedor && isVendedor()) {
        if (!user?.id) {
          setPedidoActivo(null);
          setProductosDisponibles([]);
          console.error('❌ El usuario logueado no tiene id:', user);
          return;
        }
        
        try {
          // Obtener pedido activo del vendedor
          const pedidoActual = await obtenerPedidosVendedor(user.id);
          const pedidoConfirmado = pedidoActual.find(p => p.estado === 'CONFIRMADO' || p.estado === 'BORRADOR');
          
          console.log('🔍 [FormVenta] Pedido encontrado:', pedidoConfirmado);
          setPedidoActivo(pedidoConfirmado);

          if (pedidoConfirmado?.id) {
            // Obtener productos disponibles con stock > 0
            const { data: productos, error } = await supabase
              .from('pedido_detalle')
              .select('*')
              .eq('pedido_id', pedidoConfirmado.id)
              .gt('cantidad_restante', 0) // Solo productos con stock disponible
              .order('created_at', { ascending: true });
            
            if (error) {
              console.error('❌ [FormVenta] Error al cargar productos:', error);
              setProductosDisponibles([]);
            } else {
              console.log('✅ [FormVenta] Productos disponibles:', productos?.length || 0);
              setProductosDisponibles(productos || []);
            }
          } else {
            setProductosDisponibles([]);
          }
        } catch (error) {
          console.error('❌ [FormVenta] Error al cargar pedidos:', error);
          setPedidoActivo(null);
          setProductosDisponibles([]);
        }
      }
    };
    cargarPedidoYProductos();
  }, [isVendedor, user]);

  const datosIniciales = useMemo(() => {
    if (ventaInicial && modoEdicion) {
      return {
        producto: ventaInicial.producto || '',
        valor: ventaInicial.valor || '',
        tipo: ventaInicial.tipo || '',
        cantidad: ventaInicial.cantidad || 1,
        cliente: {
          nombre: ventaInicial.cliente?.nombre || '',
          direccion: ventaInicial.cliente?.direccion || '',
          telefono: ventaInicial.cliente?.telefono || '',
          email: ventaInicial.cliente?.email || ''
        },
        observacion: ventaInicial.observacion || ''
      };
    }
    return {
      producto: '',
      valor: '',
      tipo: '',
      cantidad: 1,
      cliente: {
        nombre: '',
        direccion: '',
        telefono: '',
        email: ''
      },
      observacion: ''
    };
  }, [ventaInicial, modoEdicion]);

  const [formData, setFormData] = useState(datosIniciales);

  const comprobanteInicial = useMemo(() => {
    if (ventaInicial?.comprobante && modoEdicion) return ventaInicial.comprobante;
    return null;
  }, [ventaInicial, modoEdicion]);

  const comprobantePreviewInicial = useMemo(() => {
    if (ventaInicial?.comprobante && modoEdicion) {
      return ventaInicial.comprobante?.url || ventaInicial.comprobante;
    }
    return null;
  }, [ventaInicial, modoEdicion]);

  const [comprobante, setComprobante] = useState(comprobanteInicial);
  const [comprobantePreview, setComprobantePreview] = useState(comprobantePreviewInicial);
  const [errors, setErrors] = useState({});

  // Si `ventaInicial` llega después del montaje (por ejemplo al editar/abrir registro),
  // sincronizamos el estado del comprobante para mostrar nombre y preview.
  useEffect(() => {
    if (modoEdicion && ventaInicial) {
      const comp = ventaInicial.comprobante;
      const nextComprobante = (typeof comp === 'string')
        ? { nombre: 'comprobante.jpg', tipo: 'image/jpeg', url: comp }
        : (comp && typeof comp === 'object') ? (comp.url ? { ...comp, url: comp.url } : comp) : null;
      const nextPreview = nextComprobante ? (nextComprobante.url || nextComprobante) : null;

      // Evitar setState si ya tenemos los mismos valores para prevenir renders en cascada
      const currentPreview = comprobantePreview || null;
      const currentComprobanteJson = comprobante ? JSON.stringify(comprobante) : null;
      const nextComprobanteJson = nextComprobante ? JSON.stringify(nextComprobante) : null;

      if (nextComprobanteJson !== currentComprobanteJson) {
        setComprobante(nextComprobante);
      }
      if (nextPreview !== currentPreview) {
        setComprobantePreview(nextPreview);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ventaInicial, modoEdicion]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    if (name.startsWith('cliente.')) {
      const field = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        cliente: {
          ...prev.cliente,
          [field]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }

    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const validation = validateFile(file);

    if (!validation.valid) {
      setErrors(prev => ({ ...prev, comprobante: validation.error }));
      return;
    }

    try {
      const base64 = await fileToBase64(file);
      setComprobante({
        nombre: file.name,
        tipo: file.type,
        url: base64
      });
      setComprobantePreview(base64);

      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors.comprobante;
        return newErrors;
      });
    } catch (error) {
      console.error('Error al cargar archivo:', error);
      setErrors(prev => ({ ...prev, comprobante: 'Error al cargar el archivo' }));
    }
  };

  // ✅ handleSubmit actualizado con validaciones de stock
  const handleSubmit = async (e) => {
    e.preventDefault();

    // ============ VALIDACIONES PREVIAS ============
    
    // Buscar el producto seleccionado
    const prodSel = productosDisponibles.find(
      prod => String(prod.id) === String(formData.producto)
    );
    
    if (!prodSel && isVendedor && isVendedor()) {
      alert('❌ Error: No se pudo identificar el producto seleccionado.');
      return;
    }

    // Validar campos numéricos
    const cantidadSolicitada = Number(formData.cantidad);
    const precioUnitario = Number(formData.valor);
    
    if (isNaN(cantidadSolicitada) || cantidadSolicitada <= 0) {
      alert('❌ Por favor ingresa una cantidad válida mayor a 0.');
      return;
    }
    
    if (isNaN(precioUnitario) || precioUnitario <= 0) {
      alert('❌ Por favor ingresa un precio unitario válido mayor a 0.');
      return;
    }

    // ✅ VALIDACIÓN CRÍTICA: Verificar stock disponible ANTES de guardar
    if (prodSel && isVendedor && isVendedor()) {
      const stockDisponible = prodSel.cantidad_restante ?? prodSel.cantidad ?? 0;
      
      if (stockDisponible <= 0) {
        alert('❌ Producto sin stock disponible en tu pedido.');
        return;
      }
      
      if (cantidadSolicitada > stockDisponible) {
        alert(`❌ Cantidad supera lo disponible en tu pedido.\\n\\nDisponible: ${stockDisponible} unidades\\nSolicitado: ${cantidadSolicitada} unidades`);
        return;
      }
    }

    // ============ GUARDAR VENTA ============
    
    const total = precioUnitario * cantidadSolicitada;
    const comprobanteParaGuardar = (comprobante && comprobante.url) ? comprobante.url : comprobantePreview || null;

    const ventaData = {
      vendedor_id: user?.id,
      pedido_id: pedidoActivo?.id || null,
      cliente: formData.cliente,
      total,
      observacion: formData.observacion,
      comprobante: comprobanteParaGuardar
    };

    console.log('📝 [FormVenta] Guardando venta:', ventaData);

    const { data: ventaInsertada, error: errorVenta } = await registrarVentaSupabase(ventaData);

    if (errorVenta || !ventaInsertada || ventaInsertada.length === 0) {
      console.error('❌ [FormVenta] Error al registrar venta:', errorVenta);
      alert('❌ Error al registrar la venta. Por favor, intenta nuevamente.');
      return;
    }

    const ventaId = ventaInsertada[0].id;
    console.log('✅ [FormVenta] Venta registrada con ID:', ventaId);

    // ============ GUARDAR DETALLE ============
    
    let pedidoDetalleId = prodSel?.id;
    
    // Fallback para modo edición
    if (!pedidoDetalleId && modoEdicion && ventaInicial) {
      pedidoDetalleId = ventaInicial.pedido_detalle_id || ventaInicial.producto || null;
    }
    
    if (!pedidoDetalleId) {
      alert('❌ Error: No se pudo identificar el producto seleccionado.');
      return;
    }

    const detalle = [{
      pedido_detalle_id: pedidoDetalleId,
      cantidad: cantidadSolicitada,
      precio_unitario: precioUnitario
    }];

    console.log('📝 [FormVenta] Guardando detalle:', detalle);
    const { error: errorDetalle } = await registrarVentaDetalleSupabase(detalle, ventaId);

    if (errorDetalle) {
      console.error('❌ [FormVenta] Error al registrar detalle:', errorDetalle);
      alert('❌ Error al registrar el detalle de venta. Por favor, intenta nuevamente.');
      return;
    }

    console.log('✅ [FormVenta] Detalle de venta registrado');

    // ============ DESCONTAR STOCK ============
    
    if (isVendedor && isVendedor() && pedidoDetalleId) {
      console.log('📦 [FormVenta] Descontando stock de pedido_detalle:', pedidoDetalleId);
      
      const resDescuento = await descontarStockPedidoDetalle(pedidoDetalleId, cantidadSolicitada);
      
      if (!resDescuento.success) {
        console.error('❌ [FormVenta] Error al descontar stock:', resDescuento.error);
        alert(`⚠️ ADVERTENCIA: La venta se registró correctamente pero hubo un problema al actualizar el stock:\\n\\n${resDescuento.error || 'Error desconocido'}\\n\\nPor favor, contacta al administrador.`);
      } else {
        console.log('✅ [FormVenta] Stock descontado correctamente');
      }
    }

    // ============ FINALIZAR ============
    
    alert('✅ Venta registrada correctamente. Stock actualizado.');
    window.dispatchEvent(new CustomEvent('venta-registrada'));
    if (onCancel) onCancel();
  };

  return (
    <form onSubmit={handleSubmit} className={styles['form-container']}>
      {/* Datos del Cliente */}
      <div className={styles['form-section']}>
        <h3 className={styles['form-section-title']}>📋 Datos del Cliente</h3>

        <div className={styles['form-group']}>
          <label className={styles['form-label']}>
            Nombre del Cliente<span className={styles.required}>*</span>
          </label>
          <input
            type="text"
            name="cliente.nombre"
            value={formData.cliente.nombre}
            onChange={handleInputChange}
            className={`${styles['form-input']} ${errors.clienteNombre ? styles.error : ''}`}
            placeholder="Ej: Juan Pérez"
          />
          {errors.clienteNombre && (
            <span className={styles['form-error']}>{errors.clienteNombre}</span>
          )}
        </div>

        <div className={styles['form-group']}>
          <label className={styles['form-label']}>
            Dirección<span className={styles.required}>*</span>
          </label>
          <input
            type="text"
            name="cliente.direccion"
            value={formData.cliente.direccion}
            onChange={handleInputChange}
            className={`${styles['form-input']} ${errors.clienteDireccion ? styles.error : ''}`}
            placeholder="Ej: Av. Principal 123"
          />
          {errors.clienteDireccion && (
            <span className={styles['form-error']}>{errors.clienteDireccion}</span>
          )}
        </div>

        <div className={styles['form-grid']}>
          <div className={styles['form-group']}>
            <label className={styles['form-label']}>
              Teléfono<span className={styles.required}>*</span>
            </label>
            <input
              type="tel"
              name="cliente.telefono"
              value={formData.cliente.telefono}
              onChange={handleInputChange}
              className={`${styles['form-input']} ${errors.clienteTelefono ? styles.error : ''}`}
              placeholder="Ej: 0987654321"
            />
            {errors.clienteTelefono && (
              <span className={styles['form-error']}>{errors.clienteTelefono}</span>
            )}
          </div>

          <div className={styles['form-group']}>
            <label className={styles['form-label']}>
              Correo Electrónico<span className={styles.required}>*</span>
            </label>
            <input
              type="email"
              name="cliente.email"
              value={formData.cliente.email}
              onChange={handleInputChange}
              className={`${styles['form-input']} ${errors.clienteEmail ? styles.error : ''}`}
              placeholder="Ej: cliente@email.com"
            />
            {errors.clienteEmail && (
              <span className={styles['form-error']}>{errors.clienteEmail}</span>
            )}
          </div>
        </div>
      </div>

      {/* Datos de la Venta */}
      <div className={styles['form-section']}>
        <h3 className={styles['form-section-title']}>💰 Datos de la Venta</h3>

        {isVendedor && isVendedor() && !user?.id && (
          <div className={styles['alert-warning']} style={{
            padding: '1rem',
            background: 'rgba(245, 158, 11, 0.1)',
            border: '1px solid rgba(245, 158, 11, 0.3)',
            borderRadius: '8px',
            marginBottom: '1rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem'
          }}>
            <Icon name="alert-circle" size={20} />
            <span>No se encontró el identificador de vendedor en tu usuario. Contacta al administrador.</span>
          </div>
        )}

        {isVendedor && isVendedor() && pedidoActivo ? (
          <>
            {productosDisponibles.length === 0 && (
              <div className={styles['alert-info']} style={{
                padding: '1rem',
                background: 'rgba(59, 130, 246, 0.1)',
                border: '1px solid rgba(59, 130, 246, 0.3)',
                borderRadius: '8px',
                marginBottom: '1rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem'
              }}>
                <Icon name="info" size={20} />
                <span>Tu pedido está vacío. El administrador debe agregar productos.</span>
              </div>
            )}

            <div className={styles['form-group']}>
              <label className={styles['form-label']}>
                Producto del Pedido<span className={styles.required}>*</span>
              </label>

              <select
                name="producto"
                value={formData.producto}
                onChange={handleInputChange}
                className={`${styles['form-select']} ${errors.producto ? styles.error : ''}`}
                disabled={productosDisponibles.length === 0}
              >
                <option value="">
                  {productosDisponibles.length === 0
                    ? '-- No hay productos disponibles --'
                    : '-- Seleccionar producto --'}
                </option>

                {productosDisponibles.map((prod) => {
                  const codigo = prod.codigo_producto || prod.codigo || prod.codigoProducto || prod.cod || '';
                  const descripcion = prod.descripcion || prod.descripcionProducto || prod.nombreProducto || prod.nombre || '';
                  const stock = prod.cantidad_restante ?? prod.cantidad;

                  let label = '';
                  if (codigo && descripcion) label = `${codigo} - ${descripcion}`;
                  else if (descripcion) label = descripcion;
                  else if (codigo) label = codigo;
                  else label = '(Sin datos)';

                  // Usar prod.id (uuid de pedido_detalle) como key única
                  return (
                    <option key={prod.id} value={prod.id}>
                      {label}{typeof stock !== 'undefined' ? ` (Stock: ${stock} uds)` : ''}
                    </option>
                  );
                })}
              </select>

              {errors.producto && (
                <span className={styles['form-error']}>{errors.producto}</span>
              )}

              {/* ✅ BLOQUE 3 (reemplazo exacto) */}
              {formData.producto && (() => {
                const prodSel = productosDisponibles.find(
                  prod => String(prod.id) === String(formData.producto)
                );
                const codigo = prodSel?.codigo_producto || prodSel?.codigo || prodSel?.codigoProducto || prodSel?.cod || '';
                const descripcion = prodSel?.descripcion || prodSel?.descripcionProducto || prodSel?.nombreProducto || prodSel?.nombre || '';
                let label = '';
                if (codigo && descripcion) {
                  label = `${codigo} - ${descripcion}`;
                } else if (descripcion) {
                  label = descripcion;
                } else if (codigo) {
                  label = codigo;
                } else {
                  label = '(Sin datos)';
                }
                return (
                  <div style={{
                    marginTop: '0.5rem',
                    padding: '0.5rem',
                    background: 'rgba(16, 185, 129, 0.1)',
                    borderRadius: '6px',
                    fontSize: '0.875rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    color: '#111',
                  }}>
                    <Icon name="check-circle" size={16} />
                    <span style={{ color: '#111' }}>
                      Producto seleccionado: <strong style={{ color: '#111' }}>{label}</strong>
                    </span>
                  </div>
                );
              })()}
            </div>
          </>
        ) : (
          <div className={styles['form-group']}>
            <label className={styles['form-label']}>
              Producto<span className={styles.required}>*</span>
            </label>
            <input
              type="text"
              name="producto"
              value={formData.producto}
              onChange={handleInputChange}
              className={`${styles['form-input']} ${errors.producto ? styles.error : ''}`}
              placeholder="Ej: Laptop HP"
            />
            {errors.producto && (
              <span className={styles['form-error']}>{errors.producto}</span>
            )}
          </div>
        )}

        <div className={styles['form-grid']}>
          <div className={styles['form-group']}>
            <label className={styles['form-label']}>
              Cantidad<span className={styles.required}>*</span>
            </label>
            <input
              type="number"
              min="1"
              name="cantidad"
              value={formData.cantidad || 1}
              onChange={handleInputChange}
              className={`${styles['form-input']} ${errors.cantidad ? styles.error : ''}`}
              placeholder="Ej: 1"
              disabled={isVendedor && isVendedor() && !pedidoActivo}
            />
            {errors.cantidad && (
              <span className={styles['form-error']}>{errors.cantidad}</span>
            )}
          </div>

          <div className={styles['form-group']}>
            <label className={styles['form-label']}>
              Valor (USD)<span className={styles.required}>*</span>
            </label>
            <input
              type="number"
              step="0.01"
              name="valor"
              value={formData.valor}
              onChange={handleInputChange}
              className={`${styles['form-input']} ${errors.valor ? styles.error : ''}`}
              placeholder="Ej: 850.00"
            />
            {errors.valor && (
              <span className={styles['form-error']}>{errors.valor}</span>
            )}
          </div>
        </div>

        <div className={styles['form-group']}>
          <label className={styles['form-label']}>
            Tipo<span className={styles.required}>*</span>
          </label>
          <select
            name="tipo"
            value={formData.tipo}
            onChange={handleInputChange}
            className={`${styles['form-select']} ${errors.tipo ? styles.error : ''}`}
          >
            <option value="">-- Seleccionar --</option>
            <option value={TIPOS_VENTA.CLIENTE}>Cliente</option>
            <option value={TIPOS_VENTA.R}>R</option>
          </select>
          {errors.tipo && (
            <span className={styles['form-error']}>{errors.tipo}</span>
          )}
        </div>

        <div className={styles['form-group']}>
          <label className={styles['form-label']}>Observación (Opcional)</label>
          <textarea
            name="observacion"
            value={formData.observacion}
            onChange={handleInputChange}
            className={styles['form-textarea']}
            rows="3"
            placeholder="Observaciones adicionales..."
          />
        </div>
      </div>

      {/* Comprobante */}
      <div className={styles['form-section']}>
        <h3 className={styles['form-section-title']}>📸 Comprobante de Depósito</h3>

        <label className={styles['file-upload']}>
          <input
            type="file"
            accept=".jpg,.jpeg,image/jpeg"
            onChange={handleFileChange}
          />
          <div className={styles['file-upload-icon']}>📁</div>
          <div className={styles['file-upload-text']}>
            {comprobante ? comprobante.nombre : 'Haz clic para subir JPG (máx 5MB)'}
          </div>
        </label>

        {errors.comprobante && (
          <span className={styles['form-error']}>{errors.comprobante}</span>
        )}

        {comprobantePreview && (
          <div className={styles['image-preview']}>
            <img src={comprobantePreview} alt="Vista previa" />
          </div>
        )}
      </div>

      {/* Acciones */}
      <div className={styles['form-actions']}>
        <Button variant="secondary" onClick={onCancel} type="button">
          Cancelar
        </Button>
        <Button variant="primary" type="submit" disabled={loading}>
          {loading ? 'Guardando...' : '💾 Guardar Venta'}
        </Button>
      </div>
    </form>
  );
};
