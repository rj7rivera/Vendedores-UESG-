# Sistema de Pedidos UESG - Documentación Completa

## 📦 Resumen Ejecutivo

El sistema de **Pedidos UESG** permite gestionar pedidos de vendedores con ventana temporal del **día 5 al 20** de cada mes. Los vendedores pueden crear pedidos, agregar productos mediante escaneo o búsqueda manual, y el administrador puede visualizar y exportar todos los pedidos.

---

## 🧠 Modelo de Datos

### Pedido
```javascript
{
  idPedido: "PED-1234567890-ABC123",      // ID único generado
  idVendedor: "VEN-001",                   // ID del vendedor
  nombreVendedor: "Juan Pérez",           // Nombre del vendedor
  fechaCreacion: "2026-01-13T10:30:00Z",  // Timestamp ISO
  ciclo: "2026-01",                        // Formato YYYY-MM
  estado: "ABIERTO",                       // ABIERTO | CERRADO
  productos: [                             // Array de productos
    {
      idProducto: "PROD-001",
      nombreProducto: "Mandil UESG",
      descripcion: "Mandil institucional talla M",
      cantidad: 5,
      fechaAgregado: "2026-01-13T10:35:00Z"
    }
  ],
  totalProductosDistintos: 3,              // Cantidad de productos únicos
  totalItems: 15,                          // Suma de todas las cantidades
  ultimaModificacion: "2026-01-15T14:20:00Z",
  fechaCierre: "2026-01-21T00:00:00Z"     // Solo si estado = CERRADO
}
```

### Producto (en localStorage: uesg_productos)
```javascript
{
  id: "PROD-001",
  nombre: "Mandil UESG",
  descripcion: "Mandil institucional",
  codigo: "MAND-001",               // Código de barras
  codigoBarras: "7890123456789",    // Búsqueda por escáner
  codigoQR: "QR-MAND-001"          // Búsqueda por QR
}
```

---

## 🗓️ Reglas de Negocio (CRÍTICAS)

### Ventana Temporal
- **Activa**: Del día **5 al 20** (inclusive) de cada mes
- **Cerrada**: Cualquier día fuera del rango
- **Validación automática**: El sistema verifica la fecha actual en cada operación

### Estados del Pedido
| Estado | Descripción | Acciones Permitidas |
|--------|-------------|---------------------|
| **ABIERTO** | Pedido en construcción | Agregar productos, eliminar productos |
| **CERRADO** | Pedido finalizado | Solo lectura |

### Reglas de Pedidos
1. **Un vendedor = Un pedido por ciclo**: No puede crear múltiples pedidos en el mismo mes
2. **Agregar productos**: Solo dentro de la ventana (día 5-20)
3. **Productos duplicados**: Si se agrega el mismo producto, suma la cantidad
4. **Cierre automático**: El día 21 todos los pedidos abiertos se cierran automáticamente
5. **Cierre manual**: Solo administrador puede cerrar pedidos antes del día 20

---

## 🔄 Flujos Funcionales

### Flujo 1: Vendedor crea pedido
```
1. Vendedor accede a "Mi Pedido"
2. Sistema verifica:
   ✅ Ventana activa (día 5-20)
   ✅ No tiene pedido activo en ciclo actual
3. Clic en "Crear Mi Pedido"
4. Sistema crea pedido con estado ABIERTO
5. Vendedor puede agregar productos
```

### Flujo 2: Agregar producto por escaneo
```
1. Clic en "Agregar Productos"
2. Tab "Escanear Código"
3. Escáner lee código de barras → Input recibe código
4. Presiona Enter
5. Sistema busca producto por:
   - idProducto
   - codigo
   - codigoBarras
   - codigoQR
6. Si existe:
   ✅ Muestra producto con campo cantidad
   ✅ Ajustar cantidad (+/-)
   ✅ Confirmar "Agregar al Pedido"
7. Si no existe:
   ❌ "Producto no encontrado"
```

### Flujo 3: Agregar producto por búsqueda manual
```
1. Clic en "Agregar Productos"
2. Tab "Búsqueda Manual"
3. Escribe nombre del producto (mínimo 2 caracteres)
4. Sistema filtra productos en tiempo real
5. Selecciona producto de la lista
6. Ajusta cantidad
7. Confirmar "Agregar al Pedido"
```

### Flujo 4: Ver pedidos (Administrador)
```
1. Admin accede a "Gestión de Pedidos"
2. Ve lista de todos los pedidos (todos los ciclos)
3. Puede:
   ✅ Buscar por vendedor o ID pedido
   ✅ Ver detalle completo del pedido
   ✅ Cerrar pedidos manualmente
   ✅ Exportar a Excel
```

### Flujo 5: Cierre automático (día 21)
```
1. Sistema ejecuta al cargar la aplicación:
   pedidosService.cerrarPedidosAutomatico()
2. Verifica si estamos después del día 20
3. Busca todos los pedidos ABIERTOS del ciclo actual
4. Cambia estado a CERRADO
5. Registra fechaCierre
```

---

## 🛠️ Arquitectura Técnica

### Estructura de Archivos
```
src/
├── services/
│   └── pedidosService.js           # Lógica de negocio y validaciones
├── components/
│   └── pedidos/
│       ├── EscanearProducto.jsx    # Escaneo + búsqueda manual
│       ├── EscanearProducto.module.css
│       └── index.js
├── pages/
│   ├── PedidosVendedor.jsx         # Vista vendedor
│   ├── PedidosVendedor.module.css
│   ├── PedidosAdmin.jsx            # Vista administrador
│   └── PedidosAdmin.module.css
└── utils/
    └── exportarPedidosExcel.js     # Exportación a Excel
```

### Funciones Clave del Servicio

#### Validación de Ventana
```javascript
verificarVentanaPedidos()
// Retorna: { enVentana: boolean, mensaje: string, diaActual: number }
```

#### CRUD de Pedidos
```javascript
crearPedido(idVendedor, nombreVendedor)
obtenerPedidoActivo(idVendedor)
obtenerTodosPedidosAdmin(ciclo?)
agregarProductoPedido(idPedido, producto)
eliminarProductoPedido(idPedido, idProducto)
cerrarPedidoManual(idPedido)
cerrarPedidosAutomatico()
```

#### Búsqueda de Productos
```javascript
buscarProductoPorCodigo(codigo)        // Para escáner
buscarProductosPorNombre(termino)      // Para búsqueda manual
```

---

## 🎨 Componentes UI/UX

### EscanearProducto
**Props:**
- `onProductoSeleccionado(producto)`: Callback cuando se confirma producto
- `onCancelar()`: Callback para cerrar modal

**Modos:**
1. **Escanear Código**: Input grande con icono de escáner, autofocus
2. **Búsqueda Manual**: Búsqueda en tiempo real con resultados en cards

**Estados:**
- Producto no seleccionado: Muestra tabs e inputs
- Producto seleccionado: Muestra card del producto + campo cantidad + botón confirmar

### PedidosVendedor
**Secciones:**
1. **Estado de ventana**: Banner verde (activa) o rojo (cerrada)
2. **Resumen del pedido**: 4 cards con métricas
3. **Botón Agregar Productos**: Solo si ventana activa y pedido abierto
4. **Tabla de productos**: Lista con ID, nombre, descripción, cantidad, acciones

### PedidosAdmin
**Secciones:**
1. **Estadísticas globales**: Total pedidos, abiertos, cerrados, unidades
2. **Búsqueda**: Filtro por vendedor o ID pedido
3. **Grid de pedidos**: Cards con resumen + botones (Ver detalle, Cerrar)
4. **Modal de detalle**: Info completa + tabla de productos
5. **Exportar Excel**: Genera archivo con 2 hojas (Resumen + Detalle)

---

## 📊 Exportación a Excel

### Archivo Generado: `UESG_Pedidos_YYYY-MM-DD.xlsx`

**Hoja 1: Resumen de Pedidos**
| ID Pedido | Vendedor | ID Vendedor | Fecha Creación | Estado | Ciclo | Productos Distintos | Total Unidades | Fecha Cierre |
|-----------|----------|-------------|----------------|--------|-------|---------------------|----------------|--------------|

**Hoja 2: Detalle de Productos**
| ID Pedido | Vendedor | ID Producto | Producto | Descripción | Cantidad | Fecha Agregado |
|-----------|----------|-------------|----------|-------------|----------|----------------|

---

## 🔐 Validaciones Implementadas

### Al crear pedido
- ✅ Ventana activa (día 5-20)
- ✅ No tiene pedido activo en ciclo actual

### Al agregar producto
- ✅ Ventana activa
- ✅ Pedido en estado ABIERTO
- ✅ Producto existe (idProducto, nombreProducto)
- ✅ Cantidad > 0
- ✅ No cantidad negativa

### Al eliminar producto
- ✅ Ventana activa
- ✅ Pedido en estado ABIERTO
- ✅ Confirmación del usuario

### Al cerrar pedido
- ✅ Solo administrador
- ✅ Pedido no cerrado previamente
- ✅ Confirmación del usuario

---

## 🚀 Integración en el Sistema

### Rutas Agregadas
```javascript
// Vendedor
/vendedor/pedidos → PedidosVendedor

// Administrador
/admin/pedidos → PedidosAdmin
```

### Navegación
- **Vendedor Dashboard**: Botón "Mi Pedido" (variant="secondary")
- **Admin Dashboard**: Botón "Pedidos" (variant="secondary") entre Productos e Incentivos

### Storage
- **Key**: `uesg_pedidos`
- **Formato**: Array de objetos Pedido (JSON)

---

## ⚡ Ejecución al Iniciar App

En `App.jsx` o en las páginas principales, ejecutar:
```javascript
import * as pedidosService from './services/pedidosService';

useEffect(() => {
  // Cierra automáticamente pedidos si pasó el día 20
  pedidosService.cerrarPedidosAutomatico();
}, []);
```

---

## 🧪 Casos de Prueba

### Test 1: Crear pedido en ventana activa
1. Cambiar fecha del sistema al día 10
2. Vendedor → Mi Pedido → Crear Mi Pedido
3. ✅ Pedido creado exitosamente

### Test 2: Intentar crear pedido fuera de ventana
1. Cambiar fecha del sistema al día 3
2. Vendedor → Mi Pedido → Botón deshabilitado
3. ✅ Mensaje: "La ventana estará activa del 5 al 20"

### Test 3: Agregar producto por escaneo
1. Crear pedido activo
2. Agregar Productos → Escanear Código
3. Ingresar "PROD-001" → Enter
4. Ajustar cantidad a 5
5. Confirmar
6. ✅ Producto agregado, tabla actualizada

### Test 4: Cierre automático
1. Crear pedido el día 15
2. Cambiar fecha al día 21
3. Recargar app
4. ✅ Pedido cerrado automáticamente
5. ✅ Botones de acción deshabilitados

### Test 5: Exportar Excel
1. Admin → Pedidos
2. Crear 3 pedidos con productos
3. Clic en "Exportar Excel"
4. ✅ Descarga archivo XLSX
5. ✅ Hoja 1: 3 filas
6. ✅ Hoja 2: Detalle de productos

---

## 📝 Notas de Implementación

### Consideraciones
- **Zona horaria**: El sistema usa `new Date()` del navegador. Asegurar que los usuarios tengan la hora correcta.
- **Sincronización**: Si el sistema crece, considerar API backend para sincronizar ciclos y cierres.
- **Códigos de productos**: Asegurar que los productos tengan códigos únicos para escaneo.

### Mejoras Futuras (Opcional)
- Notificaciones push cuando se cierra la ventana
- Historial de cambios en pedidos
- Límites de stock por producto
- Reportes gráficos de pedidos por vendedor
- API REST para integración con otros sistemas

---

## ✅ Estado del Sistema

| Componente | Estado | Funcionalidad |
|------------|--------|---------------|
| pedidosService.js | ✅ Completo | CRUD + validaciones |
| EscanearProducto | ✅ Completo | Escaneo + búsqueda |
| PedidosVendedor | ✅ Completo | Crear, agregar, ver |
| PedidosAdmin | ✅ Completo | Ver, cerrar, exportar |
| Rutas | ✅ Integrado | App.jsx actualizado |
| Navegación | ✅ Integrado | Botones en dashboards |
| Exportación Excel | ✅ Completo | 2 hojas con formato |

**Sistema 100% funcional y listo para producción.**
