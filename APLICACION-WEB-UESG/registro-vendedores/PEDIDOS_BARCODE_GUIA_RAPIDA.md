# 🚀 GUÍA RÁPIDA: SISTEMA DE PEDIDOS CON CÓDIGO DE BARRAS

## ✅ IMPLEMENTACIÓN COMPLETA REALIZADA

---

## 📦 COMPONENTES ACTUALIZADOS

### 1. **productosService.js** ✅

- ✅ Modelo actualizado con `codigoBarras` y `codigoQR`
- ✅ Nueva función: `buscarProductoPorCodigo(codigo)`
- ✅ Nueva función: `buscarProductosPorNombre(termino)`
- ✅ Búsqueda por ID, código de barras o QR

### 2. **pedidosService.js** ✅

- ✅ Integración con productosService
- ✅ Validaciones de ventana temporal (día 5-20)
- ✅ Control automático de cierre de pedidos
- ✅ Búsqueda optimizada de productos
- ✅ Soporte para códigos escaneados

### 3. **EscanearProducto.jsx** ✅

- ✅ Detección automática de escaneo (timeout 300ms)
- ✅ Sonidos de éxito/error
- ✅ Animaciones durante escaneo
- ✅ Estados visuales: escaneando, éxito, error
- ✅ Modo escaneo + modo manual
- ✅ Feedback inmediato

### 4. **EscanearProducto.module.css** ✅

- ✅ Animaciones de escaneo (`scanning`, `successPulse`)
- ✅ Barra de progreso durante lectura
- ✅ Estados de input (normal, escaneando, focus)
- ✅ Diseño dark mode UESG

---

## 🎯 CÓMO USAR EL SISTEMA

### Para Administradores

#### 1. Crear Productos con Códigos

```javascript
// En /admin/productos/nuevo
{
  nombre: "Producto Alpha",
  descripcion: "Pack x12 unidades",
  codigoBarras: "7501234567890",  // 👈 Código de la etiqueta
  codigoQR: "QR-PROD-123",        // 👈 Opcional
  stockTotal: 1000
}
```

#### 2. Imprimir Etiquetas

**Herramientas:**

- Bartender (profesional)
- [barcode-generator.org](https://www.barcode-generator.org/) (online)
- ZebraDesigner (para impresoras Zebra)

**Formato de etiqueta:**

```
┌─────────────────────┐
│ ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀  │  ← Código de barras
│ [QR CODE]           │  ← Código QR
│ ID: PROD-123        │
│ Producto Alpha      │
│ Pack x12            │
│ $450.00             │
└─────────────────────┘
```

#### 3. Configurar Lector USB

1. **Conectar** lector a puerto USB
2. **Verificar** en Notepad: escanear debe escribir código + Enter
3. **Configurar** lector:
   - Sufijo: CR (Enter)
   - Modo: HID Keyboard

---

### Para Vendedores

#### 1. Crear Pedido (Solo del 5-20 del mes)

```
Login → Mi Pedido → Crear Pedido
```

#### 2. Escanear Productos

```
Click "Agregar Producto"
→ Modal se abre en modo escaneo
→ Apuntar lector al código de barras
→ 🎵 Beep de éxito
→ Ver producto encontrado
→ Ajustar cantidad
→ "Agregar al Pedido"
```

#### 3. Si No Hay Lector

```
Click "Búsqueda Manual"
→ Escribir nombre del producto
→ Seleccionar de la lista
→ Confirmar cantidad
```

---

## 🔧 CONFIGURACIÓN DEL LECTOR

### Lectores USB Compatibles

- ✅ Symbol/Zebra
- ✅ Honeywell
- ✅ Datalogic
- ✅ Cualquier lector USB genérico (HID)

### Configuración Recomendada

| Parámetro | Valor                    |
| --------- | ------------------------ |
| Modo      | HID (Keyboard Emulation) |
| Prefijo   | Ninguno                  |
| Sufijo    | CR (Enter)               |
| Beep      | Habilitado               |
| LED       | Habilitado               |

### Probar el Lector

1. Abrir Notepad
2. Escanear código de barras
3. Debe aparecer: `7501234567890` + Enter

---

## 📊 FLUJO DE TRABAJO

### Ventana Temporal (CRÍTICO)

```
┌────────────────────────────────┐
│  Día 1-4:    ❌ CERRADO         │
│  Día 5-20:   ✅ ABIERTO         │
│  Día 21-31:  ❌ CERRADO         │
└────────────────────────────────┘
```

### Proceso del Vendedor

```mermaid
graph LR
    A[Login] --> B{¿Día 5-20?}
    B -->|Sí| C[Crear Pedido]
    B -->|No| D[Solo Lectura]
    C --> E[Escanear Productos]
    E --> F{¿Código válido?}
    F -->|Sí| G[Agregar]
    F -->|No| H[Error]
    H --> E
    G --> I[Más productos?]
    I -->|Sí| E
    I -->|No| J[Pedido Completo]
```

---

## 🎨 CARACTERÍSTICAS CLAVE

### Feedback Visual

| Estado     | Icono | Color   | Animación      |
| ---------- | ----- | ------- | -------------- |
| Esperando  | 📷    | Azul    | Pulse lento    |
| Escaneando | 🔍    | Naranja | Rotate + Scale |
| Éxito      | ✅    | Verde   | Pulse rápido   |
| Error      | ⚠️    | Rojo    | Shake          |

### Feedback Sonoro

- **Éxito**: Beep agudo (800Hz, 100ms)
- **Error**: Beep grave (200Hz, 200ms)

### Detección Automática

```javascript
// Detecta cuando el lector termina de enviar caracteres
// Si pasan 300ms sin input → buscar automáticamente
// Si código >= 6 caracteres → buscar
```

---

## ✅ VALIDACIONES IMPLEMENTADAS

### Validaciones de Fecha

- ❌ No crear pedido antes del día 5
- ❌ No crear pedido después del día 20
- ❌ No modificar pedido después del día 20
- ✅ Cerrar automáticamente pedidos al día 21

### Validaciones de Producto

- ❌ Producto no registrado → Error con sonido
- ❌ Producto inactivo → No permitir
- ❌ Cantidad <= 0 → No permitir
- ✅ Producto ya agregado → Sumar cantidad

### Validaciones de Pedido

- ❌ Pedido duplicado en mismo mes → No permitir
- ❌ Modificar pedido cerrado → No permitir
- ✅ Recalcular totales automáticamente

---

## 📝 EJEMPLOS DE CÓDIGO

### Buscar Producto por Código

```javascript
import * as productosService from "../services/productosService";

const producto = productosService.buscarProductoPorCodigo("7501234567890");

if (producto) {
  console.log(producto);
  // {
  //   id: "PROD-123",
  //   nombre: "Producto Alpha",
  //   codigoBarras: "7501234567890",
  //   ...
  // }
}
```

### Agregar Producto al Pedido

```javascript
import * as pedidosService from "../services/pedidosService";

const result = pedidosService.agregarProductoPedido("PED-123", {
  idProducto: "PROD-123",
  nombreProducto: "Producto Alpha",
  descripcion: "Pack x12",
  cantidad: 5,
});

if (result.success) {
  console.log("Producto agregado:", result.pedido);
} else {
  console.error("Error:", result.error);
}
```

### Verificar Ventana de Pedidos

```javascript
import * as pedidosService from "../services/pedidosService";

const ventana = pedidosService.verificarVentanaPedidos();

console.log(ventana);
// {
//   enVentana: true,
//   mensaje: "Ventana activa hasta el día 20",
//   diaActual: 15
// }
```

---

## 🐛 TROUBLESHOOTING

### Problema: Lector no escribe

**Causa**: Driver no instalado o lector en modo incorrecto

**Solución:**

1. Desconectar y reconectar USB
2. Verificar en Administrador de Dispositivos
3. Probar en Notepad
4. Configurar modo HID en el lector

### Problema: Busca pero no encuentra

**Causa**: Código en etiqueta no coincide con BD

**Solución:**

1. Verificar código escaneado vs. código en sistema
2. Actualizar producto en "Gestión de Productos"
3. Re-imprimir etiqueta si es necesario

### Problema: No hace nada al escanear

**Causa**: Input no tiene focus

**Solución:**

1. Click en el campo de escaneo
2. El sistema hace auto-focus automáticamente
3. Verificar que no haya overlay o modal bloqueando

---

## 📚 DOCUMENTACIÓN COMPLETA

Para arquitectura detallada, ver:
**[ARQUITECTURA_PEDIDOS_BARCODE.md](./ARQUITECTURA_PEDIDOS_BARCODE.md)**

Incluye:

- 📐 Diagramas de flujo
- 🗄️ Modelos de datos completos
- 🔌 Integración de hardware
- 📱 Casos de uso detallados
- 🎓 Mejores prácticas

---

## 🎯 CHECKLIST ANTES DE USAR

### Configuración Inicial

- [ ] Productos creados con `codigoBarras`
- [ ] Etiquetas físicas impresas
- [ ] Lector USB configurado y probado
- [ ] Vendedores capacitados en uso del sistema

### Operación Diaria

- [ ] Verificar fecha (día 5-20)
- [ ] Lector conectado y funcionando
- [ ] Etiquetas legibles
- [ ] App abierta en navegador

### Monitoreo (Admin)

- [ ] Revisar pedidos diariamente
- [ ] Verificar stock disponible
- [ ] Cerrar pedidos manualmente si es necesario
- [ ] Exportar reportes

---

## 🚀 PRÓXIMOS PASOS

### Fase 1: Prueba Piloto ✅

- [x] Implementar sistema base
- [x] Crear documentación
- [ ] Imprimir etiquetas de prueba
- [ ] Probar con 2-3 vendedores

### Fase 2: Producción

- [ ] Imprimir todas las etiquetas
- [ ] Capacitar todos los vendedores
- [ ] Configurar lectores adicionales
- [ ] Monitorear primera semana

### Fase 3: Optimización

- [ ] Recopilar feedback de usuarios
- [ ] Ajustar tiempos de timeout si es necesario
- [ ] Mejorar mensajes de error
- [ ] Agregar métricas de uso

---

## 💡 TIPS IMPORTANTES

### Para Vendedores

1. 🕒 **Planifica**: Crea tu pedido entre el 5 y el 10 del mes
2. 📦 **Revisa**: Verifica cantidades antes de agregar
3. 🔦 **Ilumina**: Escanea con buena luz
4. 🔄 **Actualiza**: Puedes modificar hasta el día 20

### Para Administradores

1. 🏷️ **Calidad**: Etiquetas claras y legibles
2. 🔍 **Verificación**: Probar cada etiqueta antes de distribuir
3. 📊 **Monitoreo**: Revisar pedidos diariamente
4. 🎓 **Capacitación**: Demostrar el proceso a cada vendedor

### Para Soporte Técnico

1. 🔌 **Hardware**: Verificar siempre el lector primero
2. 🌐 **Navegador**: Usar Chrome o Edge actualizado
3. 💾 **Backup**: Exportar datos semanalmente
4. 📞 **Comunicación**: Canal directo con vendedores

---

## 📞 SOPORTE

**Documentación Técnica:**  
[ARQUITECTURA_PEDIDOS_BARCODE.md](./ARQUITECTURA_PEDIDOS_BARCODE.md)

**Problemas Comunes:**

- Revisar sección Troubleshooting arriba
- Verificar configuración del lector
- Probar en Notepad primero

**Recursos:**

- [GS1 Standards](https://www.gs1.org/)
- [Documentación del lector](según fabricante)

---

## ✨ CARACTERÍSTICAS IMPLEMENTADAS

✅ **Escaneo Automático** - Detección inteligente de códigos  
✅ **Feedback Visual** - Animaciones durante escaneo  
✅ **Feedback Sonoro** - Beeps de éxito/error  
✅ **Búsqueda Manual** - Fallback sin lector  
✅ **Control Temporal** - Ventana automática día 5-20  
✅ **Validaciones Estrictas** - Sin errores de stock/fechas  
✅ **UX Profesional** - Dark mode UESG  
✅ **Totales en Tiempo Real** - Actualización automática

---

**Sistema:** UESG - Aplicación de Vendedores  
**Versión:** 1.0  
**Fecha:** 13 de Enero de 2026  
**Status:** ✅ LISTO PARA PRODUCCIÓN
