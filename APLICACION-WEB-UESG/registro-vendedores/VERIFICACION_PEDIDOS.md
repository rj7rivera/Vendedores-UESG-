# ✅ Guía de Verificación Rápida - Pedidos Vendedor

## 🎯 OBJETIVO
Verificar que el vendedor VEA su pedido asignado por el administrador.

---

## 📋 CHECKLIST DE VERIFICACIÓN

### ✅ Paso 1: Abrir Consola del Navegador
- Presionar **F12** (Chrome/Edge) o **Cmd+Option+I** (Mac)
- Ir a tab **Console**
- ⚠️ **DEJAR ABIERTA** durante todas las pruebas

---

### ✅ Paso 2: Login como Administrador

1. Ir a la aplicación
2. Login como **admin@demo.com** / **123456**
3. Ir a **Gestión de Pedidos**

---

### ✅ Paso 3: Crear/Verificar Vendedor

**Verificar que existe el vendedor RYAN JABEL**:

1. Ir a **Dashboard Admin** → **Vendedores**
2. Buscar: **RYAN JABEL**
3. **Copiar el ID del vendedor** (ej: `V-1234567890123`)

**Si NO existe**:
- Crear vendedor nuevo
- Anotar el ID generado

---

### ✅ Paso 4: Crear Pedido para el Vendedor

1. Ir a **Gestión de Pedidos**
2. Tab **Crear/Editar Pedido**
3. **Seleccionar vendedor**: RYAN JABEL
4. Click **Generar Pedido**
5. **Agregar productos** (al menos 2-3)

**Consola debe mostrar**:
```
✅ Pedido generado exitosamente
```

**Anotar el ID del pedido** (ej: `PED-1736896234567-ABC123`)

---

### ✅ Paso 5: Verificar Datos en LocalStorage

**En la consola del navegador, ejecutar**:

```javascript
// Ver vendedor completo
const vendedores = JSON.parse(localStorage.getItem('uesg_vendedores'));
const ryan = vendedores.find(v => v.nombres?.includes('RYAN') || v.nombre?.includes('RYAN'));
console.log('👤 Vendedor RYAN:', ryan);
console.log('📝 ID del vendedor:', ryan?.id);

// Ver pedido creado
const pedidos = JSON.parse(localStorage.getItem('uesg_pedidos'));
console.log('📦 Todos los pedidos:', pedidos);

const pedidoRyan = pedidos.find(p => p.nombreVendedor?.includes('RYAN'));
console.log('📦 Pedido de RYAN:', pedidoRyan);
console.log('🔑 idVendedor en pedido:', pedidoRyan?.idVendedor);

// Comparar IDs
console.log('✅ IDs coinciden:', ryan?.id === pedidoRyan?.idVendedor);
```

**Resultado esperado**:
```
✅ IDs coinciden: true
```

**Si es `false`**: ❌ **HAY UN PROBLEMA DE SINCRONIZACIÓN**

---

### ✅ Paso 6: Cerrar Sesión de Admin

1. Click **Cerrar Sesión** en el header
2. Volver a la pantalla de login

---

### ✅ Paso 7: Login como Vendedor RYAN JABEL

1. En pantalla de login, seleccionar **VENDEDOR**
2. Ingresar el **ID del vendedor** (el que copiaste en Paso 3)
3. PIN: dejar vacío o usar el configurado
4. Click **Iniciar Sesión**

**Consola debe mostrar**:
```javascript
{
  rol: "VENDEDOR",
  vendedorId: "V-1234567890123",
  nombre: "RYAN",
  apellidos: "JABEL"
}
```

⚠️ **VERIFICAR**: Debe aparecer `vendedorId`, no solo `id`

---

### ✅ Paso 8: Ir a "Mi Pedido"

1. En el dashboard de vendedor
2. Click en **Mi Pedido**

**Consola debe mostrar (en orden)**:
```
🔍 [Mi Pedido] Cargando pedido para vendedor: {
  vendedorId: "V-1234567890123",
  userName: "RYAN JABEL",
  userObject: {...}
}

🔍 [obtenerPedidoActivo] Buscando pedido: {
  idVendedor: "V-1234567890123",
  cicloActual: "2026-01",
  totalPedidos: 1,
  pedidosDelCiclo: 1
}

📦 Pedido 1: {
  idPedido: "PED-1736896234567-ABC123",
  idVendedor: "V-1234567890123",
  nombreVendedor: "RYAN JABEL",
  ciclo: "2026-01",
  estado: "ABIERTO",
  productos: 3
}

✅ [obtenerPedidoActivo] Pedido encontrado: {...}
📦 [Mi Pedido] Pedido encontrado: {...}
```

---

### ✅ Paso 9: Verificar Pantalla

**DEBE MOSTRAR**:

```
╔════════════════════════════════════════════╗
║ ✅ Pedido asignado por Administración      ║
║                                            ║
║ Vendedor: RYAN JABEL                       ║
║ ID Pedido: PED-1736896234567-ABC123        ║
║ Estado: 🟢 Activo                         ║
╚════════════════════════════════════════════╝

📅 Fecha de creación: 14 de enero de 2026
📦 Productos distintos: 3
📊 Total de unidades: 15
✅ Estado: ABIERTO

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

ℹ️ Stock de venta
Este es tu inventario asignado. Solo puedes vender 
las prendas que aparecen en esta lista.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📋 Productos en mi pedido

ID          | Producto        | Descripción | Stock | Tipo
------------|----------------|-------------|-------|---------------
PROD-001    | Camiseta       | Talla M     | 5 uds | Pedido Inicial
PROD-002    | Pantalón       | Talla L     | 8 uds | Pedido Inicial
PROD-003    | Gorra          | Negra       | 2 uds | Reposición
```

**NO DEBE MOSTRAR**:
```
❌ "No tienes un pedido activo"
```

---

## 🐛 SOLUCIÓN DE PROBLEMAS

### Problema 1: Aún dice "No tienes un pedido activo"

**Ejecutar en consola**:
```javascript
const auth = JSON.parse(localStorage.getItem('uesg_auth'));
console.log('Auth del vendedor:', auth);

const pedidos = JSON.parse(localStorage.getItem('uesg_pedidos'));
console.log('Pedidos en sistema:', pedidos);

// Buscar manualmente
const pedidoDelVendedor = pedidos.find(p => 
  p.idVendedor === auth.vendedorId && 
  p.estado === 'ABIERTO'
);
console.log('Pedido encontrado manualmente:', pedidoDelVendedor);
```

**Posibles causas**:

#### A) `vendedorId` es `undefined`
```javascript
auth.vendedorId // undefined
```
**Solución**: El login no guardó el `vendedorId`. Revisar LoginPage.

#### B) Los IDs no coinciden
```javascript
auth.vendedorId: "V-123"
pedido.idVendedor: "V-456"
```
**Solución**: Se creó el pedido para otro vendedor. Volver a Paso 4.

#### C) No hay pedidos
```javascript
pedidos: []
```
**Solución**: El pedido no se guardó. Verificar que Admin hizo click en "Generar Pedido".

#### D) Pedido cerrado
```javascript
pedido.estado: "CERRADO"
```
**Solución**: El pedido se cerró automáticamente (fecha > día 20). Verificar fecha del sistema.

---

### Problema 2: Los IDs no coinciden

**Diagnóstico**:
```javascript
// ID al crear vendedor
V-1736896234567-ABC123

// ID al crear pedido
1736896234567-ABC123  // ❌ Falta prefijo V-
```

**Solución temporal**:
Ejecutar en consola:
```javascript
// Corregir IDs de pedidos
const pedidos = JSON.parse(localStorage.getItem('uesg_pedidos'));
pedidos.forEach(p => {
  if (!p.idVendedor.startsWith('V-') && p.idVendedor.length > 10) {
    p.idVendedor = 'V-' + p.idVendedor;
  }
});
localStorage.setItem('uesg_pedidos', JSON.stringify(pedidos));
console.log('✅ IDs corregidos. Refrescar la página.');
```

---

### Problema 3: Múltiples vendedores con el mismo nombre

**Si hay varios "RYAN"**:
```javascript
const vendedores = JSON.parse(localStorage.getItem('uesg_vendedores'));
const ryans = vendedores.filter(v => 
  v.nombres?.includes('RYAN') || v.nombre?.includes('RYAN')
);
console.log('Vendedores llamados RYAN:', ryans);
```

**Solución**: Usar el ID exacto del vendedor correcto.

---

## 🎯 CRITERIOS DE ÉXITO

### ✅ TODO CORRECTO SI:

1. ✅ Consola muestra: `✅ [obtenerPedidoActivo] Pedido encontrado`
2. ✅ Pantalla muestra: Banner morado con info del pedido
3. ✅ Tabla de productos visible con stock
4. ✅ NO aparece mensaje "No tienes un pedido activo"
5. ✅ Los logs muestran que `vendedorId` coincide con `idVendedor`

### ❌ HAY PROBLEMA SI:

1. ❌ Consola muestra: `❌ No se encontró pedido activo`
2. ❌ Pantalla muestra: "No tienes un pedido activo"
3. ❌ `vendedorId` es `undefined`
4. ❌ IDs no coinciden entre user y pedido
5. ❌ No hay pedidos en localStorage

---

## 📸 EVIDENCIA DE ÉXITO

**Capturar**:
1. ✅ Screenshot de consola con logs
2. ✅ Screenshot de "Mi Pedido" con banner morado
3. ✅ Screenshot de tabla de productos

**Compartir si funciona**: ¡Éxito! 🎉

**Compartir si NO funciona**: Screenshots + output de comandos de debug

---

## 🔄 RESET COMPLETO (último recurso)

**Si nada funciona**:
```javascript
// ADVERTENCIA: Borra TODOS los datos
localStorage.clear();
location.reload();
```

Luego:
1. Volver a Paso 2
2. Crear vendedor nuevo
3. Crear pedido nuevo
4. Login como vendedor
5. Verificar "Mi Pedido"
