// Componente de Cálculo de Incentivos - Admin Dashboard

import { useState, useEffect,  } from 'react';
import { Button, Icon, LoadingSpinner, EmptyState } from '../common';
import { obtenerVentasMensuales, obtenerVendedoresActivos } from '../../services/incentivosService';
import { calcularIncentivosMultiples, formatearEstado } from '../../utils/calcularIncentivo';
import { exportarIncentivosExcel } from '../../utils/exportarIncentivosExcel';
import { formatCurrency } from '../../utils/formatters';
import styles from './IncentivosAdmin.module.css';

export const IncentivosAdmin = () => {
  // Estado de datos
  const [vendedores, setVendedores] = useState([]);
  const [resultados, setResultados] = useState([]);
  const [totales, setTotales] = useState(null);

  // Estado de UI
  const [loading, setLoading] = useState(false);
  const [loadingExcel, setLoadingExcel] = useState(false);
  const [calculado, setCalculado] = useState(false);
  const [toast, setToast] = useState(null);

  // Filtros
  const [filtroVendedor, setFiltroVendedor] = useState(''); // '' = todos
  const [periodoEvaluado, setPeriodoEvaluado] = useState('ultimos_3_meses');
  const [calcularTodos, setCalcularTodos] = useState(true);

  // Cargar vendedores al montar
  useEffect(() => {
    cargarVendedores();
  }, []);

  const cargarVendedores = async () => {
    const response = await obtenerVendedoresActivos();
    if (response.success) {
      setVendedores(response.data);
    }
  };

  // Manejar cálculo de incentivos
  const handleCalcularIncentivos = async () => {
    setLoading(true);
    setToast(null);

    try {
      // Obtener datos de ventas
      const response = await obtenerVentasMensuales({
        vendedorId: calcularTodos ? undefined : filtroVendedor
      });

      if (!response.success || !response.data || response.data.length === 0) {
        setToast({
          message: 'No hay datos para calcular. Verifica que existan ventas registradas.',
          type: 'warning'
        });
        setLoading(false);
        return;
      }

      // Calcular incentivos
      const calculo = calcularIncentivosMultiples(response.data);

      setResultados(calculo.resultados);
      setTotales(calculo.totales);
      setCalculado(true);

      setToast({
        message: `✅ Incentivos calculados para ${calculo.totales.cantidadVendedores} vendedor(es)`,
        type: 'success'
      });

    } catch (error) {
      console.error('Error al calcular incentivos:', error);
      setToast({
        message: 'Error al calcular incentivos. Intenta nuevamente.',
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  // Manejar descarga de Excel
  const handleDescargarExcel = () => {
    if (!calculado || resultados.length === 0) {
      setToast({
        message: 'Primero debes calcular los incentivos',
        type: 'warning'
      });
      return;
    }

    setLoadingExcel(true);

    try {
      const meta = {
        fechaCalculo: new Date().toLocaleDateString('es-ES'),
        periodoEvaluado: periodoEvaluado === 'ultimos_3_meses' ? 'Últimos 3 meses' : 'Mes actual',
        filtroAplicado: calcularTodos ? 'Todos los vendedores' : `Vendedor: ${filtroVendedor}`
      };

      const result = exportarIncentivosExcel(resultados, totales, meta);

      if (result.success) {
        setToast({
          message: `📊 Excel descargado: ${result.fileName}`,
          type: 'success'
        });
      } else {
        setToast({
          message: result.error || 'Error al generar Excel',
          type: 'error'
        });
      }
    } catch (error) {
      console.error('Error al descargar Excel:', error);
      setToast({
        message: 'Error al generar el archivo Excel',
        type: 'error'
      });
    } finally {
      setLoadingExcel(false);
    }
  };

  // Formatear badge de estado
  const getBadgeClass = (estado) => {
    const estadoInfo = formatearEstado(estado);
    return `${styles['badge']} ${styles[`badge-${estadoInfo.color}`]}`;
  };

  // Mostrar promedio de ventas (calculado)
  const getPromedioVentas = (resultado) => {
    const promedio = (resultado.mes1 + resultado.mes2 + resultado.mes3) / 3;
    return promedio.toFixed(2);
  };

  return (
    <div className={styles['incentivos-container']}>
      {/* Header */}
      <div className={styles['incentivos-header']}>
        <div className={styles['header-content']}>
          <div className={styles['header-icon']}>
            <Icon name="trending-up" size={28} />
          </div>
          <div className={styles['header-text']}>
            <h2 className={styles['header-title']}>Cálculo de Incentivos</h2>
            <p className={styles['header-subtitle']}>
              Calcula bonos automáticamente según constancia de ventas (40% o 20%)
            </p>
          </div>
        </div>
      </div>

      {/* Filtros y controles */}
      <div className={styles['controles-section']}>
        <div className={styles['controles-grid']}>
          {/* Filtro de vendedor */}
          <div className={styles['control-group']}>
            <label className={styles['control-label']}>
              <Icon name="user" size={16} />
              Vendedor
            </label>
            <select
              className={styles['control-select']}
              value={filtroVendedor}
              onChange={(e) => setFiltroVendedor(e.target.value)}
              disabled={calcularTodos}
            >
              <option value="">Seleccionar vendedor</option>
              {vendedores.map(v => (
                <option key={v.id} value={v.id}>
                  {v.id} - {v.nombre}
                </option>
              ))}
            </select>
          </div>

          {/* Período */}
          <div className={styles['control-group']}>
            <label className={styles['control-label']}>
              <Icon name="calendar" size={16} />
              Período
            </label>
            <select
              className={styles['control-select']}
              value={periodoEvaluado}
              onChange={(e) => setPeriodoEvaluado(e.target.value)}
            >
              <option value="ultimos_3_meses">Últimos 3 meses</option>
              <option value="mes_actual">Mes actual</option>
            </select>
          </div>

          {/* Switch calcular todos */}
          <div className={styles['control-group']}>
            <label className={styles['control-label']}>
              <Icon name="users" size={16} />
              Alcance
            </label>
            <label className={styles['switch-container']}>
              <input
                type="checkbox"
                checked={calcularTodos}
                onChange={(e) => {
                  setCalcularTodos(e.target.checked);
                  if (e.target.checked) setFiltroVendedor('');
                }}
                className={styles['switch-input']}
              />
              <span className={styles['switch-slider']}></span>
              <span className={styles['switch-label']}>
                {calcularTodos ? 'Todos los vendedores' : 'Solo un vendedor'}
              </span>
            </label>
          </div>
        </div>

        {/* Botones de acción */}
        <div className={styles['acciones-buttons']}>
          <Button
            onClick={handleCalcularIncentivos}
            disabled={loading || (!calcularTodos && !filtroVendedor)}
            className={styles['btn-calcular']}
          >
            {loading ? (
              <>
                <span className={styles['spinner']}></span>
                Calculando...
              </>
            ) : (
              <>
                <Icon name="calculator" size={20} />
                Calcular Incentivos
              </>
            )}
          </Button>

          <Button
            variant="outline"
            onClick={handleDescargarExcel}
            disabled={!calculado || loadingExcel}
            className={styles['btn-excel']}
          >
            {loadingExcel ? (
              <>
                <span className={styles['spinner-small']}></span>
                Generando...
              </>
            ) : (
              <>
                <Icon name="download" size={20} />
                Descargar Excel
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div className={`${styles['toast']} ${styles[`toast-${toast.type}`]}`}>
          <Icon 
            name={toast.type === 'success' ? 'check-circle' : toast.type === 'error' ? 'x-circle' : 'info'} 
            size={18} 
          />
          {toast.message}
          <button 
            className={styles['toast-close']} 
            onClick={() => setToast(null)}
          >
            <Icon name="x" size={16} />
          </button>
        </div>
      )}

      {/* Resultados */}
      {loading && (
        <div className={styles['loading-container']}>
          <LoadingSpinner message="Calculando incentivos..." />
        </div>
      )}

      {!loading && !calculado && (
        <EmptyState
          icon="bar-chart-2"
          title="Calcula incentivos para empezar"
          message="Selecciona los filtros y presiona 'Calcular Incentivos'"
        />
      )}

      {!loading && calculado && resultados.length === 0 && (
        <EmptyState
          icon="alert-circle"
          title="No hay datos disponibles"
          message="No se encontraron ventas para el período seleccionado"
        />
      )}

      {!loading && calculado && resultados.length > 0 && (
        <div className={styles['resultados-section']}>
          {/* Tabla de resultados */}
          <div className={styles['tabla-container']}>
            <table className={styles['tabla-incentivos']}>
              <thead>
                <tr>
                  <th>Vendedor</th>
                  <th>Mes -3</th>
                  <th>Mes -2</th>
                  <th>Mes -1</th>
                  <th>Promedio</th>
                  <th>Mes Actual</th>
                  <th>Cumple</th>
                  <th>% Incentivo</th>
                  <th>Incentivo</th>
                  <th>Total a Pagar</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {resultados.map((resultado) => {
                  const estadoInfo = formatearEstado(resultado.estado);
                  return (
                    <tr key={resultado.vendedorId}>
                      <td className={styles['col-vendedor']}>
                        <div className={styles['vendedor-info']}>
                          <span className={styles['vendedor-id']}>{resultado.vendedorId}</span>
                          <span className={styles['vendedor-nombre']}>{resultado.nombre}</span>
                        </div>
                      </td>
                      <td className={styles['col-monto']}>{formatCurrency(resultado.mes1)}</td>
                      <td className={styles['col-monto']}>{formatCurrency(resultado.mes2)}</td>
                      <td className={styles['col-monto']}>{formatCurrency(resultado.mes3)}</td>
                      <td className={styles['col-monto-bold']}>{formatCurrency(getPromedioVentas(resultado))}</td>
                      <td className={styles['col-monto-highlight']}>{formatCurrency(resultado.ventaMesActual)}</td>
                      <td className={styles['col-cumple']}>
                        {resultado.cumpleRegla ? (
                          <span className={styles['badge-check']}>
                            <Icon name="check" size={14} /> SÍ
                          </span>
                        ) : (
                          <span className={styles['badge-x']}>
                            <Icon name="x" size={14} /> NO
                          </span>
                        )}
                      </td>
                      <td className={styles['col-porcentaje']}>{resultado.porcentajeIncentivo}%</td>
                      <td className={styles['col-incentivo']}>{formatCurrency(resultado.montoIncentivo)}</td>
                      <td className={styles['col-total']}>{formatCurrency(resultado.totalAPagar)}</td>
                      <td>
                        <span className={getBadgeClass(resultado.estado)}>
                          {estadoInfo.emoji} {estadoInfo.texto}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              {/* Fila de totales */}
              <tfoot>
                <tr className={styles['fila-totales']}>
                  <td colSpan="5" className={styles['total-label']}>
                    <Icon name="sigma" size={18} />
                    <strong>TOTALES</strong>
                  </td>
                  <td className={styles['total-value']}>{formatCurrency(totales.totalVentas)}</td>
                  <td></td>
                  <td></td>
                  <td className={styles['total-value']}>{formatCurrency(totales.totalIncentivos)}</td>
                  <td className={styles['total-value-main']}>{formatCurrency(totales.totalAPagar)}</td>
                  <td className={styles['total-count']}>
                    {totales.cantidadVendedores} vendedor{totales.cantidadVendedores !== 1 ? 'es' : ''}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Resumen de métricas */}
          <div className={styles['metricas-grid']}>
            <div className={styles['metrica-card']}>
              <div className={styles['metrica-icon']} style={{ background: 'rgba(16, 185, 129, 0.1)' }}>
                <Icon name="trending-up" size={24} color="var(--color-success)" />
              </div>
              <div className={styles['metrica-content']}>
                <span className={styles['metrica-label']}>Total Ventas</span>
                <span className={styles['metrica-value']}>{formatCurrency(totales.totalVentas)}</span>
              </div>
            </div>

            <div className={styles['metrica-card']}>
              <div className={styles['metrica-icon']} style={{ background: 'rgba(37, 99, 235, 0.1)' }}>
                <Icon name="gift" size={24} color="var(--color-primary)" />
              </div>
              <div className={styles['metrica-content']}>
                <span className={styles['metrica-label']}>Total Incentivos</span>
                <span className={styles['metrica-value']}>{formatCurrency(totales.totalIncentivos)}</span>
              </div>
            </div>

            <div className={styles['metrica-card']}>
              <div className={styles['metrica-icon']} style={{ background: 'rgba(245, 158, 11, 0.1)' }}>
                <Icon name="dollar-sign" size={24} color="var(--color-warning)" />
              </div>
              <div className={styles['metrica-content']}>
                <span className={styles['metrica-label']}>Total a Pagar</span>
                <span className={styles['metrica-value']}>{formatCurrency(totales.totalAPagar)}</span>
              </div>
            </div>

            <div className={styles['metrica-card']}>
              <div className={styles['metrica-icon']} style={{ background: 'rgba(139, 92, 246, 0.1)' }}>
                <Icon name="award" size={24} color="#8B5CF6" />
              </div>
              <div className={styles['metrica-content']}>
                <span className={styles['metrica-label']}>Bono 40% / 20%</span>
                <span className={styles['metrica-value']}>
                  {totales.vendedoresConBono40} / {totales.vendedoresConBono20}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
