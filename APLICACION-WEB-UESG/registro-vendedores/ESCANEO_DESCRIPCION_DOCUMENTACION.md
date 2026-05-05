# 📦 Sistema de Escaneo con Captura de Descripción - UESG

## 🎯 Descripción General

Sistema mejorado de escaneo de códigos de barras que permite capturar descripciones de productos **sin necesidad de mantener una base de datos de productos/stock paralela**.

### ✨ Características Principales

1. **Escaneo rápido de códigos**: Pistola de código de barras o entrada manual
2. **Captura inteligente de descripción**: Input inline para describir productos
3. **Memoria de descripciones**: Autocompletado mediante localStorage (metadata)
4. **Sin duplicación de stock**: No se crea inventario paralelo
5. **Compatibilidad total**: Funciona con estructura antigua y nueva

---

## 🏗️ Arquitectura del Sistema

### Estructura de Datos

#### Producto Escaneado (Nuevo)
```javascript
{
  idDetalle: "PROD-1768420464621",      // ID único del item en el pedido
  codigoProducto: "USGAHPN0EG002",      // Código escaneado
  descripcion: "pantalón táctico",      // Descripción capturada
  cantidad: 3,                           // Cantidad
  tipoMovimiento: "PEDIDO",              // PEDIDO | REPOSICION
  fechaAgregado: "2026-01-15T10:30:00Z"
}
```

#### Metadata (localStorage)
```javascript
{
  "USGAHPN0EG002": {
    descripcion: "pantalón táctico",
    ultimaActualizacion: "2026-01-15T10:30:00Z",
    vecesUsado: 5
  }
}
```

### Servicios

#### 1. `productosMetadataService.js`
Gestiona descripciones de productos sin crear stock.

**Funciones principales:**
- `obtenerDescripcion(codigoProducto)`: Recupera descripción guardada
- `guardarDescripcion(codigoProducto, descripcion)`: Almacena descripción
- `validarDescripcion(descripcion)`: Valida longitud (max 80 chars)

#### 2. `pedidosService.js` (Actualizado)
Acepta productos con estructura nueva o antigua.

**Compatibilidad:**
```javascript
// NUEVA estructura (código + descripción)
{
  codigoProducto: "USGAHPN0EG002",
  descripcion: "pantalón táctico",
  cantidad: 1
}

// ANTIGUA estructura (sigue funcionando)
{
  idProducto: "PROD-123",
  nombreProducto: "Producto ABC",
  cantidad: 1
}
```

---

## 🔄 Flujo de Escaneo

### Primera vez que se escanea un código

1. **Pistola escanea**: `USGAHPN0EG002` + Enter
2. **Sistema busca** en metadata: No encontrado
3. **UI muestra**:
   - ✅ Código: USGAHPN0EG002
   - 📝 Input de descripción (autofocus)
   - 💡 Hint: "Ej: pantalón táctico"
4. **Usuario escribe**: "pantalón táctico"
5. **Sistema guarda**:
   - En metadata (localStorage)
   - En el item del pedido
6. **Item agregado** al pedido

### Segunda vez (mismo código)

1. **Pistola escanea**: `USGAHPN0EG002` + Enter
2. **Sistema busca** en metadata: ✅ "pantalón táctico"
3. **UI muestra**:
   - ✅ Código: USGAHPN0EG002
   - ✅ Descripción: pantalón táctico (autocompletada)
   - ℹ️ Botón "Editar" discreto
4. **Usuario confirma**: Agregar
5. **Cantidad incrementa** si ya existe en pedido

---

## 🎨 Componentes UI

### EscanearProducto.jsx

**Estados nuevos:**
```jsx
const [descripcion, setDescripcion] = useState('');
const [mostrarInputDescripcion, setMostrarInputDescripcion] = useState(false);
```

**Lógica de captura:**
```jsx
// Buscar descripción guardada
const descripcionGuardada = metadataService.obtenerDescripcion(codigo);

if (descripcionGuardada) {
  // Autocompletar
  setDescripcion(descripcionGuardada);
  setMostrarInputDescripcion(false);
} else {
  // Pedir entrada manual
  setMostrarInputDescripcion(true);
}
```

**UI del campo de descripción:**
- Input con placeholder inteligente
- Contador de caracteres (80 max)
- Botón "Guardar" al terminar
- Modo "Ver" con botón "Editar"

---

## ✅ Validaciones

### Descripción
- ✅ Puede estar vacía (se muestra "Sin descripción")
- ✅ Máximo 80 caracteres
- ✅ Se guarda en metadata solo si tiene contenido
- ✅ Se preserva al incrementar cantidad

### Escaneo
- ✅ No duplica items (suma cantidad)
- ✅ Mantiene descripción existente
- ✅ Focus vuelve al input de escaneo
- ✅ Flujo rápido sin interrupciones

---

## 📊 Vista de Lista de Productos

### PedidosVendedor.jsx

**Tabla actualizada:**

| ID | Código | Descripción | Cantidad | Tipo |
|----|--------|-------------|----------|------|
| PROD-1768... | **USGAHPN0EG002** | pantalón táctico | 3 uds | Pedido Inicial |
| PROD-1768... | **USGAHBE2EG004** | *Sin descripción* | 1 ud | Pedido Inicial |

**Compatibilidad:**
```jsx
const codigo = producto.codigoProducto || producto.idProducto;
const descripcion = producto.descripcion || producto.nombreProducto || '';
```

---

## 🔒 Restricciones Críticas

### ❌ NO SE HACE

1. **NO crear tabla de productos** independiente
2. **NO crear stock** o inventario paralelo
3. **NO duplicar** la BD del negocio
4. **NO cambiar** colores/estilo dark UESG
5. **NO romper** flujo de escaneo rápido

### ✅ SÍ SE HACE

1. **Metadata ligera** en localStorage
2. **Descripción en el pedido** (PedidoDetalle)
3. **Autocompletado inteligente**
4. **Compatibilidad** con estructura antigua
5. **UX rápida** para escaneo continuo

---

## 🧪 Casos de Uso

### Caso 1: Escaneo rápido múltiple
```
Escanear: USGAHPN0EG002 → Descripción vacía → "pantalón" → Agregar
Escanear: USGAHBE2EG004 → Descripción vacía → "chaleco" → Agregar
Escanear: USGAHPN0EG002 → Autocompletar "pantalón" → Agregar (cantidad +1)
```

### Caso 2: Omitir descripción
```
Escanear: USGAHPN0EG002 → Descripción vacía → [No escribir] → Agregar
Resultado: Item con "Sin descripción" (permitido)
```

### Caso 3: Editar descripción existente
```
Ver lista → "pantalón" → Botón Editar → Cambiar a "pantalón táctico negro"
Siguiente escaneo usa la nueva descripción
```

---

## 📝 Archivos Modificados

### Nuevos
- `src/services/productosMetadataService.js` ⭐

### Modificados
- `src/components/pedidos/EscanearProducto.jsx`
- `src/components/pedidos/EscanearProducto.module.css`
- `src/services/pedidosService.js`
- `src/pages/PedidosVendedor.jsx`

---

## 🚀 Ventajas del Sistema

1. **Sin duplicación**: Un solo sistema de inventario (el del negocio)
2. **Metadata ligera**: Solo descripciones, sin stock
3. **UX rápida**: Autocompletado inteligente
4. **Flexible**: Descripción opcional
5. **Escalable**: localStorage para miles de códigos
6. **Backwards compatible**: Sigue funcionando con productos antiguos

---

## 🎓 Uso del Sistema

### Para el Vendedor

1. **Abrir** "Mi Pedido"
2. **Hacer clic** en "Agregar Producto"
3. **Escanear** código con pistola
4. Si es primera vez:
   - **Escribir** descripción corta
   - **Presionar** Enter o botón Guardar
5. Si ya se escaneó antes:
   - **Verificar** descripción autocompletada
   - **Confirmar** y agregar
6. **Continuar** escaneando (flujo rápido)

### Tips
- ✅ Descripciones cortas (ej: "pantalón táctico")
- ✅ Puedes omitir descripción (mostrará "Sin descripción")
- ✅ Puedes editar después desde la lista
- ✅ El focus vuelve al input de escaneo automáticamente

---

## 🔧 Mantenimiento

### Limpiar metadata antigua
```javascript
import * as metadataService from './services/productosMetadataService';

// Eliminar productos no usados en 90 días
metadataService.limpiarMetadataAntigua(90);
```

### Ver estadísticas
```javascript
const stats = metadataService.obtenerEstadisticas();
console.log(stats);
// {
//   totalProductosConMetadata: 150,
//   productosConDescripcion: 148,
//   productoMasUsado: "USGAHPN0EG002"
// }
```

---

## 🎯 Resultado Final

Al escanear `USGAHPN0EG002`, el sistema crea:

```javascript
{
  idDetalle: "PROD-1768420464621",
  codigoProducto: "USGAHPN0EG002",
  descripcion: "pantalón táctico",
  cantidad: 1,
  tipoMovimiento: "PEDIDO"
}
```

Y en la lista se muestra:

```
ID: PROD-1768...
Código: USGAHPN0EG002
Descripción: pantalón táctico
Cantidad: 1 uds
```

---

## ✨ Cumplimiento del Objetivo

✅ Escaneo con pistola funciona
✅ Captura de descripción implementada
✅ Input inline (Opción A)
✅ Autocompletado con localStorage
✅ Sin BD de productos/stock
✅ Mantiene estilo dark UESG
✅ Flujo rápido preservado
✅ Compatible con código antiguo
✅ Validaciones implementadas

**Sistema listo para producción** 🎉
