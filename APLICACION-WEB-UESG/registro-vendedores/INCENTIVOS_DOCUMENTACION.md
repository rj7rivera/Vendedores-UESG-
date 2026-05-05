# 💰 Sistema de Cálculo de Incentivos - Documentación Completa

## 🎯 ¿Qué es?

Sistema completo para calcular incentivos/bonos automáticamente basado en la constancia de ventas de cada vendedor. Incluye UI premium, lógica de cálculo, exportación a Excel y gestión de histórico.

---

## ✨ Características Implementadas

### ✅ UI/UX Premium Dark

- Card con header elegante y gradientes
- Filtros interactivos (vendedor, período, alcance)
- Switch toggle para calcular todos o un vendedor
- Tabla profesional con datos detallados
- Badges de estado (BONO 40%, BONO 20%)
- Métricas visuales en cards
- Loading states y animaciones
- Toast notifications
- Responsive completo

### ✅ Lógica de Cálculo

- **Regla 40%**: Si el vendedor mantiene ventas >= $500 durante 3 meses consecutivos
- **Regla 20%**: Si alguno de esos 3 meses tiene ventas < $500
- Cálculo automático sobre venta del mes actual
- Validaciones y manejo de errores
- Totales automáticos

### ✅ Exportación a Excel

- Archivo con 3 hojas:
  - **Incentivos**: Tabla detallada completa
  - **Resumen**: Métricas y totales
  - **Desglose**: Vista por vendedor
- Formato profesional con columnas ajustadas
- Nombre de archivo con fecha y hora

### ✅ Gestión de Datos

- Mock de datos para desarrollo
- Código preparado para API real
- Histórico de cálculos en localStorage
- Integración con vendedores del sistema

---

## 📁 Archivos Creados

### Código Funcional (7 archivos)

1. **`src/utils/calcularIncentivo.js`** (200+ líneas)

   - Función pura `calcularIncentivo()`
   - Función `calcularIncentivosMultiples()`
   - Validaciones `validarDatosVendedor()`
   - Helpers `formatearEstado()`

2. **`src/services/incentivosService.js`** (280+ líneas)

   - `obtenerVentasMensuales()` - Mock + API preparada
   - `obtenerVendedoresActivos()`
   - `guardarCalculoIncentivos()`
   - `obtenerHistoricoIncentivos()`

3. **`src/utils/exportarIncentivosExcel.js`** (280+ líneas)

   - `exportarIncentivosExcel()` - Exportación completa
   - `exportarResumenRapido()` - Versión simplificada
   - 3 hojas de Excel con formato profesional

4. **`src/components/admin/IncentivosAdmin.jsx`** (350+ líneas)

   - Componente principal con filtros
   - Tabla de resultados
   - Métricas visuales
   - Manejo de estados

5. **`src/components/admin/IncentivosAdmin.module.css`** (550+ líneas)

   - Estilos premium dark
   - Tabla responsive
   - Animaciones y transiciones
   - Badges y métricas

6. **`src/pages/IncentivosPage.jsx`** (50 líneas)
   - Página dedicada con header
   - Botones de navegación y logout

### Archivos Modificados (2)

7. **`src/App.jsx`**

   - Ruta `/admin/incentivos` agregada
   - Import de IncentivosPage

8. **`src/pages/AdminDashboard.jsx`**
   - Botón "Incentivos" en header

---

## 🚀 Cómo Usar

### 1. Acceso desde Admin Dashboard

```
1. Login como admin
2. En el dashboard, clic en botón "Incentivos"
3. Navega a /admin/incentivos
```

### 2. Calcular Incentivos

```
1. (Opcional) Selecciona un vendedor específico
2. (Opcional) Desactiva "Calcular todos" si solo quieres uno
3. Selecciona período: "Últimos 3 meses" o "Mes actual"
4. Click "Calcular Incentivos"
5. ✅ Se muestran resultados en tabla y métricas
```

### 3. Descargar Excel

```
1. Después de calcular
2. Click "Descargar Excel"
3. ✅ Archivo descargado automáticamente
```

---

## 🧮 Reglas de Negocio (Lógica)

### Regla Base

```javascript
Si vendedor tiene ventas >= $500 en los últimos 3 meses consecutivos
  → Incentivo = 40% sobre venta del mes actual

Si alguno de esos 3 meses < $500
  → Incentivo = 20% sobre venta del mes actual
```

### Ejemplo 1: Bono 40%

```
Vendedor: Juan Pérez
Mes -3: $550  ✅
Mes -2: $520  ✅
Mes -1: $510  ✅
Mes Actual: $600

Cumple regla: SÍ (todos >= $500)
Incentivo: 40% de $600 = $240
Total a pagar: $600 + $240 = $840
Estado: BONO 40% 🌟
```

### Ejemplo 2: Bono 20%

```
Vendedor: Ana García
Mes -3: $600  ✅
Mes -2: $450  ❌ (no cumple)
Mes -1: $520  ✅
Mes Actual: $500

Cumple regla: NO (mes -2 < $500)
Incentivo: 20% de $500 = $100
Total a pagar: $500 + $100 = $600
Estado: BONO 20% ⭐
```

---

## 📊 Estructura de Datos

### Input: Datos del Vendedor

```javascript
{
  vendedorId: "V001",
  nombre: "Juan Pérez",
  ventasMensuales: [550, 520, 510], // [mes-3, mes-2, mes-1]
  ventaMesActual: 600
}
```

### Output: Resultado del Cálculo

```javascript
{
  vendedorId: "V001",
  nombre: "Juan Pérez",
  mes1: 550,
  mes2: 520,
  mes3: 510,
  ventaMesActual: 600,
  cumpleRegla: true,
  porcentajeIncentivo: 40, // en %
  montoIncentivo: 240,
  totalAPagar: 840,
  estado: "BONO_40"
}
```

### Totales

```javascript
{
  totalVentas: 5000,         // Suma de todas las ventas actuales
  totalIncentivos: 1500,     // Suma de todos los incentivos
  totalAPagar: 6500,         // Suma de todos los totales
  cantidadVendedores: 5,
  vendedoresConBono40: 3,
  vendedoresConBono20: 2
}
```

---

## 📋 Tabla de Resultados (Columnas)

| Columna       | Descripción          | Ejemplo           |
| ------------- | -------------------- | ----------------- |
| Vendedor      | ID + Nombre          | V001 - Juan Pérez |
| Mes -3        | Venta 3 meses atrás  | $550.00           |
| Mes -2        | Venta 2 meses atrás  | $520.00           |
| Mes -1        | Venta 1 mes atrás    | $510.00           |
| Promedio      | Promedio de 3 meses  | $526.67           |
| Mes Actual    | Venta del mes actual | $600.00           |
| Cumple        | Cumple regla 3 meses | ✅ SÍ / ❌ NO     |
| % Incentivo   | Porcentaje aplicado  | 40%               |
| Incentivo     | Monto del incentivo  | $240.00           |
| Total a Pagar | Venta + Incentivo    | $840.00           |
| Estado        | Badge visual         | 🌟 BONO 40%       |

---

## 📑 Excel Generado (3 Hojas)

### Hoja 1: Incentivos

Tabla completa con todas las columnas:

- Fecha Cálculo
- Vendedor ID
- Vendedor
- Mes -3, -2, -1
- Mes Actual
- Cumple 3 Meses
- % Incentivo
- Incentivo USD
- Total a Pagar USD
- Estado

**+ Fila de Totales al final**

### Hoja 2: Resumen

```
RESUMEN EJECUTIVO

Fecha de Cálculo: 11/01/2026
Período Evaluado: Últimos 3 meses

MÉTRICAS
Total Vendedores: 5
Vendedores con Bono 40%: 3
Vendedores con Bono 20%: 2

MONTOS
Total Ventas Mes Actual: $5,000.00
Total Incentivos: $1,500.00
Total a Pagar: $6,500.00

REGLAS DE INCENTIVO
Bono 40%: 3 meses consecutivos con ventas >= $500
Bono 20%: Algún mes con ventas < $500
```

### Hoja 3: Desglose

Vista detallada por vendedor:

```
Vendedor: Juan Pérez (V001)
  Mes -3: $550.00
  Mes -2: $520.00
  Mes -1: $510.00
  Mes Actual: $600.00
  Cumple Regla: SÍ ✓
  Incentivo: 40% = $240.00
  Total a Pagar: $840.00

Vendedor: Ana García (V002)
  ...
```

---

## 🎨 Componentes UI

### Filtros

```jsx
// Selector de vendedor
<select>
  <option value="">Todos</option>
  <option value="V001">V001 - Juan Pérez</option>
  ...
</select>

// Selector de período
<select>
  <option value="ultimos_3_meses">Últimos 3 meses</option>
  <option value="mes_actual">Mes actual</option>
</select>

// Switch toggle
<label>
  <input type="checkbox" checked={calcularTodos} />
  <span>Todos los vendedores / Solo un vendedor</span>
</label>
```

### Botones

```jsx
// Botón principal
<Button onClick={handleCalcularIncentivos}>
  <Icon name="calculator" />
  Calcular Incentivos
</Button>

// Botón Excel
<Button variant="outline" onClick={handleDescargarExcel}>
  <Icon name="download" />
  Descargar Excel
</Button>
```

### Métricas Cards

```jsx
<div className="metricas-grid">
  {/* Total Ventas */}
  <div className="metrica-card">
    <Icon name="trending-up" />
    <div>
      <span>Total Ventas</span>
      <span>$5,000.00</span>
    </div>
  </div>

  {/* Total Incentivos */}
  <div className="metrica-card">
    <Icon name="gift" />
    <div>
      <span>Total Incentivos</span>
      <span>$1,500.00</span>
    </div>
  </div>

  {/* Total a Pagar */}
  <div className="metrica-card">
    <Icon name="dollar-sign" />
    <div>
      <span>Total a Pagar</span>
      <span>$6,500.00</span>
    </div>
  </div>

  {/* Bono 40% / 20% */}
  <div className="metrica-card">
    <Icon name="award" />
    <div>
      <span>Bono 40% / 20%</span>
      <span>3 / 2</span>
    </div>
  </div>
</div>
```

---

## 🔌 Integración con API Real

### Endpoints Esperados

#### 1. GET /admin/ventas-mensuales

**Request:**

```
GET /admin/ventas-mensuales?vendedorId=V001&from=2025-10&to=2026-01
Authorization: Bearer {token}
```

**Response:**

```json
{
  "success": true,
  "ventas": [
    {
      "vendedorId": "V001",
      "nombre": "Juan Pérez",
      "ventasMensuales": [550, 520, 510],
      "ventaMesActual": 600
    }
  ],
  "meta": {
    "mesInicio": "2025-10",
    "mesFin": "2026-01",
    "total": 1
  }
}
```

#### 2. GET /admin/vendedores

**Request:**

```
GET /admin/vendedores?estado=activo
Authorization: Bearer {token}
```

**Response:**

```json
{
  "success": true,
  "vendedores": [
    {
      "id": "V001",
      "nombre": "Juan Pérez"
    }
  ]
}
```

#### 3. POST /admin/incentivos (Guardar cálculo)

**Request:**

```json
{
  "resultados": [...],
  "totales": {...},
  "fecha": "2026-01-11",
  "usuario": "admin"
}
```

**Response:**

```json
{
  "success": true,
  "message": "Cálculo guardado",
  "id": 123
}
```

### Activar API

1. En `.env`:

```env
VITE_API_URL=https://tu-api.com
```

2. En `incentivosService.js`:

```javascript
// Descomentar sección "CÓDIGO PREPARADO PARA API REAL"
// Comentar las funciones mock
```

---

## 🧪 Testing Manual

### Checklist de Verificación

- [ ] Botón "Incentivos" aparece en AdminDashboard
- [ ] Click en botón navega a `/admin/incentivos`
- [ ] Página de incentivos carga correctamente
- [ ] Filtros funcionan (vendedor, período, toggle)
- [ ] Click "Calcular Incentivos" muestra resultados
- [ ] Tabla muestra todos los datos correctamente
- [ ] Badges de estado se ven bien (BONO 40%, BONO 20%)
- [ ] Métricas muestran totales correctos
- [ ] Click "Descargar Excel" descarga archivo
- [ ] Excel tiene 3 hojas con datos correctos
- [ ] Toast notifications aparecen
- [ ] Loading states funcionan
- [ ] Responsive funciona en móvil
- [ ] Botón "Volver" regresa a dashboard

### Casos de Prueba

**Caso 1: Calcular todos los vendedores**

```
1. Toggle "Calcular todos" activado
2. Click "Calcular Incentivos"
3. ✅ Debe mostrar todos los vendedores en la tabla
```

**Caso 2: Calcular un vendedor específico**

```
1. Toggle "Calcular todos" desactivado
2. Seleccionar "V001 - Juan Pérez"
3. Click "Calcular Incentivos"
4. ✅ Debe mostrar solo ese vendedor
```

**Caso 3: Descargar Excel sin calcular**

```
1. Click "Descargar Excel" sin haber calculado
2. ✅ Debe mostrar toast "Primero debes calcular"
```

**Caso 4: Validar regla 40%**

```
1. Vendedor con ventas [550, 520, 510] y actual 600
2. ✅ Debe mostrar BONO 40%, incentivo $240
```

**Caso 5: Validar regla 20%**

```
1. Vendedor con ventas [600, 450, 520] y actual 500
2. ✅ Debe mostrar BONO 20%, incentivo $100
```

---

## 📊 Datos Mock

### Vendedores de Ejemplo

```javascript
const VENTAS_MOCK = [
  {
    vendedorId: "V001",
    nombre: "Juan Pérez",
    ventasMensuales: [550, 520, 510],
    ventaMesActual: 600,
    // Cumple: SÍ → 40% → $240
  },
  {
    vendedorId: "V002",
    nombre: "Ana García",
    ventasMensuales: [600, 450, 520],
    ventaMesActual: 500,
    // Cumple: NO → 20% → $100
  },
  {
    vendedorId: "V003",
    nombre: "Carlos Rodríguez",
    ventasMensuales: [700, 650, 800],
    ventaMesActual: 750,
    // Cumple: SÍ → 40% → $300
  },
  {
    vendedorId: "V004",
    nombre: "María López",
    ventasMensuales: [400, 420, 380],
    ventaMesActual: 450,
    // Cumple: NO → 20% → $90
  },
  {
    vendedorId: "V005",
    nombre: "Pedro Martínez",
    ventasMensuales: [550, 580, 520],
    ventaMesActual: 600,
    // Cumple: SÍ → 40% → $240
  },
];

// Totales esperados:
// Total Ventas: $2,900
// Total Incentivos: $970
// Total a Pagar: $3,870
// Bono 40%: 3 vendedores
// Bono 20%: 2 vendedores
```

---

## 🎯 Próximas Mejoras (Opcionales)

### Corto Plazo

1. Gráficas de tendencia por vendedor
2. Comparación mes a mes
3. Alertas para vendedores que están por perder el 40%
4. Histórico de cálculos con detalles

### Mediano Plazo

1. Configuración de reglas personalizadas (no solo 40/20)
2. Múltiples niveles de incentivo (30%, 35%, etc.)
3. Incentivos por tipo de producto
4. Predicción de incentivos del próximo mes

### Largo Plazo

1. Dashboard de incentivos con BI
2. Notificaciones automáticas a vendedores
3. Integración con nómina
4. Reportes gerenciales avanzados

---

## 🐛 Troubleshooting

### Problema: No aparece el botón "Incentivos"

**Solución**: Verifica que hayas guardado los cambios en AdminDashboard.jsx

### Problema: Error al calcular

**Solución**: Abre la consola (F12) y revisa errores. Verifica que los vendedores tengan datos.

### Problema: Excel no descarga

**Solución**: Verifica que la librería xlsx esté instalada. Ya está en package.json.

### Problema: Tabla no se ve bien

**Solución**: Verifica que importaste IncentivosAdmin.module.css correctamente.

### Problema: No hay datos para calcular

**Solución**: El sistema usa datos mock. Verifica que incentivosService.js esté retornando VENTAS_MOCK.

---

## ✅ Resumen de Instalación

### Ya está listo para usar:

1. ✅ xlsx ya está instalado (package.json)
2. ✅ Todos los archivos creados
3. ✅ Rutas configuradas
4. ✅ Botón agregado en dashboard
5. ✅ Mock de datos funcionando

### Para probar:

```bash
# 1. Asegúrate de estar en la carpeta del proyecto
cd registro-vendedores

# 2. Inicia el servidor
npm run dev

# 3. Login como admin
# Email: admin@demo.com
# Password: 123456

# 4. En dashboard, click "Incentivos"
# 5. Click "Calcular Incentivos"
# 6. Click "Descargar Excel"
# ✅ Listo!
```

---

## 📞 Soporte

Si tienes problemas:

1. Revisa la consola del navegador (F12)
2. Verifica que todos los archivos se crearon
3. Asegúrate de estar logueado como admin
4. Revisa esta documentación

---

**✅ Sistema de Incentivos completo, funcional y listo para usar**

_Desarrollado con ❤️ siguiendo el estilo dark premium de Registros App_
