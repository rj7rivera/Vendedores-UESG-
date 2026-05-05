// Listado de vendedores con acciones

import { useState } from 'react';
import { Icon, Button } from '../common';
import styles from './VendedorList.module.css';

export const VendedorList = ({ 
  vendedores, 
  onVer, 
  onEditar, 
  onEliminar,
  onVerVentas
}) => {
  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('TODOS');

  // Filtrar vendedores
  const vendedoresFiltrados = vendedores.filter(v => {
    const cumpleBusqueda = busqueda === '' || 
      v.nombres.toLowerCase().includes(busqueda.toLowerCase()) ||
      v.apellidos.toLowerCase().includes(busqueda.toLowerCase()) ||
      v.cedula.includes(busqueda) ||
      v.telefono.includes(busqueda);

    const cumpleEstado = filtroEstado === 'TODOS' ||
      (filtroEstado === 'ACTIVO' && v.estado) ||
      (filtroEstado === 'INACTIVO' && !v.estado);

    return cumpleBusqueda && cumpleEstado;
  });

  const handleEliminar = (vendedor) => {
    if (window.confirm(`¿Eliminar a ${vendedor.nombres} ${vendedor.apellidos}?`)) {
      onEliminar(vendedor.id);
    }
  };

  return (
    <div className={styles['vendedor-list-container']}>
      {/* Header con búsqueda y filtros */}
      <div className={styles['list-header']}>
        <div className={styles['search-container']}>
          <Icon name="search" size={20} />
          <input
            type="text"
            className={styles['search-input']}
            placeholder="Buscar por nombre, cédula o teléfono..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>

        <div className={styles['filter-container']}>
          <button
            className={`${styles['filter-btn']} ${filtroEstado === 'TODOS' ? styles.active : ''}`}
            onClick={() => setFiltroEstado('TODOS')}
          >
            Todos ({vendedores.length})
          </button>
          <button
            className={`${styles['filter-btn']} ${filtroEstado === 'ACTIVO' ? styles.active : ''}`}
            onClick={() => setFiltroEstado('ACTIVO')}
          >
            Activos ({vendedores.filter(v => v.estado).length})
          </button>
          <button
            className={`${styles['filter-btn']} ${filtroEstado === 'INACTIVO' ? styles.active : ''}`}
            onClick={() => setFiltroEstado('INACTIVO')}
          >
            Inactivos ({vendedores.filter(v => !v.estado).length})
          </button>
        </div>
      </div>

      {/* Contador de resultados */}
      <div className={styles['results-count']}>
        {vendedoresFiltrados.length} vendedor{vendedoresFiltrados.length !== 1 ? 'es' : ''} encontrado{vendedoresFiltrados.length !== 1 ? 's' : ''}
      </div>

      {/* Lista de vendedores */}
      {vendedoresFiltrados.length === 0 ? (
        <div className={styles['empty-state']}>
          <Icon name="users" size={48} />
          <p className={styles['empty-title']}>No hay vendedores registrados</p>
          <p className={styles['empty-description']}>
            {busqueda ? 'No se encontraron resultados para tu búsqueda' : 'Agrega tu primer vendedor usando el formulario'}
          </p>
        </div>
      ) : (
        <div className={styles['vendedor-grid']}>
          {vendedoresFiltrados.map(vendedor => (
            <div key={vendedor.id} className={styles['vendedor-card']}>
              {/* Header de la card */}
              <div className={styles['card-header']}>
                <div className={styles['vendedor-avatar']}>
                  <Icon name="user" size={24} />
                </div>
                <div className={styles['vendedor-info']}>
                  <h4 className={styles['vendedor-nombre']}>
                    {vendedor.nombres} {vendedor.apellidos}
                  </h4>
                  <span className={styles['vendedor-cedula']}>
                    CI: {vendedor.cedula}
                  </span>
                </div>
                <span className={`${styles.badge} ${vendedor.estado ? styles.activo : styles.inactivo}`}>
                  {vendedor.estado ? 'Activo' : 'Inactivo'}
                </span>
              </div>

              {/* Detalles */}
              <div className={styles['card-body']}>
                <div className={styles['info-row']}>
                  <Icon name="phone" size={16} />
                  <span>{vendedor.telefono}</span>
                </div>
                {vendedor.email && (
                  <div className={styles['info-row']}>
                    <Icon name="mail" size={16} />
                    <span>{vendedor.email}</span>
                  </div>
                )}
                <div className={styles['info-row']}>
                  <Icon name="briefcase" size={16} />
                  <span className={styles['tipo-badge']}>
                    {vendedor.tipoVendedor === 'INTERNO' && 'Interno'}
                    {vendedor.tipoVendedor === 'EXTERNO' && 'Externo'}
                    {vendedor.tipoVendedor === 'FREELANCE' && 'Freelance'}
                  </span>
                </div>
              </div>

              {/* Acciones */}
              <div className={styles['card-actions']}>
                <button
                  className={`${styles['action-btn']} ${styles.ventas}`}
                  onClick={() => onVerVentas(vendedor)}
                  title="Ver ventas del vendedor"
                >
                  <Icon name="bar-chart" size={16} />
                  Ventas
                </button>
                <button
                  className={`${styles['action-btn']} ${styles.view}`}
                  onClick={() => onVer(vendedor)}
                  title="Ver detalles"
                >
                  <Icon name="eye" size={16} />
                  Ver
                </button>
                <button
                  className={`${styles['action-btn']} ${styles.edit}`}
                  onClick={() => onEditar(vendedor)}
                  title="Editar"
                >
                  <Icon name="edit" size={16} />
                  Editar
                </button>
                <button
                  className={`${styles['action-btn']} ${styles.delete}`}
                  onClick={() => handleEliminar(vendedor)}
                  title="Eliminar"
                >
                  <Icon name="trash" size={16} />
                  Eliminar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
