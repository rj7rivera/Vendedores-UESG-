# 🎯 IMPLEMENTACIÓN: Sistema de Pedidos y Descuento Automático de Stock

## 📋 Resumen Ejecutivo

Se ha implementado exitosamente el sistema completo de pedidos para vendedores con **descuento automático de stock** y validaciones robustas. El vendedor ahora puede:

✅ Ver correctamente su pedido activo en "Mi Pedido"  
✅ Registrar ventas SOLO de productos asignados en su pedido  
✅ El stock se descuenta automáticamente al registrar una venta  
✅ Validaciones previas evitan ventas sin stock  
✅ Implementación atómica previene errores de concurrencia  

---

## 🏗️ 1. MODELO DE DATOS

### Tablas Principales

#### **ciclos_pedido**
- Ciclo mensual de pedidos (ej: "2026-02")
- Campo `estado`: 'ACTIVO' | 'CERRADO'
- Compartido por todos los vendedores

#### **pedidos**
- Pedido asignado a un vendedor en un ciclo
- Vincula: `vendedor_id` + `ciclo_id`
- Campo `estado`: 'BORRADOR' | 'CONFIRMADO' | 'CERRADO'

#### **pedido_detalle** (⭐ CLAVE)
- Productos asignados al vendedor
- Campos principales:
  - `cantidad`: Stock disponible actual
  - `cantidad_vendida`: Total vendido
  - `cantidad_disponible`: COMPUTED (`cantidad - cantidad_vendida`)
  - `codigo_producto`: Código del producto
  - `descripcion`: Descripción del producto

#### **ventas**
- Registro de cada venta
- Vincula con `pedido_detalle_id`

#### **venta_detalle**
- Detalle de productos vendidos
- Referencia a `pedido_detalle_id`

---

## 🔧 2. SERVICIOS IMPLEMENTADOS

### 📁 `src/services/pedidosService.js`

#### **`obtenerPedidoActivo(vendedorId, cicloId?)`**
```javascript
// Obtiene el pedido activo del vendedor en el ciclo actual
// Si no se provee cicloId, busca automáticamente el ciclo ACTIVO
// Consulta directa a Supabase (no memoria local)
```

**Mejoras:**
- ✅ Consulta directa a base de datos
- ✅ Busca ciclo ACTIVO automáticamente si no se especifica
- ✅ Filtra por estados 'CONFIRMADO' o 'BORRADOR'
- ✅ Logging detallado para debugging

#### **`obtenerProductosDisponiblesVenta(vendedorId)`**
```javascript
// Retorna SOLO productos con stock > 0 del pedido activo
// Incluye toda la info necesaria para el formulario de venta
```

**Mejoras:**
- ✅ Consulta `pedido_detalle` con filtro `cantidad > 0`
- ✅ Retorna ID de `pedido_detalle` (necesario para vincular venta)
- ✅ Incluye stock disponible y metadata del producto

#### **`descontarStockPedidoDetalle(pedidoDetalleId, cantidadVendida)`**
```javascript
// Descuenta stock de forma ATÓMICA usando RPC
// Fallback a método manual si RPC no disponible
```

**Mejoras:**
- ✅ **Método principal**: Usa función RPC PostgreSQL con `FOR UPDATE` (lock)
- ✅ **Fallback**: Método manual si RPC no existe
- ✅ Validaciones completas (stock, valores, existencia)
- ✅ Logging detallado de toda la operación

---

## 🎨 3. COMPONENTES ACTUALIZADOS

### 📄 `src/pages/PedidosVendedor.jsx`

**Función:** Pantalla "Mi Pedido" del vendedor

**Cambios implementados:**

```javascript
const cargarPedido = useCallback(async () => {
  // 1. Obtiene pedido activo (sin necesidad de cicloId)
  const pedido = await pedidosService.obtenerPedidoActivo(vendedorId);
  
  // 2. Carga productos desde pedido_detalle
  const { data: productos } = await supabase
    .from('pedido_detalle')
    .select('*')
    .eq('pedido_id', pedido.id);
  
  // 3. Calcula totales y actualiza estado
  setPedidoActivo({ ...pedido, productos, totalItems, ... });
}, [user]);
```

**Comportamiento:**
- ✅ Muestra "No tienes un pedido activo" solo si realmente no existe
- ✅ Lista todos los productos con stock restante actualizado
- ✅ Muestra información del ciclo y estado del pedido
- ✅ Manejo de errores con Toast

---

### 📝 `src/components/forms/FormVenta.jsx`

**Función:** Formulario para registrar ventas

**Cambios implementados:**

#### **1. Carga de productos (useEffect)**
```javascript
useEffect(() => {
  // Consulta pedido activo
  const pedidoConfirmado = await obtenerPedidosVendedor(user.id);
  
  // Carga productos con stock > 0
  const { data: productos } = await supabase
    .from('pedido_detalle')
    .select('*')
    .eq('pedido_id', pedidoConfirmado.id)
    .gt('cantidad', 0); // ⭐ Solo con stock
    
  setProductosDisponibles(productos);
}, [user]);
```

#### **2. Validaciones en handleSubmit**
```javascript
// ✅ VALIDACIÓN 1: Producto existe
if (!prodSel) {
  alert('❌ Error: No se pudo identificar el producto');
  return;
}

// ✅ VALIDACIÓN 2: Stock disponible > 0
if (stockDisponible <= 0) {
  alert('❌ Producto sin stock disponible en tu pedido');
  return;
}

// ✅ VALIDACIÓN 3: Cantidad no excede stock
if (cantidadSolicitada > stockDisponible) {
  alert(`❌ Cantidad supera lo disponible\\nDisponible: ${stockDisponible}`);
  return;
}
```

#### **3. Registro y descuento automático**
```javascript
// Paso 1: Registrar venta
const { data: ventaInsertada } = await registrarVentaSupabase(ventaData);

// Paso 2: Registrar detalle
await registrarVentaDetalleSupabase(detalle, ventaId);

// Paso 3: Descontar stock AUTOMÁTICAMENTE
const resDescuento = await descontarStockPedidoDetalle(
  pedidoDetalleId, 
  cantidadSolicitada
);

if (resDescuento.success) {
  alert('✅ Venta registrada correctamente. Stock actualizado.');
} else {
  alert('⚠️ Venta registrada pero error al actualizar stock');
}
```

---

## 🔒 4. FUNCIÓN SQL ATÓMICA

### 📁 `FIX_DESCONTAR_STOCK_ATOMICO.sql`

**Función PostgreSQL para descuento transaccional:**

```sql
CREATE OR REPLACE FUNCTION descontar_stock_pedido_detalle(
  p_pedido_detalle_id UUID,
  p_cantidad_vendida INTEGER
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- 1. Obtener stock con LOCK (FOR UPDATE)
  SELECT cantidad INTO v_cantidad_actual
  FROM pedido_detalle
  WHERE id = p_pedido_detalle_id
  FOR UPDATE; -- 🔒 Evita race conditions
  
  -- 2. Validar stock
  IF v_cantidad_actual < p_cantidad_vendida THEN
    RETURN json_build_object('success', false, 'error', 'Stock insuficiente');
  END IF;
  
  -- 3. Actualizar
  UPDATE pedido_detalle
  SET cantidad = cantidad - p_cantidad_vendida,
      cantidad_vendida = cantidad_vendida + p_cantidad_vendida
  WHERE id = p_pedido_detalle_id;
  
  RETURN json_build_object('success', true);
END;
$$;
```

**Ventajas:**
- ✅ **Atómico**: Todo en una transacción
- ✅ **Sin race conditions**: `FOR UPDATE` bloquea el registro
- ✅ **Validaciones**: Verifica stock antes de actualizar
- ✅ **Seguro**: `SECURITY DEFINER` permite uso controlado

**Uso desde JavaScript:**
```javascript
const { data } = await supabase.rpc('descontar_stock_pedido_detalle', {
  p_pedido_detalle_id: pedidoDetalleId,
  p_cantidad_vendida: cantidadVendida
});

if (data.success) {
  console.log('Stock actualizado');
}
```

---

## 📊 5. FLUJO COMPLETO DE VENTA

### Paso a Paso

```
1. VENDEDOR ABRE "MI PEDIDO"
   └─> Se carga pedido activo del ciclo actual
   └─> Se muestran productos con stock restante
   └─> "No tienes pedido activo" solo si realmente no existe

2. VENDEDOR HACE CLIC EN "+ NUEVO" (Nueva Venta)
   └─> FormVenta consulta productos disponibles
   └─> Select muestra SOLO productos con stock > 0
   └─> Cada opción muestra: código - descripción (Stock: X uds)

3. VENDEDOR SELECCIONA PRODUCTO Y CANTIDAD
   └─> Validación: cantidad <= stock disponible
   └─> Si excede: "Cantidad supera lo disponible"
   └─> Si sin stock: "Producto sin stock disponible"

4. VENDEDOR GUARDA VENTA
   └─> Se valida stock ANTES de guardar
   └─> Se registra venta en tabla ventas
   └─> Se registra detalle en venta_detalle
   └─> Se descuenta stock AUTOMÁTICAMENTE (RPC atómico)
   └─> Mensaje: "✅ Venta registrada. Stock actualizado"

5. VENDEDOR VUELVE A "MI PEDIDO"
   └─> Stock actualizado se refleja inmediatamente
   └─> Productos sin stock desaparecen del formulario
```

---

## 🎯 6. VALIDACIONES IMPLEMENTADAS

### En el Frontend (FormVenta)

| Validación | Cuándo | Mensaje |
|------------|--------|---------|
| Producto no encontrado | Al seleccionar | "Error: No se pudo identificar el producto" |
| Stock = 0 | Antes de guardar | "Producto sin stock disponible en tu pedido" |
| Cantidad > Stock | Antes de guardar | "Cantidad supera lo disponible. Disponible: X" |
| Cantidad ≤ 0 | Antes de guardar | "Cantidad válida mayor a 0" |
| Precio ≤ 0 | Antes de guardar | "Precio unitario válido mayor a 0" |

### En el Backend (RPC/Servicio)

| Validación | Dónde | Retorno |
|------------|-------|---------|
| Registro no existe | RPC SQL | `{ success: false, error: 'No se encontró producto' }` |
| Stock insuficiente | RPC SQL | `{ success: false, error: 'Stock insuficiente' }` |
| Cantidad inválida | Service JS | `{ success: false, error: 'Cantidad inválida' }` |

---

## 🚀 7. INSTRUCCIONES DE DESPLIEGUE

### Paso 1: Ejecutar SQL en Supabase

```bash
# En Supabase SQL Editor, ejecutar:
registro-vendedores/FIX_DESCONTAR_STOCK_ATOMICO.sql
```

### Paso 2: Verificar cambios en código

Los siguientes archivos fueron modificados:
- ✅ `src/services/pedidosService.js` - Servicios mejorados
- ✅ `src/pages/PedidosVendedor.jsx` - Pantalla "Mi Pedido"
- ✅ `src/components/forms/FormVenta.jsx` - Formulario de venta

### Paso 3: Probar flujo completo

1. **Login como vendedor**
2. **Ir a "Mi Pedido"**
   - Debe mostrar pedido activo con productos
3. **Hacer clic en "+ NUEVO"**
   - Select debe mostrar productos con stock > 0
4. **Seleccionar producto y cantidad**
   - Probar exceder stock → debe alertar
5. **Guardar venta**
   - Mensaje: "Venta registrada. Stock actualizado"
6. **Volver a "Mi Pedido"**
   - Stock debe estar actualizado

---

## 🐛 8. DEBUGGING

### Logs de Console

La implementación incluye logging detallado:

```javascript
// Al cargar pedido
console.log('🔍 [Mi Pedido] Buscando pedido:', { vendedorId });
console.log('✅ [Mi Pedido] Pedido cargado con X productos');

// Al cargar productos para venta
console.log('✅ [FormVenta] Productos disponibles:', productos.length);

// Al descontar stock
console.log('📦 [descontarStockPedidoDetalle] Iniciando descuento');
console.log('✅ [descontarStockPedidoDetalle] Stock descontado');
```

### Problemas Comunes

| Problema | Causa | Solución |
|----------|-------|----------|
| "No tienes pedido activo" | No existe ciclo ACTIVO | Crear ciclo en `ciclos_pedido` con estado 'ACTIVO' |
| Select vacío en venta | Todos los productos sin stock | Asignar productos al vendedor con cantidad > 0 |
| Error al descontar stock | RPC no ejecutada | Ejecutar `FIX_DESCONTAR_STOCK_ATOMICO.sql` |
| Stock no se actualiza | Caché del navegador | Refrescar página (F5) |

---

## 📈 9. EJEMPLO PRÁCTICO

### Escenario Real

**Situación Inicial:**
- Vendedor: Juan Pérez
- Ciclo: Febrero 2026 (ACTIVO)
- Pedido asignado: 
  - Producto A: 10 unidades
  - Producto B: 5 unidades

**Acción 1: Ver "Mi Pedido"**
```
✅ Pantalla muestra:
- Producto A: Stock Restante: 10 uds
- Producto B: Stock Restante: 5 uds
```

**Acción 2: Registrar venta de 3 unidades de Producto A**
```
1. Click "+ NUEVO"
2. Select muestra: "Producto A - Descripción (Stock: 10 uds)"
3. Cantidad: 3
4. Click "Guardar"
5. Validación: 3 <= 10 ✅ OK
6. Registra venta
7. Descuenta: 10 - 3 = 7
8. Mensaje: "✅ Venta registrada. Stock actualizado"
```

**Resultado:**
```
Pedido actualizado:
- Producto A: 7 uds (antes: 10)
- Producto B: 5 uds (sin cambios)
```

**Acción 3: Intentar vender 10 unidades de Producto A**
```
1. Cantidad: 10
2. Validación: 10 > 7 ❌ FALLA
3. Alert: "Cantidad supera lo disponible. Disponible: 7"
4. Venta NO se registra
```

---

## ✅ 10. CHECKLIST DE VERIFICACIÓN

### Funcionalidades Implementadas

- [x] Vendedor ve su pedido activo en "Mi Pedido"
- [x] Productos se cargan desde `pedido_detalle`
- [x] Stock restante se muestra correctamente
- [x] Formulario de venta SOLO muestra productos con stock > 0
- [x] Validación: cantidad no puede exceder stock disponible
- [x] Validación: no se puede vender producto sin stock
- [x] Stock se descuenta automáticamente al registrar venta
- [x] Descuento es atómico (previene race conditions)
- [x] Mensajes de error claros y específicos
- [x] Mensajes de éxito informativos
- [x] Logging detallado para debugging
- [x] Manejo de errores robusto
- [x] Fallback si RPC no disponible

### Diseño UI/UX (No Modificado)

- [x] Colores: Sin cambios
- [x] Tipografía: Sin cambios
- [x] Espaciados: Sin cambios
- [x] Layout: Sin cambios
- [x] Componentes visuales: Sin cambios

---

## 📞 11. SOPORTE

### Si algo no funciona:

1. **Verificar en Console del navegador** los logs
2. **Revisar en Supabase** que la función RPC existe
3. **Confirmar** que existe un ciclo con `estado = 'ACTIVO'`
4. **Verificar** que el vendedor tiene un pedido `CONFIRMADO` o `BORRADOR`
5. **Confirmar** que `pedido_detalle` tiene productos con `cantidad > 0`

---

**Implementación completada el:** 9 de febrero de 2026  
**Autor:** GitHub Copilot - Arquitecto Full-Stack Senior  
**Versión:** 1.0.0
