# Sistema de Devoluciones - App UESG

## ✅ Implementación Completa

Se ha implementado el sistema completo de devoluciones obligatorias de prendas no vendidas con trazabilidad total.

---

## 🔄 FLUJO DE ESTADOS DEL PEDIDO

### 1. **ABIERTO** (Ventana día 5-20)
- Vendedor puede escanear productos
- Vendedor puede realizar ventas
- Admin puede cerrar manualmente

### 2. **PENDIENTE_DEVOLUCION** (Día 21+)
- ⚠️ Se marca automáticamente si hay sobrantes al finalizar ventana
- 🚫 Vendedor NO puede realizar nuevas ventas
- Admin debe registrar la devolución física
- Muestra cantidad exacta de sobrantes por producto

### 3. **CERRADO** (Definitivo)
- ✅ Pedido finalizado
- Inventario central actualizado
- Vendedor listo para nuevo ciclo

---

## 📊 CÁLCULO DE SOBRANTES (Por Producto)

```javascript
asignadoTotal = asignaciónInicial + reposiciones
vendidoTotal = ventasRegistradas
sobrante = asignadoTotal - vendidoTotal
```

**Condiciones:**
- ✅ `sobrante > 0` → Debe devolverse
- ✅ `sobrante == 0` → No hay devolución (cierre directo)
- ❌ `sobrante < 0` → ERROR CRÍTICO (inconsistencia)

---

## 🧑‍💼 FUNCIONALIDAD ADMIN

### Vista de Pedidos

**Estadísticas actualizadas:**
- Total Pedidos
- **Abiertos** (verde)
- **Pend. Devolución** (amarillo) ← NUEVO
- **Cerrados** (rojo)

**Cards de Pedido:**

Cada pedido muestra su estado con badge de color:
- 🟢 **ABIERTO** → Botón "Cerrar"
- 🟡 **PEND. DEV.** → Botón "Devolución" ← NUEVO
- 🔴 **CERRADO** → Sin acciones

### Botón "Cerrar Pedido"

Al hacer clic en "Cerrar":

1. **Si vendió todo (sobrante = 0):**
   - ✅ Cierra inmediatamente
   - Mensaje: "Pedido cerrado. El vendedor vendió todas las prendas"

2. **Si hay sobrantes:**
   - ⏸️ Cambia a `PENDIENTE_DEVOLUCION`
   - Mensaje: "Pedido marcado como PENDIENTE DEVOLUCIÓN. Debe devolver X prendas"
   - Muestra botón "Devolución"

### Botón "Devolución" (Solo visible en PENDIENTE_DEVOLUCION)

Al hacer clic:

1. Abre modal con:
   - ⚠️ Alerta de confirmación
   - Tabla detallada de sobrantes:
     - Nombre del producto
     - Asignado
     - Vendido
     - **Sobrante** (amarillo)

2. Al confirmar:
   - 📝 Registra movimientos tipo `DEVOLUCION`
   - 📦 Devuelve al inventario: `stockCentral += cantidadDevuelta`
   - ✅ Cierra pedido definitivamente
   - Mensaje: "Devolución registrada: X producto(s). Pedido cerrado. Inventario actualizado"

---

## 🔐 VALIDACIONES IMPLEMENTADAS

### En Ventas (vendedor)
```javascript
if (pedido.estado === 'PENDIENTE_DEVOLUCION') {
  return error: "Tienes prendas pendientes de devolución. 
                 Debes devolver el sobrante antes de continuar."
}
```

### En Cierre Automático (día 21)
```javascript
// Se ejecuta al iniciar la app después del día 20
cerrarPedidosAutomatico();

// Para cada pedido ABIERTO del ciclo:
if (tieneSobrantes) {
  estado = 'PENDIENTE_DEVOLUCION'
} else {
  estado = 'CERRADO'
}
```

### En Devolución
```javascript
// Validar que cantidadDevuelta <= sobranteReal
// No permitir valores negativos
// Verificar que el pedido esté en PENDIENTE_DEVOLUCION
```

---

## 📦 MODELO DE DATOS

### Pedido
```javascript
{
  idPedido: 'PED-123',
  idVendedor: 'VEN-001',
  nombreVendedor: 'Juan Pérez',
  ciclo: '2026-01', // YYYY-MM
  estado: 'ABIERTO' | 'PENDIENTE_DEVOLUCION' | 'CERRADO',
  fechaCreacion: '2026-01-05T10:00:00.000Z',
  fechaCambioEstado: '2026-01-21T00:00:00.000Z', // cuando pasa a PENDIENTE
  fechaCierre: '2026-01-22T14:30:00.000Z', // cierre definitivo
  sobrantes: [ // solo si PENDIENTE_DEVOLUCION
    {
      idProducto: 'PROD-001',
      nombreProducto: 'Camisa Azul',
      asignado: 10,
      vendido: 7,
      sobrante: 3
    }
  ],
  productos: [...],
  totalItems: 40,
  totalProductosDistintos: 5
}
```

### Movimiento de Devolución
```javascript
{
  idMovimiento: 'MOV-123',
  idPedido: 'PED-123',
  idVendedor: 'VEN-001',
  nombreVendedor: 'Juan Pérez',
  idProducto: 'PROD-001',
  nombreProducto: 'Camisa Azul',
  tipoMovimiento: 'DEVOLUCION',
  cantidad: 3,
  fecha: '2026-01-22T14:30:00.000Z',
  ciclo: '2026-01',
  metadatos: {
    asignado: 10,
    vendido: 7,
    sobrante: 3,
    usuarioValida: 'admin',
    tipoCierre: 'DEVOLUCION_ADMIN'
  }
}
```

---

## 🔄 EJEMPLO COMPLETO

### Escenario: Vendedor Juan - 40 prendas

#### **Día 5 (Inicio)**
```
Estado: ABIERTO
Asignado: 40 prendas (10 de cada tipo)
```

#### **Día 10 (Reposición)**
```
Estado: ABIERTO
Admin agrega: +10 Camisa Azul
Total asignado ahora: 50 prendas
```

#### **Día 15 (Ventas)**
```
Estado: ABIERTO
Vendedor vende: 35 prendas
Sobrante: 15 prendas
```

#### **Día 21 (Cierre Automático)**
```javascript
// Al iniciar la app:
cerrarPedidosAutomatico()

// Resultado:
Estado: PENDIENTE_DEVOLUCION
Sobrantes calculados:
  - Camisa Azul: asignado 20, vendido 10, sobrante 10
  - Pantalón: asignado 10, vendido 8, sobrante 2
  - Falda: asignado 10, vendido 9, sobrante 1
  - ...otros 0
Total a devolver: 15 prendas
```

#### **Día 22 (Devolución en Local)**
```
Admin ve badge: "PEND. DEV."
Admin clic en "Devolución"

Modal muestra:
┌─────────────────────────────────────────┐
│ ⚠️ Confirmar devolución de sobrantes    │
│                                          │
│ Producto      Asignado Vendido Sobrante │
│ Camisa Azul      20      10      10     │
│ Pantalón         10       8       2     │
│ Falda            10       9       1     │
│                                          │
│ Total a devolver: 15 unidades            │
│                                          │
│ [Cancelar]  [✓ Confirmar Devolución]    │
└─────────────────────────────────────────┘

Admin confirma:
✅ 3 movimientos DEVOLUCION registrados
✅ Inventario central +15 prendas
✅ Pedido CERRADO
✅ Juan listo para nuevo ciclo
```

---

## 🎯 CÓDIGO CLAVE

### En `pedidosService.js`:

```javascript
// Exportar constantes de estados
export const ESTADOS_PEDIDO = {
  ABIERTO: 'ABIERTO',
  PENDIENTE_DEVOLUCION: 'PENDIENTE_DEVOLUCION',
  CERRADO: 'CERRADO'
};

// Función principal de devolución
export const registrarDevolucion = (idPedido, devolucion, usuarioValida)

// Obtener sobrantes
export const obtenerSobrantesPedido = (idPedido)

// Bloqueo de ventas
if (pedidoActivo.estado === ESTADOS_PEDIDO.PENDIENTE_DEVOLUCION) {
  return { success: false, error: 'Tienes prendas pendientes...' }
}
```

### En `PedidosAdmin.jsx`:

```javascript
// Modal de devolución
const abrirModalDevolucion = (pedido) => { ... }
const handleRegistrarDevolucion = () => { ... }

// Renderizado condicional de botones
{pedido.estado === 'ABIERTO' && <Button>Cerrar</Button>}
{pedido.estado === 'PENDIENTE_DEVOLUCION' && <Button>Devolución</Button>}
```

---

## ✅ CHECKLIST DE VERIFICACIÓN

- [x] Estado `PENDIENTE_DEVOLUCION` agregado
- [x] Cierre automático marca pendientes si hay sobrantes
- [x] Cierre manual marca pendientes si hay sobrantes
- [x] Bloqueo de ventas si estado = PENDIENTE_DEVOLUCION
- [x] Función `registrarDevolucion()` implementada
- [x] Devolución actualiza inventario central
- [x] Modal de devolución con detalle de sobrantes
- [x] Validación de cantidades (no negativas, no mayores al sobrante)
- [x] Trazabilidad completa con movimientos tipo DEVOLUCION
- [x] UI actualizada con 3 estados visibles
- [x] Estadísticas muestran pendientes
- [x] Badges de color para cada estado
- [x] Vendedor queda en 0 después de devolución
- [x] Sistema listo para nuevo ciclo

---

## 🚀 USO

1. **Asignar pedido día 5-20**
2. **Vendedor vende durante ventana**
3. **Día 21: Sistema marca PENDIENTE si hay sobrantes**
4. **Admin ve badge amarillo "PEND. DEV."**
5. **Admin clic "Devolución" → confirma**
6. **Sistema cierra pedido y actualiza inventario**
7. **Vendedor listo para nuevo ciclo**

---

**Implementado por:** GitHub Copilot - Claude Sonnet 4.5
**Fecha:** 14 de enero de 2026
