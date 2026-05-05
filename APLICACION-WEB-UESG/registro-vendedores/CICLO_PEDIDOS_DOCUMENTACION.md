# 📦 Sistema de Ciclo de Pedidos UESG - Documentación Completa

## 🎯 Descripción General

Sistema integral de gestión de pedidos para vendedores puerta a puerta con ciclos mensuales controlados, trazabilidad completa y gestión automática de devoluciones.

---

## 🔄 Flujo del Ciclo de Pedidos

### Diagrama del Ciclo

```
┌─────────────────────────────────────────────────────────────────┐
│ DÍA 1-4: Preparación                                            │
│ └─ Sistema cerrado, no se pueden crear pedidos                 │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│ DÍA 5: Apertura del Ciclo                                       │
│ └─ Admin crea pedido inicial (máx 40 prendas)                  │
│ └─ Se registra movimiento: ASIGNACION                          │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│ DÍA 5-20: Ventana Activa                                        │
│ ├─ Vendedor realiza ventas                                      │
│ │  └─ Se registra movimiento: VENTA                            │
│ ├─ Vendedor solicita reposiciones                              │
│ │  └─ Se registra movimiento: REPOSICION                       │
│ └─ Admin puede cerrar pedido manualmente                        │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│ DÍA 20 23:59: Cierre Automático                                 │
│ ├─ Sistema cierra todos los pedidos abiertos                    │
│ ├─ Calcula sobrantes por producto                              │
│ ├─ Registra devoluciones automáticas                           │
│ │  └─ Se registra movimiento: DEVOLUCION                       │
│ └─ Stock del vendedor queda en 0                               │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│ DÍA 21+: Reinicio                                               │
│ └─ Vendedor sin pedido activo hasta próximo ciclo              │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🧱 Arquitectura del Sistema

### 1. Capa de Datos

#### Pedido
```javascript
{
  idPedido: "PED-1234567890-ABC123",
  idVendedor: "vendedor-001",
  nombreVendedor: "Juan Pérez",
  fechaCreacion: "2026-01-05T10:00:00.000Z",
  fechaCierre: "2026-01-20T23:59:59.000Z",
  ciclo: "2026-01",  // YYYY-MM
  estado: "ABIERTO" | "CERRADO",
  cupoMaximo: 40,
  unidadesPedidoInicial: 35,
  unidadesReposicion: 10,
  totalItems: 45,
  totalProductosDistintos: 8,
  productos: [
    {
      idProducto: "PROD-001",
      nombreProducto: "Camisa Azul",
      descripcion: "Talla M",
      cantidad: 5,
      tipoMovimiento: "PEDIDO" | "REPOSICION",
      fechaAgregado: "2026-01-05T10:00:00.000Z"
    }
  ]
}
```

#### Movimiento (Trazabilidad)
```javascript
{
  idMovimiento: "MOV-1234567890-XYZ789",
  idPedido: "PED-1234567890-ABC123",
  idVendedor: "vendedor-001",
  nombreVendedor: "Juan Pérez",
  idProducto: "PROD-001",
  nombreProducto: "Camisa Azul",
  tipoMovimiento: "ASIGNACION" | "REPOSICION" | "VENTA" | "DEVOLUCION",
  cantidad: 5,
  ciclo: "2026-01",
  fecha: "2026-01-05T10:00:00.000Z",
  metadatos: {
    // Datos adicionales según el tipo de movimiento
    descripcion: "Talla M",
    stockAnterior: 10,
    stockNuevo: 5,
    tipoCierre: "AUTOMATICO" | "MANUAL"
  }
}
```

### 2. Capa de Servicios

#### pedidosService.js
**Funciones Principales:**
- `crearPedido(idVendedor, nombreVendedor)` - Crea pedido inicial
- `agregarProductoPedido(idPedido, producto)` - Agrega producto con validación de cupo
- `obtenerPedidoActivo(idVendedor)` - Obtiene pedido del ciclo actual
- `cerrarPedidosAutomatico()` - Cierre automático día 20
- `cerrarPedidoManual(idPedido)` - Cierre manual por admin
- `descontarStockPedido(idVendedor, productos)` - Descuenta stock al vender
- `validarVentaProducto(idVendedor, idProducto, cantidad)` - Valida disponibilidad

**Funciones de Movimientos:**
- `obtenerMovimientosPedido(idPedido)` - Historial completo
- `obtenerResumenMovimientos(idPedido)` - Resumen con totales
- `obtenerDevolucionesPendientes(idPedido)` - Sobrantes a devolver
- `obtenerBalanceProducto(idPedido, idProducto)` - Balance por producto

#### movimientosService.js
**Funciones Principales:**
- `registrarMovimiento(params)` - Registra cualquier tipo de movimiento
- `obtenerMovimientosPedido(idPedido)` - Historial ordenado por fecha
- `obtenerMovimientosVendedor(idVendedor, ciclo)` - Movimientos del vendedor
- `calcularBalanceProducto(idPedido, idProducto)` - Calcula asignado/vendido/devuelto
- `generarReporteDevolucionesPendientes(idPedido)` - Productos con sobrante

### 3. Componentes UI

#### HistorialMovimientos.jsx
Visualiza la trazabilidad completa con:
- Resumen con tarjetas de totales (asignaciones, reposiciones, ventas, devoluciones)
- Filtros por tipo de movimiento
- Lista cronológica de movimientos
- Colores diferenciados por tipo:
  - 🔵 ASIGNACION (Azul)
  - 🟢 REPOSICION (Verde)
  - 🟠 VENTA (Naranja)
  - ⚪ DEVOLUCION (Gris)

#### PedidosAdmin.jsx
Vista de administración con:
- Creación de pedidos (cupo 40)
- Gestión de productos (escáner o manual)
- Vista de todos los pedidos
- Modal con tabs: Productos | Historial
- Exportación a Excel

#### PedidosVendedor.jsx
Vista del vendedor con:
- Visualización de pedido asignado
- Stock disponible por producto
- Banner informativo según estado
- Historial de movimientos integrado
- Mensaje de devolución en pedidos cerrados

---

## 📋 Reglas de Negocio

### 1. Pedido Inicial (Día 5)
✅ **Permitido:**
- Crear pedido con máximo 40 prendas
- Agregar productos por escaneo o manual
- Modificar cantidades del pedido

❌ **Prohibido:**
- Exceder cupo de 40 prendas
- Crear pedido fuera de ventana (día 1-4 o 21+)
- Crear segundo pedido en mismo ciclo

**Registro de Movimiento:**
```javascript
tipoMovimiento: "ASIGNACION"
cantidad: [cantidad asignada]
metadatos: { descripcion, origenAgregado: "nuevo" | "actualizado" }
```

### 2. Reposición (Día 5-20)
✅ **Permitido:**
- Solicitar más unidades de cualquier producto
- Múltiples reposiciones del mismo producto
- Sin límite de cantidad total

❌ **Prohibido:**
- Reposición fuera de ventana
- Reposición en pedido cerrado

**Registro de Movimiento:**
```javascript
tipoMovimiento: "REPOSICION"
cantidad: [cantidad solicitada]
metadatos: { descripcion, origenAgregado: "nuevo" | "actualizado" }
```

### 3. Ventas (Día 5-20)
✅ **Permitido:**
- Vender productos asignados en el pedido
- Vender hasta agotar stock disponible

❌ **Prohibido:**
- Vender productos no asignados
- Vender más unidades que el stock disponible
- Vender con pedido cerrado

**Registro de Movimiento:**
```javascript
tipoMovimiento: "VENTA"
cantidad: [cantidad vendida]
metadatos: { 
  stockAnterior: 10,
  stockNuevo: 5
}
```

### 4. Cierre Automático (Día 20 23:59)
El sistema ejecuta automáticamente:

1. Cambia estado a CERRADO
2. Calcula sobrantes: `asignado - vendido`
3. Registra devoluciones automáticas
4. Bloquea nuevas operaciones

**Registro de Movimiento:**
```javascript
tipoMovimiento: "DEVOLUCION"
cantidad: [sobrante calculado]
metadatos: {
  asignado: 40,
  vendido: 30,
  tipoCierre: "AUTOMATICO"
}
```

### 5. Cierre Manual (Admin)
Admin puede cerrar pedido antes del día 20:

1. Valida que pedido esté abierto
2. Calcula sobrantes
3. Registra devoluciones
4. Cierra pedido

**Registro de Movimiento:**
```javascript
tipoMovimiento: "DEVOLUCION"
cantidad: [sobrante calculado]
metadatos: {
  asignado: 40,
  vendido: 25,
  tipoCierre: "MANUAL"
}
```

### 6. Reinicio de Ciclo (Día 21+)
- Stock del vendedor = 0
- Sin pedido activo
- Debe esperar nuevo ciclo
- Historial se conserva

---

## 🔧 Implementación Técnica

### Inicialización del Sistema

```javascript
// En App.jsx o componente raíz
useEffect(() => {
  // Cierre automático al iniciar app
  pedidosService.cerrarPedidosAutomatico();
}, []);
```

### Crear Pedido

```javascript
const result = pedidosService.crearPedido(vendedorId, nombreVendedor);

if (result.success) {
  // Pedido creado
  console.log(result.pedido);
} else {
  // Error: ventana cerrada o pedido existente
  console.error(result.error);
}
```

### Agregar Producto

```javascript
const producto = {
  idProducto: "PROD-001",
  nombreProducto: "Camisa",
  descripcion: "Talla M",
  cantidad: 5,
  tipoMovimiento: "PEDIDO" // o "REPOSICION"
};

const result = pedidosService.agregarProductoPedido(idPedido, producto);

if (result.success) {
  // Producto agregado + movimiento registrado
  console.log(result.pedido);
}
```

### Realizar Venta

```javascript
const productosVendidos = [
  { idProducto: "PROD-001", cantidad: 3 },
  { idProducto: "PROD-002", cantidad: 2 }
];

const result = pedidosService.descontarStockPedido(vendedorId, productosVendidos);

if (result.success) {
  // Stock descontado + movimientos VENTA registrados
  console.log(result.detalles);
}
```

### Cerrar Pedido Manual

```javascript
const result = pedidosService.cerrarPedidoManual(idPedido);

if (result.success) {
  // Pedido cerrado + devoluciones registradas
  console.log(`${result.devolucionesRegistradas} devoluciones procesadas`);
}
```

### Consultar Historial

```javascript
// Historial completo
const movimientos = pedidosService.obtenerMovimientosPedido(idPedido);

// Resumen con totales
const resumen = pedidosService.obtenerResumenMovimientos(idPedido);
console.log(`Asignado: ${resumen.totalAsignado}`);
console.log(`Vendido: ${resumen.totalVentas}`);
console.log(`Devuelto: ${resumen.totalDevoluciones}`);
console.log(`Sobrante: ${resumen.sobrante}`);

// Devoluciones pendientes
const pendientes = pedidosService.obtenerDevolucionesPendientes(idPedido);
pendientes.forEach(p => {
  console.log(`${p.nombreProducto}: ${p.sobrante} unidades a devolver`);
});
```

---

## 📊 Tipos de Movimiento

### ASIGNACION
- **Cuándo**: Al crear pedido inicial o agregar productos
- **Efecto**: Incrementa stock del vendedor
- **Límite**: 40 prendas en total para pedido inicial
- **Color UI**: 🔵 Azul (#0066CC)

### REPOSICION
- **Cuándo**: Al solicitar más stock (día 5-20)
- **Efecto**: Incrementa stock del vendedor
- **Límite**: Sin límite
- **Color UI**: 🟢 Verde (#00A651)

### VENTA
- **Cuándo**: Al registrar venta
- **Efecto**: Disminuye stock del vendedor
- **Límite**: No exceder stock disponible
- **Color UI**: 🟠 Naranja (#FF6B00)

### DEVOLUCION
- **Cuándo**: Al cerrar pedido (automático o manual)
- **Efecto**: Registra sobrantes devueltos
- **Límite**: No puede ser negativo
- **Color UI**: ⚪ Gris (#999999)

---

## 🔍 Casos de Uso Reales

### Caso 1: Ciclo Normal

```
Día 5:
- Admin asigna pedido: 40 prendas (8 productos × 5 uds c/u)
- Movimientos: 8 ASIGNACION

Día 10:
- Vendedor vende: 15 prendas
- Movimientos: 15 VENTA
- Stock restante: 25

Día 12:
- Vendedor solicita reposición: 10 prendas
- Movimientos: 10 REPOSICION
- Stock total: 35

Día 18:
- Vendedor vende: 20 prendas
- Movimientos: 20 VENTA
- Stock restante: 15

Día 20 23:59:
- Cierre automático
- Sobrantes: 15 prendas
- Movimientos: 15 DEVOLUCION
- Stock final: 0
```

### Caso 2: Cierre Manual Anticipado

```
Día 5:
- Admin asigna pedido: 30 prendas

Día 8:
- Vendedor vende: 25 prendas

Día 10:
- Admin cierra pedido manualmente
- Sobrantes: 5 prendas
- Movimientos: 5 DEVOLUCION (tipoCierre: MANUAL)
- Pedido CERRADO antes de día 20
```

### Caso 3: Reposiciones Múltiples

```
Día 5:
- Pedido inicial: 40 prendas

Día 7:
- Venta: 20 prendas
- Reposición: 15 prendas

Día 12:
- Venta: 25 prendas
- Reposición: 20 prendas

Día 18:
- Venta: 15 prendas

Día 20:
- Cierre: Sobrantes = (40+15+20) - (20+25+15) = 15
```

---

## ✅ Validaciones del Sistema

### Ventana Temporal
```javascript
const ventana = pedidosService.verificarVentanaPedidos();

if (!ventana.enVentana) {
  // Bloquear operación
  alert(ventana.mensaje);
}
```

### Cupo de Pedido
```javascript
// Automático en agregarProductoPedido()
if (totalPedido + nuevaCantidad > 40) {
  return { error: "Cupo agotado. Usa reposición." };
}
```

### Stock Disponible
```javascript
const validacion = pedidosService.validarVentaProducto(
  vendedorId,
  idProducto,
  cantidad
);

if (!validacion.valido) {
  alert(validacion.mensaje);
}
```

---

## 📱 Interfaz de Usuario

### Admin - PedidosAdmin.jsx

**Funcionalidades:**
- ✅ Crear pedidos para vendedores
- ✅ Agregar productos (escáner o manual)
- ✅ Ver lista de todos los pedidos
- ✅ Ver detalle con tabs (Productos | Historial)
- ✅ Cerrar pedido manualmente
- ✅ Exportar a Excel

**Estados Visuales:**
- 🟢 Ventana activa (día 5-20)
- 🔴 Ventana cerrada (día 1-4 o 21+)
- 📊 Estadísticas en tiempo real

### Vendedor - PedidosVendedor.jsx

**Funcionalidades:**
- ✅ Ver pedido asignado
- ✅ Ver stock disponible por producto
- ✅ Identificar tipo (Pedido | Reposición)
- ✅ Ver historial de movimientos
- ✅ Banner informativo según estado

**Estados Visuales:**
- 🟣 Pedido asignado (ABIERTO)
- 🟡 Pedido cerrado con devoluciones
- ⚪ Sin pedido activo

---

## 🚀 Próximas Mejoras

### Funcionalidades Sugeridas
1. **Notificaciones Push**: Alertar cierre automático
2. **Reportes Avanzados**: Análisis de ventas por vendedor
3. **Gestión de Inventario Central**: Reabastecimiento automático
4. **Integración Contable**: Exportar datos para facturación
5. **App Móvil Nativa**: Escaneo offline

### Optimizaciones
1. **IndexedDB**: Reemplazar localStorage para mejor rendimiento
2. **Backend API**: Sincronización en tiempo real
3. **Cache de Consultas**: Reducir lecturas repetidas
4. **Paginación**: Historial con carga lazy

---

## 📞 Soporte

Para dudas sobre el sistema:
- Revisar código en `src/services/pedidosService.js`
- Revisar código en `src/services/movimientosService.js`
- Consultar componente `HistorialMovimientos.jsx`

---

**Última actualización:** 14 de enero de 2026  
**Versión del sistema:** 2.0.0  
**Autor:** Sistema UESG - Gestión de Vendedores
