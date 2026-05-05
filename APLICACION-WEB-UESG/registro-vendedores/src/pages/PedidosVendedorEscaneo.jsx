// Página de escaneo y agregado de productos al pedido
import { useState } from 'react';
import EscanearProducto from '../components/pedidos/EscanearProducto';
import { insertarDetallePedidoSupabase } from '../services/pedidosService';
import { useAuth } from '../contexts/AuthContext';
import { Toast } from '../components/common';

const PedidosVendedorEscaneo = ({ pedidoActivo, onProductoAgregado }) => {
  const { user } = useAuth();
  const [toast, setToast] = useState(null);

  const handleProductoSeleccionado = async (producto) => {
    try {
      // Insertar una unidad en pedido_detalle en Supabase
      await insertarDetallePedidoSupabase({
        pedido_id: pedidoActivo.idPedido,
        producto_codigo: producto.codigoProducto,
        descripcion: producto.descripcion,
        cantidad: 1,
        created_at: new Date().toISOString()
      });
      setToast({ message: '✅ Producto escaneado y guardado en Supabase', type: 'success' });
      onProductoAgregado(); // Refrescar lista
    } catch (error) {
      setToast({ message: `❌ Error al guardar en Supabase: ${error.message}`, type: 'error' });
    }
  };

  return (
    <div>
      <EscanearProducto 
        onProductoSeleccionado={handleProductoSeleccionado}
        onCancelar={() => {}}
      />
      {toast && (
        <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
      )}
    </div>
  );
};

export default PedidosVendedorEscaneo;
