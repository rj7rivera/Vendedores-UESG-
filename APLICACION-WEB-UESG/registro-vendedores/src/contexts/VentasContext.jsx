// Context de Ventas


import { useState, useEffect, useCallback } from 'react';
import { VentasContext } from './VentasContextBase';
import { supabase } from '../lib/supabaseClient';
import { eliminarVentaSupabase } from '../services/eliminarVentaSupabase';
import * as pedidosService from '../services/pedidosService';
import { useAuth } from './AuthContext';

// Función para obtener el nombre completo del vendedor por su ID
async function obtenerNombreVendedorPorId(id) {
  if (!id) return '';
  const { data, error } = await supabase
    .from('profiles')
    .select('nombres, apellidos')
    .eq('id', id)
    .single();
  if (error || !data) return '';
  return `${data.nombres || ''} ${data.apellidos || ''}`.trim();
}


export const VentasProvider = ({ children }) => {
  const { user, isVendedor } = useAuth();
  const [ventas, setVentas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);


  const cargarVentas = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let query = supabase
        .from('ventas')
        .select(`*, pedido:pedidos(id, pedido_detalle:pedido_detalle!pedido_detalle_pedido_id_fkey(id, codigo_producto, cantidad, precio_unitario, subtotal, descripcion)), venta_detalle:venta_detalle(id, pedido_detalle_id)`);
      if (isVendedor() && user.vendedorId) {
        query = query.eq('vendedor_id', user.vendedorId);
      }
      const { data, error } = await query;
      if (error) throw error;
      const ventasObtenidas = data || [];

      // Obtener nombres de vendedores únicos
      const vendedorIds = [...new Set(ventasObtenidas.map(v => v.vendedor_id).filter(Boolean))];
      const vendedoresNombres = {};
      for (const id of vendedorIds) {
        vendedoresNombres[id] = await obtenerNombreVendedorPorId(id);
      }

      // Mapear ventas para asegurar estructura completa y productos
      // Función auxiliar para buscar pedido_detalle directo si no está en el pedido relacionado
      async function obtenerPedidoDetallePorId(id) {
        console.log('[DEBUG] Consultando pedido_detalle con id:', id);
        const { data, error } = await supabase
          .from('pedido_detalle')
          .select('id, codigo_producto, descripcion')
          .eq('id', id)
          .maybeSingle();
        if (error || !data) {
          console.warn('[INFO] pedido_detalle no encontrado para id:', id);
          return null;
        }
        return data;
      }

      // Usar Promise.all para esperar todos los productos
      const ventasMapeadas = await Promise.all(ventasObtenidas.map(async v => {
        let productosVenta = [];
        if (v.venta_detalle && v.venta_detalle.length > 0) {
          if (v.pedido?.pedido_detalle && v.pedido.pedido_detalle.length > 0) {
            productosVenta = await Promise.all(v.venta_detalle.map(async vd => {
              const match = v.pedido.pedido_detalle.find(pd => pd.id === vd.pedido_detalle_id);
              if (match) return match;
              // Si no hay match, buscar directo en la tabla pedido_detalle
              return await obtenerPedidoDetallePorId(vd.pedido_detalle_id);
            }));
          } else {
            productosVenta = await Promise.all(v.venta_detalle.map(async vd => await obtenerPedidoDetallePorId(vd.pedido_detalle_id)));
          }
        }
        return {
          id: v.id,
          cliente: {
            nombre: v.cliente_nombre || 'Sin nombre',
            direccion: v.cliente_direccion || 'Sin dirección',
            telefono: v.cliente_telefono || 'Sin teléfono',
            email: v.cliente_email || 'Sin email'
          },
          // Incluir comprobante tal cual viene de la tabla `ventas` (puede ser base64 o objeto)
          comprobante: v.comprobante || null,
          vendedor: {
            id: v.vendedor_id || 'Sin vendedor',
            nombre: vendedoresNombres[v.vendedor_id] || 'Sin nombre'
          },
          productos: productosVenta,
          total: v.total || 0,
          estado: v.estado || 'PENDIENTE',
          fecha: v.fecha || '',
          observacion: v.observacion || ''
        };
      }));
      setVentas(ventasMapeadas);
    } catch (err) {
      setError('Error al cargar ventas');
      console.error('Error real al cargar ventas:', err);
    } finally {
      setLoading(false);
    }
  }, [isVendedor, user]);
  // Eliminar venta
  const eliminarVenta = async (ventaId) => {
    const { error } = await eliminarVentaSupabase(ventaId);
    if (!error) {
      setVentas(prev => prev.filter(v => v.id !== ventaId));
      return { success: true };
    } else {
      return { success: false, message: error.message };
    }
  };

  useEffect(() => {
    if (user) {
      cargarVentas();
    }
  }, [user, cargarVentas]);

  // El registro de ventas ahora se hace directamente con Supabase desde el formulario, así que esta función puede quedar vacía o solo recargar ventas si es necesario.
  const agregarVenta = async () => {
    await cargarVentas();
  };

  const obtenerEstadisticas = () => {
    const total = ventas.length;
    const pendientes = ventas.filter(v => v.estado === 'PENDIENTE').length;
    const vistos = ventas.filter(v => v.estado === 'VISTO').length;
    const totalValor = ventas.reduce((sum, v) => sum + (parseFloat(v.total) || 0), 0);
    return { total, pendientes, vistos, totalValor, valorTotal: totalValor };
  };

  const obtenerVenta = (ventaId) => ventas.find(v => v.id === ventaId);

  // Obtener productos disponibles del pedido del vendedor
  const obtenerProductosDisponibles = () => {
    if (isVendedor()) {
      const vendedorId = user.vendedorId || user.id;
      if (vendedorId) {
        return pedidosService.obtenerProductosDisponiblesVenta(vendedorId);
      }
    }
    return [];
  };

  // Obtener stock disponible de un producto específico
  const obtenerStockProducto = (idProducto) => {
    if (isVendedor()) {
      const vendedorId = user.vendedorId || user.id;
      if (vendedorId) {
        return pedidosService.obtenerStockDisponible(vendedorId, idProducto);
      }
    }
    return 0;
  };

  // Obtener pedido activo del vendedor
  const obtenerPedidoActivo = () => {
    if (isVendedor()) {
      const vendedorId = user.vendedorId || user.id;
      if (vendedorId) {
        return pedidosService.obtenerPedidoActivo(vendedorId);
      }
    }
    return null;
  };

  const value = {
    ventas,
    loading,
    error,
    agregarVenta,
    obtenerEstadisticas,
    obtenerVenta,
    eliminarVenta,
    recargarVentas: cargarVentas,
    obtenerProductosDisponibles,
    obtenerStockProducto,
    obtenerPedidoActivo
  };

  return (
    <VentasContext.Provider value={value}>
      {children}
    </VentasContext.Provider>
  );
};

