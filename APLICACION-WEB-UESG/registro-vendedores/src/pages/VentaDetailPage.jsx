// Página de detalle de venta

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useVentas } from '../contexts/useVentas';
import { useAuth } from '../contexts/AuthContext';
import { useAccionesRapidas } from '../hooks/useAccionesRapidas';
import { Button, Badge, Toast, LoadingSpinner, Icon } from '../components/common';
import { formatCurrency, formatDate } from '../utils/formatters';
import { ESTADOS_VENTA, TIPOS_VENTA } from '../utils/constants';
import styles from './VentaDetail.module.css';

export const VentaDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { obtenerVenta, cambiarEstado } = useVentas();
  const { isAdministrador } = useAuth();
  const { llamar, enviarEmail, copiarDireccion } = useAccionesRapidas();
  
  const [venta, setVenta] = useState(null);
  const [toast, setToast] = useState(null);
  const [showImageModal, setShowImageModal] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    function checkVenta() {
      const ventaData = obtenerVenta(id);
      if (ventaData) {
        setVenta(ventaData);
        setLoading(false);
      } else {
        setToast({ message: 'Venta no encontrada', type: 'error' });
        setTimeout(() => navigate(-1), 2000);
        setLoading(false);
      }
    }
    checkVenta();
  }, [id, obtenerVenta, navigate]);

  const handleMarcarVisto = async () => {
    const result = await cambiarEstado(id, ESTADOS_VENTA.VISTO);
    
    if (result.success) {
      setToast({ message: result.message, type: 'success' });
      setVenta(prev => ({ ...prev, estado: ESTADOS_VENTA.VISTO }));
    } else {
      setToast({ message: result.message, type: 'error' });
    }
  };

  const handleLlamar = () => {
    llamar(venta.cliente.telefono);
    setToast({ message: 'Iniciando llamada...', type: 'info' });
  };

  const handleEnviarEmail = () => {
    enviarEmail(
      venta.cliente.email,
      `Seguimiento Venta - ${venta.producto}`,
      `Hola ${venta.cliente.nombre}, ...`
    );
    setToast({ message: 'Abriendo cliente de correo...', type: 'info' });
  };

  const handleCopiarDireccion = async () => {
    const result = await copiarDireccion(venta.cliente.direccion);
    setToast({ 
      message: result.message || 'Dirección copiada', 
      type: result.success ? 'success' : 'error' 
    });
  };

  const handleBack = () => {
    navigate(-1);
  };

  if (loading) {
    return <LoadingSpinner message="Cargando detalle..." />;
  }

  if (!venta) {
    return null;
  }

  const puedeValidar = isAdministrador() && venta.estado === ESTADOS_VENTA.PENDIENTE;
  const estadoBadgeVariant = venta.estado === ESTADOS_VENTA.VISTO ? 'success' : 'warning';
  const tipoBadgeVariant = venta.tipo === TIPOS_VENTA.CREDITO ? 'info' : 'secondary';
  
  // Manejar comprobante como objeto o string
  const comprobanteUrl = venta.comprobante?.url || venta.comprobante || null;

  return (
    <div className={styles['detail-container']}>
      {/* Header profesional */}
      <header className={styles['detail-header']}>
        <div className={styles['detail-header-left']}>
          <button className={styles['back-button']} onClick={handleBack}>
            <Icon name="arrow-left" size={20} />
          </button>
          <h1 className={styles['detail-title']}>Detalle del Registro</h1>
        </div>
        <div className={styles['detail-header-right']}>
          {puedeValidar && (
            <Button variant="success" onClick={handleMarcarVisto} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Icon name="check" size={18} />
              Marcar como Visto
            </Button>
          )}
        </div>
      </header>

      <div className={styles['detail-content']}>
        <div className={styles['detail-layout']}>
          {/* Columna principal */}
          <div className={styles['detail-main']}>
            {/* Card de información del cliente */}
            <div className={styles['info-card']}>
              <div className={styles['info-card-header']}>
                <h2 className={styles['info-card-title']}>
                  <span className={styles['info-card-icon']}>
                    <Icon name="user" size={20} />
                  </span>
                  Información del Cliente
                </h2>
              </div>
              <div className={styles['info-grid']}>
                <div className={styles['info-row']}>
                  <span className={styles['info-label']}>Nombre</span>
                  <span className={styles['info-value']}>{venta.cliente.nombre}</span>
                </div>
                <div className={styles['info-row']}>
                  <span className={styles['info-label']}>Teléfono</span>
                  <span className={styles['info-value']}>
                    {venta.cliente.telefono}
                    <Button 
                      variant="ghost" 
                      size="small" 
                      onClick={handleLlamar}
                      style={{ marginLeft: '0.5rem', display: 'inline-flex', alignItems: 'center' }}
                    >
                      <Icon name="phone" size={16} />
                    </Button>
                  </span>
                </div>
                <div className={styles['info-row']}>
                  <span className={styles['info-label']}>Email</span>
                  <span className={styles['info-value']}>
                    {venta.cliente.email}
                    <Button 
                      variant="ghost" 
                      size="small" 
                      onClick={handleEnviarEmail}
                      style={{ marginLeft: '0.5rem', display: 'inline-flex', alignItems: 'center' }}
                    >
                      <Icon name="mail" size={16} />
                    </Button>
                  </span>
                </div>
                <div className={styles['info-row']}>
                  <span className={styles['info-label']}>Dirección</span>
                  <span className={styles['info-value']}>
                    {venta.cliente.direccion}
                    <Button 
                      variant="ghost" 
                      size="small" 
                      onClick={handleCopiarDireccion}
                      style={{ marginLeft: '0.5rem', display: 'inline-flex', alignItems: 'center' }}
                    >
                      <Icon name="copy" size={16} />
                    </Button>
                  </span>
                </div>
              </div>
            </div>

            {/* Card de información de venta */}
            <div className={styles['info-card']}>
              <div className={styles['info-card-header']}>
                <h2 className={styles['info-card-title']}>
                  <span className={styles['info-card-icon']}>
                    <Icon name="package" size={20} />
                  </span>
                  Información de Venta
                </h2>
              </div>
              <div className={styles['info-grid']}>
                <div className={styles['info-row']}>
                  <span className={styles['info-label']}>Producto</span>
                  <span className={styles['info-value']}>
                    {venta.productos && venta.productos.length > 0
                      ? (
                        <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
                          {venta.productos.map((prod, idx) => (
                            <li key={idx}>
                              <strong>{prod.codigo_producto || prod.id || 'Sin código'}</strong>
                              {prod.descripcion && (
                                <>
                                  <br />
                                  <span style={{ fontSize: '0.95em', color: '#aaa' }}>{prod.descripcion}</span>
                                </>
                              )}
                            </li>
                          ))}
                        </ul>
                      )
                      : 'Sin producto'}
                  </span>
                </div>
                <div className={styles['info-row']}>
                  <span className={styles['info-label']}>Valor</span>
                  <span className={styles['info-value large']}>{formatCurrency(venta.total)}</span>
                </div>
                <div className={styles['info-row']}>
                  <span className={styles['info-label']}>Vendedor</span>
                  <span className={styles['info-value']}>
                    {venta.vendedor?.nombre || venta.vendedor?.id || 'Sin nombre'}
                  </span>
                </div>
                <div className={styles['info-row']}>
                  <span className={styles['info-label']}>Tipo</span>
                  <span className={styles['info-value']}>
                    <Badge variant={tipoBadgeVariant}>{venta.tipo}</Badge>
                  </span>
                </div>
              </div>
            </div>

            {/* Card de comprobante */}
            <div className={styles['comprobante-card']}>
              <div className={styles['info-card-header']}>
                <h2 className={styles['info-card-title']}>
                  <span className={styles['info-card-icon']}>
                    <Icon name="file" size={20} />
                  </span>
                  Comprobante
                </h2>
              </div>
              <div className={styles['comprobante-preview']}>
                {comprobanteUrl ? (
                  <img
                    src={comprobanteUrl}
                    alt="Comprobante"
                    className={styles['comprobante-image']}
                    onClick={() => setShowImageModal(true)}
                  />
                ) : (
                  <div className={styles['comprobante-placeholder']}>
                    <div className={styles['comprobante-placeholder-icon']}>
                      <Icon name="image" size={64} style={{ opacity: 0.3 }} />
                    </div>
                    <p>No hay comprobante disponible</p>
                  </div>
                )}
              </div>
              {comprobanteUrl && (
                <div className={styles['comprobante-actions']}>
                  <Button variant="secondary" size="small" onClick={() => setShowImageModal(true)} style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                    <Icon name="eye" size={16} />
                    Ampliar
                  </Button>
                  <Button 
                    variant="secondary" 
                    size="small"
                    onClick={() => window.open(comprobanteUrl, '_blank')}
                    style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}
                  >
                    <Icon name="download" size={16} />
                    Descargar
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className={styles['detail-sidebar']}>
            {/* Card de estado */}
            <div className={styles['status-card']}>
              <div className={styles['info-card-header']}>
                <h2 className={styles['info-card-title']}>
                  <span className={styles['info-card-icon']}>
                    <Icon name="info" size={20} />
                  </span>
                  Estado
                </h2>
              </div>
              <div className={styles['status-current']}>
                <div className={styles['status-icon']}>
                  {venta.estado === ESTADOS_VENTA.VISTO ? (
                    <Icon name="check-circle" size={32} style={{ color: 'var(--color-success)' }} />
                  ) : (
                    <Icon name="clock" size={32} style={{ color: 'var(--color-warning)' }} />
                  )}
                </div>
                <div className={styles['status-info']}>
                  <p className={styles['status-label']}>Estado actual</p>
                  <h3 className={styles['status-value']}>
                    <Badge variant={estadoBadgeVariant}>{venta.estado}</Badge>
                  </h3>
                </div>
              </div>
              {puedeValidar && (
                <div className={styles['status-actions']}>
                  <Button variant="success" fullWidth onClick={handleMarcarVisto} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                    <Icon name="check" size={18} />
                    Validar Registro
                  </Button>
                </div>
              )}
            </div>

            {/* Card de metadata */}
            <div className={styles['info-card']}>
              <div className={styles['info-card-header']}>
                <h2 className={styles['info-card-title']}>
                  <span className={styles['info-card-icon']}>
                    <Icon name="info" size={20} />
                  </span>
                  Información Adicional
                </h2>
              </div>
              <div className={styles['metadata-grid']}>
                <div className={styles['metadata-item']}>
                  <span className={styles['metadata-icon']}>
                    <Icon name="calendar" size={18} />
                  </span>
                  <div className={styles['metadata-content']}>
                    <p className={styles['metadata-label']}>Fecha de registro</p>
                    <p className={styles['metadata-value']}>{formatDate(venta.fecha)}</p>
                  </div>
                </div>
                <div className={styles['metadata-item']}>
                  <span className={styles['metadata-icon']}>
                    <Icon name="hash" size={18} />
                  </span>
                  <div className={styles['metadata-content']}>
                    <p className={styles['metadata-label']}>ID</p>
                    <p className={styles['metadata-value']}>{venta.id}</p>
                  </div>
                </div>
                {venta.fechaValidacion && (
                  <div className={styles['metadata-item']}>
                    <span className={styles['metadata-icon']}>
                      <Icon name="check-circle" size={18} />
                    </span>
                    <div className={styles['metadata-content']}>
                      <p className={styles['metadata-label']}>Validado el</p>
                      <p className={styles['metadata-value']}>{formatDate(venta.fechaValidacion)}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal de imagen ampliada */}
      {showImageModal && comprobanteUrl && (
        <div 
          className={styles['image-modal-overlay']}
          onClick={() => setShowImageModal(false)}
        >
          <button 
            className={styles['image-modal-close']}
            onClick={() => setShowImageModal(false)}
          >
            ✕
          </button>
          <img
            src={comprobanteUrl}
            alt="Comprobante ampliado"
            className={styles['image-modal-content']}
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

      {/* Toast de notificaciones */}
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
