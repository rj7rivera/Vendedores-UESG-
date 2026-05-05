// Página principal de gestión de vendedores

import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { VendedorForm } from '../components/vendedores/VendedorForm';
import { VendedorList } from '../components/vendedores/VendedorList';
import { Toast, Icon } from '../components/common';
import { 
  obtenerVendedoresSupabase,
  actualizarVendedorSupabase,
  eliminarVendedorSupabase
} from '../services/vendedoresService';
import { crearUsuarioConRol } from '../services/usersService';
import styles from './NuevoVendedor.module.css';

export const NuevoVendedor = () => {
  const navigate = useNavigate();
  const formRef = useRef(null);
  
  const [vendedores, setVendedores] = useState([]);
  const [vendedorEditando, setVendedorEditando] = useState(null);
  const [modalVer, setModalVer] = useState(null);
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(false);

  // Cargar vendedores al montar
  useEffect(() => {
    cargarVendedores();
  }, []);

  const cargarVendedores = async () => {
    console.log('🔵 Cargando vendedores desde Supabase...');
    setLoading(true);
    const resultado = await obtenerVendedoresSupabase();
    console.log('🔵 Resultado de obtenerVendedoresSupabase:', resultado);
    
    if (resultado.success) {
      console.log('✅ Vendedores cargados:', resultado.data);
      setVendedores(resultado.data);
    } else {
      console.error('❌ Error al cargar vendedores:', resultado.error);
      setToast({
        message: '❌ Error al cargar vendedores: ' + resultado.error,
        type: 'error'
      });
    }
    setLoading(false);
  };

  // Manejar envío del formulario
  const handleSubmit = async (datosVendedor) => {
    setLoading(true);
    
    try {
      let resultado;
      
      if (vendedorEditando) {
        // Actualizar vendedor existente
        resultado = await actualizarVendedorSupabase(vendedorEditando.id, datosVendedor);
        
        if (resultado.success) {
          setToast({
            message: '✅ Vendedor actualizado correctamente',
            type: 'success'
          });
          setVendedorEditando(null);
        }
      } else {
        // Crear nuevo vendedor usando Edge Function segura
        if (!datosVendedor.password) {
          setToast({
            message: '❌ La contraseña es obligatoria para nuevos vendedores',
            type: 'error'
          });
          setLoading(false);
          return;
        }

        console.log('📤 Creando nuevo usuario con Edge Function...');
        
        // Llamar a la Edge Function en vez de signUp directo
        resultado = await crearUsuarioConRol({
          email: datosVendedor.email,
          password: datosVendedor.password,
          nombres: datosVendedor.nombres,
          apellidos: datosVendedor.apellidos,
          rol: datosVendedor.rol || 'VENDEDOR',
          cedula: datosVendedor.cedula,
          telefono: datosVendedor.telefono,
          direccion: datosVendedor.direccion,
          fecha_ingreso: datosVendedor.fechaIngreso,
          tipo_vendedor: datosVendedor.tipoVendedor,
          estado: datosVendedor.estado,
          activo: datosVendedor.activo,
          observaciones: datosVendedor.observaciones
        });
        
        if (resultado.success) {
          setToast({
            message: '✅ Usuario creado exitosamente. Puede iniciar sesión con su email y contraseña.',
            type: 'success'
          });
        }
      }

      if (resultado.success) {
        await cargarVendedores();
        // Scroll suave al inicio del formulario
        if (formRef.current) {
          formRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      } else {
        setToast({
          message: '❌ ' + resultado.error,
          type: 'error'
        });
      }
    } catch (err) {
      console.error('Error al guardar vendedor:', err);
      setToast({
        message: '❌ Error al guardar: ' + (err.message || 'Error desconocido'),
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  // Manejar limpieza del formulario
  const handleLimpiar = () => {
    setVendedorEditando(null);
    // Hacer scroll al formulario
    if (formRef.current) {
      formRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Manejar ver detalle
  const handleVer = (vendedor) => {
    setModalVer(vendedor);
  };

  // Manejar editar
  const handleEditar = (vendedor) => {
    setVendedorEditando(vendedor);
    // Hacer scroll al formulario
    if (formRef.current) {
      formRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    setToast({
      message: '📝 Editando vendedor. Modifica los campos y guarda.',
      type: 'info'
    });
  };

  // Manejar eliminar
  const handleEliminar = async (id) => {
    const resultado = await eliminarVendedorSupabase(id);
    
    if (resultado.success) {
      setToast({
        message: '🗑️ Vendedor desactivado correctamente',
        type: 'success'
      });
      await cargarVendedores();
      
      // Si estaba editando este vendedor, limpiar
      if (vendedorEditando?.id === id) {
        setVendedorEditando(null);
      }
    } else {
      setToast({
        message: '❌ ' + resultado.error,
        type: 'error'
      });
    }
  };

  const handleVolver = () => {
    navigate(-1);
  };

  // Navegar a dashboard con filtro de vendedor
  const handleVerVentas = (vendedor) => {
    navigate('/admin/dashboard', { 
      state: { 
        filtroVendedorId: vendedor.id,
        nombreVendedor: `${vendedor.nombres} ${vendedor.apellidos}`
      } 
    });
  };

  return (
    <div className={styles['nuevo-vendedor-container']}>
      {/* Header */}
      <header className={styles['page-header']}>
        <div className={styles['header-left']}>
          <button className={styles['back-button']} onClick={handleVolver}>
            <Icon name="arrow-left" size={20} />
          </button>
          <div>
            <h1 className={styles['page-title']}>Gestión de Vendedores</h1>
            <p className={styles['page-subtitle']}>
              {vendedorEditando 
                ? `Editando: ${vendedorEditando.nombres} ${vendedorEditando.apellidos}`
                : 'Registra y administra tu equipo de ventas'}
            </p>
          </div>
        </div>
        <div className={styles['header-stats']}>
          <div className={styles['stat-box']}>
            <Icon name="users" size={24} />
            <div>
              <span className={styles['stat-number']}>{vendedores.length}</span>
              <span className={styles['stat-label']}>Total</span>
            </div>
          </div>
          <div className={styles['stat-box']}>
            <Icon name="check-circle" size={24} />
            <div>
              <span className={styles['stat-number']}>
                {vendedores.filter(v => v.estado).length}
              </span>
              <span className={styles['stat-label']}>Activos</span>
            </div>
          </div>
        </div>
      </header>

      {/* Contenido Principal */}
      <div className={styles['page-content']}>
        {/* Formulario */}
        <div ref={formRef} className={styles['form-card']}>
          <div className={styles['card-header']}>
            <Icon name="file" size={24} />
            <h2>{vendedorEditando ? 'Editar Vendedor' : 'Nuevo Vendedor'}</h2>
          </div>
          <VendedorForm
            vendedorInicial={vendedorEditando}
            onSubmit={handleSubmit}
            onLimpiar={handleLimpiar}
            loading={loading}
          />
        </div>

        {/* Listado */}
        <div className={styles['list-card']}>
          <div className={styles['card-header']}>
            <Icon name="list" size={24} />
            <h2>Vendedores Registrados</h2>
          </div>
          <VendedorList
            vendedores={vendedores}
            onVer={handleVer}
            onEditar={handleEditar}
            onEliminar={handleEliminar}
            onVerVentas={handleVerVentas}
          />
        </div>
      </div>

      {/* Modal de detalle */}
      {modalVer && (
        <div className={styles['modal-overlay']} onClick={() => setModalVer(null)}>
          <div className={styles['modal-content']} onClick={(e) => e.stopPropagation()}>
            <div className={styles['modal-header']}>
              <h3>Detalle del Vendedor</h3>
              <button 
                className={styles['modal-close']} 
                onClick={() => setModalVer(null)}
              >
                <Icon name="x" size={24} />
              </button>
            </div>
            
            <div className={styles['modal-body']}>
              <div className={styles['detail-section']}>
                <h4>Información Personal</h4>
                <div className={styles['detail-grid']}>
                  <div className={styles['detail-item']}>
                    <span className={styles['detail-label']}>Nombres:</span>
                    <span className={styles['detail-value']}>{modalVer.nombres}</span>
                  </div>
                  <div className={styles['detail-item']}>
                    <span className={styles['detail-label']}>Apellidos:</span>
                    <span className={styles['detail-value']}>{modalVer.apellidos}</span>
                  </div>
                  <div className={styles['detail-item']}>
                    <span className={styles['detail-label']}>Cédula:</span>
                    <span className={styles['detail-value']}>{modalVer.cedula}</span>
                  </div>
                  <div className={styles['detail-item']}>
                    <span className={styles['detail-label']}>Fecha de Ingreso:</span>
                    <span className={styles['detail-value']}>
                      {new Date(modalVer.fechaIngreso).toLocaleDateString('es-EC')}
                    </span>
                  </div>
                </div>
              </div>

              <div className={styles['detail-section']}>
                <h4>Contacto</h4>
                <div className={styles['detail-grid']}>
                  <div className={styles['detail-item']}>
                    <span className={styles['detail-label']}>Teléfono:</span>
                    <span className={styles['detail-value']}>{modalVer.telefono}</span>
                  </div>
                  <div className={styles['detail-item']}>
                    <span className={styles['detail-label']}>Email:</span>
                    <span className={styles['detail-value']}>{modalVer.email || 'No registrado'}</span>
                  </div>
                  <div className={`${styles['detail-item']} ${styles['full-width']}`}>
                    <span className={styles['detail-label']}>Dirección:</span>
                    <span className={styles['detail-value']}>{modalVer.direccion || 'No registrada'}</span>
                  </div>
                </div>
              </div>

              <div className={styles['detail-section']}>
                <h4>Configuración</h4>
                <div className={styles['detail-grid']}>
                  <div className={styles['detail-item']}>
                    <span className={styles['detail-label']}>Tipo:</span>
                    <span className={styles['detail-value']}>{modalVer.tipoVendedor}</span>
                  </div>
                  <div className={styles['detail-item']}>
                    <span className={styles['detail-label']}>Estado:</span>
                    <span className={`${styles.badge} ${modalVer.estado ? styles.activo : styles.inactivo}`}>
                      {modalVer.estado ? 'Activo' : 'Inactivo'}
                    </span>
                  </div>
                  {modalVer.observaciones && (
                    <div className={`${styles['detail-item']} ${styles['full-width']}`}>
                      <span className={styles['detail-label']}>Observaciones:</span>
                      <span className={styles['detail-value']}>{modalVer.observaciones}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className={styles['modal-footer']}>
              <button 
                className={styles['btn-edit']} 
                onClick={() => {
                  setModalVer(null);
                  handleEditar(modalVer);
                }}
              >
                <Icon name="edit" size={18} />
                Editar
              </button>
              <button 
                className={styles['btn-close']} 
                onClick={() => setModalVer(null)}
              >
                Cerrar
              </button>
            </div>
          </div>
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
