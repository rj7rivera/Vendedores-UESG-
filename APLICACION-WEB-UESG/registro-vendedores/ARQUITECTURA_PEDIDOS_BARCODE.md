# 🏗️ ARQUITECTURA DEL SISTEMA DE PEDIDOS CON CÓDIGO DE BARRAS

## Sistema UESG - Documentación Técnica Completa

---

## 📋 ÍNDICE

1. [Visión General](#visión-general)
2. [Contexto del Negocio](#contexto-del-negocio)
3. [Arquitectura de Datos](#arquitectura-de-datos)
4. [Flujo de Trabajo](#flujo-de-trabajo)
5. [Integración de Hardware](#integración-de-hardware)
6. [Servicios y APIs](#servicios-y-apis)
7. [Componentes UI](#componentes-ui)
8. [Validaciones y Reglas de Negocio](#validaciones-y-reglas-de-negocio)
9. [Guía de Implementación](#guía-de-implementación)
10. [Casos de Uso](#casos-de-uso)

---

## 🎯 VISIÓN GENERAL

El sistema de pedidos UESG permite a los vendedores crear pedidos escaneando etiquetas físicas con código de barras/QR de productos reales, siguiendo un flujo de trabajo basado en ventanas temporales (día 5-20 de cada mes).

### Características Principales

- ✅ **Escaneo Real**: Integración con lectores de código de barras USB
- ✅ **Ventana Temporal**: Control automático de fechas (5-20 del mes)
- ✅ **Feedback Inmediato**: Sonidos y animaciones al escanear
- ✅ **Búsqueda Manual**: Respaldo cuando no hay lector disponible
- ✅ **Validaciones Estrictas**: Control de stock, fechas y cantidades
- ✅ **UX Dark Mode**: Diseño consistente con el sistema UESG

---

## 🏪 CONTEXTO DEL NEGOCIO

### Operación Real

```
┌─────────────────────────────────────────────────┐
│  LOCAL UESG                                      │
│                                                  │
│  📦 Productos con etiquetas físicas:            │
│     ┌──────────────┐                            │
│     │ ▀▀▀▀▀▀▀▀▀▀  │  Código de Barras          │
│     │ Producto X   │  + QR                      │
│     │ ID: PROD-123 │  + ID                      │
│     │ $150         │  + Nombre + Precio         │
│     └──────────────┘                            │
│                                                  │
│  🧑‍💼 Vendedor llega al local                     │
│     ↓                                            │
│  📱 Abre app UESG → Mi Pedido                   │
│     ↓                                            │
│  📷 Escanea productos que va a llevar           │
│     ↓                                            │
│  🚪 Sale a vender puerta a puerta               │
└─────────────────────────────────────────────────┘
```

### Flujo Temporal

```
┌──────────────────────────────────────────────┐
│  MES: ENERO 2026                              │
├──────────────────────────────────────────────┤
│  Día 1-4:   ❌ Pedidos CERRADOS               │
│  Día 5-20:  ✅ Pedidos ABIERTOS               │
│             - Crear pedido                    │
│             - Escanear productos              │
│             - Modificar cantidades            │
│  Día 21-31: ❌ Pedidos CERRADOS               │
│             - Solo lectura                    │
└──────────────────────────────────────────────┘
```

---

## 🗄️ ARQUITECTURA DE DATOS

### Modelo de Producto

```javascript
{
  id: string,                    // "PROD-1234567890-ABC"
  codigoBarras: string,          // "7501234567890" (EAN-13, UPC, etc)
  codigoQR: string,              // "QR-PROD-123" (opcional)
  nombre: string,                // "Producto X"
  descripcion: string,           // "Descripción detallada"
  stockTotal: number,            // 1000
  stockAsignado: number,         // 300
  stockDisponible: number,       // 700 (calculado)
  fechaCreacion: ISO8601,
  estado: 'ACTIVO' | 'INACTIVO' | 'AGOTADO',
  asignaciones: [
    {
      vendedorId: string,
      vendedorNombre: string,
      cantidad: number,
      vendido: number,
      restante: number,
      fechaAsignacion: ISO8601
    }
  ]
}
```

### Modelo de Pedido

```javascript
{
  idPedido: string,              // "PED-1234567890-XYZ"
  idVendedor: string,            // ID del vendedor
  nombreVendedor: string,
  fechaCreacion: ISO8601,
  fechaCierre: ISO8601,          // null si está abierto
  ultimaModificacion: ISO8601,
  ciclo: string,                 // "2026-01" (año-mes)
  estado: 'ABIERTO' | 'CERRADO',
  productos: [
    {
      idProducto: string,
      nombreProducto: string,
      descripcion: string,
      cantidad: number,          // Unidades escaneadas
      fechaAgregado: ISO8601
    }
  ],
  totalProductosDistintos: number,  // Count de productos únicos
  totalItems: number                // Suma de todas las cantidades
}
```

### Modelo de Etiqueta Física

```
┌─────────────────────────┐
│ ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀  │  ← Código de Barras
│                         │
│ █▀▀▀▀█ ▀█▀ █▀▀▀▀█     │  ← Código QR
│ █ ███ █ █▄ █ ███ █     │
│ █▀▀▀▀█ ▄▀▄ █▀▀▀▀█     │
│                         │
│ ID: PROD-1705077234-X1K │  ← ID Único
│ Producto Alpha          │  ← Nombre
│ Pack x12 unidades       │  ← Descripción
│ $450.00                 │  ← Precio
└─────────────────────────┘
```

---

## 🔄 FLUJO DE TRABAJO

### 1. Vendedor Inicia Sesión

```javascript
// AuthContext verifica credenciales
user = {
  id: "VEND-001",
  nombre: "Juan Pérez",
  rol: "VENDEDOR",
};
```

### 2. Accede a "Mi Pedido"

```javascript
// PedidosVendedor.jsx
useEffect(() => {
  // Verificar ventana temporal
  const ventana = pedidosService.verificarVentanaPedidos();

  // Cargar pedido activo del vendedor
  const pedido = pedidosService.obtenerPedidoActivo(user.id);

  // Cerrar pedidos automáticamente si pasó día 20
  pedidosService.cerrarPedidosAutomatico();
}, []);
```

### 3. Validación de Ventana Temporal

```javascript
// pedidosService.js
export const verificarVentanaPedidos = () => {
  const diaActual = new Date().getDate();
  const enVentana = diaActual >= 5 && diaActual <= 20;

  return {
    enVentana,
    mensaje: enVentana
      ? `Ventana activa hasta el día 20`
      : `Ventana cerrada. Solo disponible del 5 al 20`,
    diaActual,
  };
};
```

### 4. Crear Pedido (si no existe)

```javascript
// Solo si no hay pedido activo y estamos en ventana
if (!pedidoActivo && ventana.enVentana) {
  const result = pedidosService.crearPedido(user.id, user.nombre);

  // Pedido creado con productos: []
}
```

### 5. Escanear Productos

```mermaid
graph TD
    A[Vendedor activa escaneo] --> B[Lector lee código]
    B --> C{Código válido?}
    C -->|Sí| D[Buscar en BD]
    D --> E{Producto existe?}
    E -->|Sí| F[Mostrar producto]
    F --> G[Confirmar cantidad]
    G --> H[Agregar al pedido]
    H --> I[🎵 Sonido éxito]
    E -->|No| J[Error: Producto no registrado]
    J --> K[🎵 Sonido error]
    C -->|No| L[Input manual]
```

### 6. Proceso de Escaneo Detallado

```javascript
// EscanearProducto.jsx

// PASO 1: Lector envía caracteres como teclado
handleInputChange(valor) {
  setCodigoEscaneado(valor);
  setEscaneando(true);

  // Detectar fin de escaneo (300ms sin input)
  clearTimeout(timeoutEscaneoRef.current);
  timeoutEscaneoRef.current = setTimeout(() => {
    setEscaneando(false);

    // Si código >= 6 caracteres, buscar automáticamente
    if (valor.trim().length >= 6) {
      buscarProductoPorCodigo(valor.trim());
    }
  }, 300);
}

// PASO 2: Buscar producto
buscarProductoPorCodigo(codigo) {
  // Busca por: ID, codigoBarras o codigoQR
  const producto = productosService.buscarProductoPorCodigo(codigo);

  if (producto) {
    setProductoSeleccionado(producto);
    playSuccessSound();  // 🎵 Beep de éxito
    // ✅ Animación verde
  } else {
    setError(`⚠️ Producto no registrado`);
    playErrorSound();  // 🎵 Beep de error
  }
}

// PASO 3: Confirmar cantidad
confirmarProducto() {
  onProductoSeleccionado({
    ...productoSeleccionado,
    cantidad
  });

  // Reset y volver a escanear
  setProductoSeleccionado(null);
  setCantidad(1);
  inputEscaneoRef.current.focus();
}
```

---

## 🔌 INTEGRACIÓN DE HARDWARE

### Tipos de Lectores Compatibles

#### 1. Lectores USB (HID - Keyboard Emulation)

**Más común y recomendado**

```
Lector USB → Emula teclado → Input recibe texto → Enter automático
```

**Configuración:**

- Modo: HID (Human Interface Device)
- Sufijo: Enter/Return (configurar en lector)
- Prefijo: Ninguno (opcional)

**Marcas compatibles:**

- Symbol/Zebra
- Honeywell
- Datalogic
- Cualquier lector USB genérico

#### 2. Lectores Bluetooth

```
Lector BT → Parear con PC → Emula teclado → Input recibe texto
```

#### 3. Lectores de Cámara Web

```
Navegador → getUserMedia() → Librería ZXing/QuaggaJS → Decodificar
```

### Flujo de Entrada del Lector

```
┌──────────────────────────────────────────────┐
│  LECTOR DE CÓDIGO                             │
│  (USB/Bluetooth)                              │
└─────────────┬────────────────────────────────┘
              │
              ▼
┌──────────────────────────────────────────────┐
│  Sistema Operativo                            │
│  Recibe como teclado virtual                  │
└─────────────┬────────────────────────────────┘
              │
              ▼
┌──────────────────────────────────────────────┐
│  Navegador (Chrome/Edge)                      │
│  Input recibe caracteres uno por uno         │
└─────────────┬────────────────────────────────┘
              │
              ▼
┌──────────────────────────────────────────────┐
│  <input> en EscanearProducto.jsx              │
│  value = "7501234567890"                      │
│  onKeyDown detecta Enter                      │
└─────────────┬────────────────────────────────┘
              │
              ▼
┌──────────────────────────────────────────────┐
│  buscarProductoPorCodigo("7501234567890")    │
└──────────────────────────────────────────────┘
```

### Códigos Soportados

- **EAN-13**: Estándar europeo (13 dígitos)
- **UPC-A**: Estándar USA (12 dígitos)
- **Code 128**: Alfanumérico
- **Code 39**: Alfanumérico
- **QR Code**: Hasta 4,296 caracteres

---

## 🛠️ SERVICIOS Y APIs

### productosService.js

#### buscarProductoPorCodigo(codigo)

```javascript
/**
 * Busca un producto por código de barras, QR o ID
 * @param {string} codigo - Código escaneado
 * @returns {Object|null} Producto encontrado
 */
export const buscarProductoPorCodigo = (codigo) => {
  const productos = obtenerProductos();

  return (
    productos.find(
      (p) =>
        p.id === codigo || p.codigoBarras === codigo || p.codigoQR === codigo
    ) || null
  );
};
```

#### buscarProductosPorNombre(termino)

```javascript
/**
 * Búsqueda manual por nombre o descripción
 * @param {string} termino
 * @returns {Array} Lista filtrada (máx 15)
 */
export const buscarProductosPorNombre = (termino) => {
  const productos = obtenerProductos();
  const terminoLower = termino.toLowerCase().trim();

  return productos
    .filter(
      (p) =>
        p.nombre.toLowerCase().includes(terminoLower) ||
        (p.descripcion && p.descripcion.toLowerCase().includes(terminoLower))
    )
    .slice(0, 15);
};
```

### pedidosService.js

#### verificarVentanaPedidos()

```javascript
export const verificarVentanaPedidos = () => {
  const hoy = new Date();
  const diaActual = hoy.getDate();

  const enVentana = diaActual >= VENTANA_INICIO && diaActual <= VENTANA_FIN;

  return {
    enVentana,
    mensaje: enVentana
      ? `Ventana activa hasta el día ${VENTANA_FIN}`
      : `Ventana cerrada`,
    diaActual,
  };
};
```

#### crearPedido(idVendedor, nombreVendedor)

```javascript
export const crearPedido = (idVendedor, nombreVendedor) => {
  // Validar ventana
  const ventana = verificarVentanaPedidos();
  if (!ventana.enVentana) {
    return { success: false, error: ventana.mensaje };
  }

  // Verificar pedido existente
  const pedidoExistente = obtenerPedidoActivo(idVendedor);
  if (pedidoExistente) {
    return { success: false, error: "Ya tienes un pedido activo" };
  }

  // Crear pedido
  const nuevoPedido = {
    idPedido: generarIdPedido(),
    idVendedor,
    nombreVendedor,
    fechaCreacion: new Date().toISOString(),
    ciclo: obtenerCicloActual(), // "2026-01"
    estado: "ABIERTO",
    productos: [],
    totalItems: 0,
    totalProductosDistintos: 0,
  };

  guardarPedido(nuevoPedido);

  return { success: true, pedido: nuevoPedido };
};
```

#### agregarProductoPedido(idPedido, producto)

```javascript
export const agregarProductoPedido = (idPedido, producto) => {
  // Validaciones
  const ventana = verificarVentanaPedidos();
  if (!ventana.enVentana) {
    return { success: false, error: "Ventana cerrada" };
  }

  if (!producto.idProducto || !producto.nombreProducto) {
    return { success: false, error: "Producto inválido" };
  }

  if (!producto.cantidad || producto.cantidad <= 0) {
    return { success: false, error: "Cantidad debe ser mayor a 0" };
  }

  const pedido = obtenerPedidoPorId(idPedido);

  if (!pedido || pedido.estado !== "ABIERTO") {
    return { success: false, error: "Pedido no disponible" };
  }

  // Buscar si ya existe
  const index = pedido.productos.findIndex(
    (p) => p.idProducto === producto.idProducto
  );

  if (index !== -1) {
    // Sumar cantidad
    pedido.productos[index].cantidad += producto.cantidad;
  } else {
    // Agregar nuevo
    pedido.productos.push({
      idProducto: producto.idProducto,
      nombreProducto: producto.nombreProducto,
      descripcion: producto.descripcion || "",
      cantidad: producto.cantidad,
      fechaAgregado: new Date().toISOString(),
    });
  }

  // Recalcular totales
  pedido.totalProductosDistintos = pedido.productos.length;
  pedido.totalItems = pedido.productos.reduce((sum, p) => sum + p.cantidad, 0);
  pedido.ultimaModificacion = new Date().toISOString();

  actualizarPedido(pedido);

  return { success: true, pedido };
};
```

#### cerrarPedidosAutomatico()

```javascript
export const cerrarPedidosAutomatico = () => {
  const ventana = verificarVentanaPedidos();

  // Solo cerrar después del día 20
  if (ventana.diaActual > VENTANA_FIN) {
    const pedidos = obtenerTodosPedidos();
    const cicloActual = obtenerCicloActual();

    pedidos.forEach((pedido) => {
      if (pedido.ciclo === cicloActual && pedido.estado === "ABIERTO") {
        pedido.estado = "CERRADO";
        pedido.fechaCierre = new Date().toISOString();
      }
    });

    guardarTodosPedidos(pedidos);
  }
};
```

---

## 🎨 COMPONENTES UI

### EscanearProducto.jsx

**Props:**

- `onProductoSeleccionado(producto)`: Callback al confirmar
- `onCancelar()`: Callback al cancelar

**Estados:**

```javascript
{
  modoActivo: 'escanear' | 'manual',
  codigoEscaneado: string,
  busqueda: string,
  resultadosBusqueda: Array,
  productoSeleccionado: Object | null,
  cantidad: number,
  error: string,
  escaneando: boolean,
  productoEncontrado: boolean
}
```

**Características:**

- ✅ Detección automática de escaneo (300ms timeout)
- ✅ Animaciones durante escaneo
- ✅ Sonidos de éxito/error
- ✅ Búsqueda manual como fallback
- ✅ Control de cantidad antes de confirmar

### PedidosVendedor.jsx

**Características:**

- Banner de estado de ventana (activa/cerrada)
- Botón "Crear Pedido" (solo si no existe)
- Lista de productos escaneados
- Totales en tiempo real
- Botón "Escanear/Agregar Producto" (modal)

### PedidosAdmin.jsx

**Características:**

- Vista de todos los pedidos
- Filtro por vendedor
- Estado abierto/cerrado
- Botón "Cerrar Pedido" manual
- Exportar a Excel

---

## ✅ VALIDACIONES Y REGLAS DE NEGOCIO

### Validaciones de Fecha

```javascript
// ❌ No permitir crear pedido fuera de ventana
if (diaActual < 5 || diaActual > 20) {
  return { error: "Ventana cerrada" };
}

// ❌ No permitir modificar pedido cerrado
if (pedido.estado === "CERRADO") {
  return { error: "Pedido cerrado" };
}

// ✅ Cerrar automáticamente después del día 20
if (diaActual > 20 && pedido.estado === "ABIERTO") {
  pedido.estado = "CERRADO";
}
```

### Validaciones de Producto

```javascript
// ❌ Producto no existe
if (!producto) {
  return { error: "Producto no registrado en el sistema" };
}

// ❌ Producto inactivo
if (producto.estado !== "ACTIVO") {
  return { error: "Producto no disponible" };
}

// ❌ Cantidad inválida
if (cantidad <= 0) {
  return { error: "Cantidad debe ser mayor a 0" };
}
```

### Validaciones de Pedido

```javascript
// ❌ Pedido duplicado en mismo ciclo
if (obtenerPedidoActivo(vendedorId)) {
  return { error: "Ya tienes un pedido activo este mes" };
}

// ✅ Actualizar totales siempre
pedido.totalProductosDistintos = pedido.productos.length;
pedido.totalItems = pedido.productos.reduce((sum, p) => sum + p.cantidad, 0);
```

---

## 🚀 GUÍA DE IMPLEMENTACIÓN

### Paso 1: Configurar Productos con Códigos

```javascript
// Al crear producto, agregar campos de código
const nuevoProducto = {
  id: `PROD-${Date.now()}`,
  codigoBarras: "7501234567890", // Código de la etiqueta física
  codigoQR: "QR-PROD-123", // Código QR alternativo
  nombre: "Producto Alpha",
  descripcion: "Pack x12 unidades",
  stockTotal: 1000,
  // ... resto de campos
};
```

### Paso 2: Imprimir Etiquetas Físicas

**Herramientas recomendadas:**

- **Bartender** (Software profesional)
- **ZebraDesigner** (Para impresoras Zebra)
- **LibreOffice Draw** + fuente de código de barras
- **Online**: [barcode-generator.org](https://www.barcode-generator.org/)

**Template de etiqueta:**

```
Tamaño: 5cm x 7cm
┌─────────────────────┐
│ [BARCODE EAN-13]    │
│ [QR CODE]           │
│ ID: PROD-XXX        │
│ Nombre Producto     │
│ Descripción         │
│ $XXX.XX             │
└─────────────────────┘
```

### Paso 3: Configurar Lector

**Para lectores USB:**

1. Conectar lector a puerto USB
2. Windows instala driver automáticamente
3. Probar en Notepad: escanear producto
   - Debe escribir el código y presionar Enter

**Configuración del lector:**

- Sufijo: CR (Enter)
- Prefijo: Ninguno
- Modo: HID Keyboard

### Paso 4: Probar Flujo Completo

```javascript
// 1. Login como vendedor
// 2. Ir a "Mi Pedido"
// 3. Verificar fecha (5-20)
// 4. Crear pedido
// 5. Click "Agregar Producto"
// 6. Click en input de escaneo
// 7. Escanear código de barras
// 8. Ver producto encontrado ✅
// 9. Ajustar cantidad
// 10. "Agregar al Pedido"
// 11. Repetir para más productos
```

---

## 📱 CASOS DE USO

### Caso 1: Vendedor Crea Pedido por Primera Vez

```
Actor: Vendedor Juan
Fecha: 10 de Enero (dentro de ventana)

1. Juan inicia sesión
2. Navega a "Mi Pedido"
3. Sistema verifica: día 10 → ✅ ventana activa
4. Sistema verifica: no hay pedido → Mostrar botón "Crear Pedido"
5. Juan click "Crear Pedido"
6. Sistema crea pedido vacío con estado ABIERTO
7. Juan click "Agregar Producto"
8. Modal de escaneo se abre
9. Juan escanea etiqueta de "Producto Alpha"
10. Sistema encuentra producto → 🎵 Beep éxito
11. Muestra: Producto Alpha, ID: PROD-123
12. Juan ajusta cantidad a 5
13. Click "Agregar al Pedido"
14. Sistema agrega: { idProducto: "PROD-123", cantidad: 5 }
15. Pedido muestra: 1 producto, 5 unidades totales
16. Juan escanea más productos...
```

### Caso 2: Vendedor Intenta Modificar Fuera de Ventana

```
Actor: Vendedor María
Fecha: 22 de Enero (fuera de ventana)

1. María inicia sesión
2. Navega a "Mi Pedido"
3. Sistema verifica: día 22 → ❌ ventana cerrada
4. Sistema ejecuta cerrarPedidosAutomatico()
5. Pedido de María cambia a CERRADO
6. UI muestra: "Pedido cerrado el 20 de Enero"
7. Botones deshabilitados
8. Solo modo lectura
```

### Caso 3: Producto No Registrado

```
Actor: Vendedor Carlos
Fecha: 15 de Enero

1. Carlos escanea código "9999999999999"
2. Sistema busca en base de datos
3. No encuentra coincidencia
4. Muestra error: "⚠️ Producto no registrado: 9999999999999"
5. 🎵 Beep de error
6. Input se limpia
7. Carlos puede intentar de nuevo o usar búsqueda manual
```

### Caso 4: Búsqueda Manual (Sin Lector)

```
Actor: Vendedor Ana
Situación: Lector no disponible

1. Ana abre modal de agregar producto
2. Click en tab "Búsqueda Manual"
3. Escribe "Alpha" en el input
4. Sistema busca en tiempo real
5. Muestra lista de resultados:
   - Producto Alpha
   - Producto Alpha Plus
6. Ana selecciona "Producto Alpha"
7. Confirma cantidad
8. Producto se agrega al pedido
```

### Caso 5: Admin Cierra Pedido Manualmente

```
Actor: Administrador
Situación: Necesita cerrar un pedido antes de tiempo

1. Admin navega a "Pedidos"
2. Ve lista de pedidos abiertos
3. Encuentra pedido de vendedor problemático
4. Click botón "Cerrar Pedido"
5. Confirma acción
6. Sistema cambia estado a CERRADO
7. Vendedor ya no puede modificar ese pedido
```

---

## 🔧 TROUBLESHOOTING

### Problema: Lector no escribe nada

**Solución:**

1. Verificar que esté conectado USB
2. Probar en Notepad (debe escribir)
3. Verificar driver en Administrador de Dispositivos
4. Probar con otro puerto USB

### Problema: Lector escribe pero no busca automáticamente

**Solución:**

1. Verificar que el lector envíe Enter al final
2. Configurar sufijo en el lector (manual del fabricante)
3. Alternativamente, usar modo manual (presionar Enter)

### Problema: Producto encontrado pero con datos incorrectos

**Solución:**

1. Verificar que el código en la etiqueta coincida con la BD
2. Re-imprimir etiqueta con datos correctos
3. Actualizar producto en "Gestión de Productos"

---

## 📊 MÉTRICAS Y MONITOREO

### KPIs del Sistema

```javascript
// Métricas a monitorear
{
  totalPedidos: number,
  pedidosAbiertos: number,
  pedidosCerrados: number,
  promedioProductosPorPedido: number,
  promedioUnidadesPorPedido: number,
  vendedoresActivos: number,
  productosEscaneados: number,
  erroresEscaneo: number,
  tasaExito: percentage
}
```

---

## 🎓 MEJORES PRÁCTICAS

### Para Administradores

1. ✅ Imprimir etiquetas con buena calidad
2. ✅ Verificar códigos antes de distribuir
3. ✅ Capacitar vendedores en uso del lector
4. ✅ Mantener stock actualizado
5. ✅ Monitorear pedidos diariamente

### Para Vendedores

1. ✅ Verificar fecha antes de crear pedido
2. ✅ Escanear con buena iluminación
3. ✅ Confirmar cantidades antes de agregar
4. ✅ Revisar totales antes de salir
5. ✅ Usar búsqueda manual si hay problemas

### Para Desarrolladores

1. ✅ Validar siempre en backend (no confiar en frontend)
2. ✅ Logging de todas las operaciones
3. ✅ Manejo robusto de errores
4. ✅ Tests de integración con datos reales
5. ✅ Backup automático de localStorage

---

## 📚 RECURSOS ADICIONALES

### Librerías Recomendadas

- **QuaggaJS**: Lector de códigos desde cámara
- **ZXing**: Decoder universal
- **JsBarcode**: Generar códigos desde web

### Documentación Externa

- [GS1 Standards](https://www.gs1.org/) - Estándares de códigos de barras
- [Zebra SDK](https://www.zebra.com/us/en/support-downloads/software/developer-tools.html)
- [Web Barcode Scanner API](https://developer.mozilla.org/en-US/docs/Web/API/Barcode_Detection_API)

---

## ✅ CHECKLIST DE IMPLEMENTACIÓN

- [x] Modelo de datos actualizado con campos de código
- [x] Servicio de productos con búsqueda por código
- [x] Servicio de pedidos con validaciones temporales
- [x] Componente de escaneo con feedback visual/sonoro
- [x] Página de pedidos con UX mejorada
- [ ] Imprimir etiquetas físicas de productos
- [ ] Configurar lector de código de barras
- [ ] Capacitar usuarios finales
- [ ] Pruebas de integración con hardware real
- [ ] Documentar procedimientos operativos

---

## 📝 NOTAS FINALES

Este sistema está diseñado para trabajar con **lectores físicos reales** en un entorno de **local comercial**. La clave del éxito está en:

1. **Etiquetas de calidad** - Impresión clara y legible
2. **Hardware confiable** - Lectores USB homologados
3. **Capacitación** - Vendedores deben entender el flujo
4. **Validaciones estrictas** - Control de fechas y stock
5. **UX clara** - Feedback inmediato en cada acción

El sistema mantiene el estilo **dark mode profesional** de UESG y está optimizado para uso intensivo durante la ventana de pedidos (5-20 de cada mes).

---

**Documento creado por:** Arquitecto de Software Senior  
**Fecha:** 13 de Enero de 2026  
**Versión:** 1.0  
**Sistema:** UESG - Aplicación de Vendedores
