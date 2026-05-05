# 🎨 Guía de Iconografía Profesional
## Sistema de Diseño - Registros App

---

## 📌 Filosofía de Diseño

Esta aplicación utiliza **Lucide Icons**, la librería de iconografía profesional elegida por empresas como:
- Vercel
- Linear
- Shadcn UI
- Railway
- Supabase

**¿Por qué Lucide?**
- ✅ Estilo outline consistente
- ✅ Grosor de línea uniforme (2px)
- ✅ Diseñados específicamente para interfaces administrativas
- ✅ Renderizado perfecto en cualquier tamaño
- ✅ Optimizados para dashboards empresariales

---

## 🎯 Principios de Uso

### 1. **Consistencia Visual**
Todos los íconos mantienen:
- **Grosor de línea:** 2px (stroke-width)
- **Estilo:** Outline (contornos limpios)
- **Esquinas:** Ligeramente redondeadas
- **Proporciones:** Uniformes en toda la aplicación

### 2. **Jerarquía de Tamaños**

| Contexto | Tamaño | Uso |
|----------|--------|-----|
| Pequeño | 14-16px | Metadatos, badges, texto inline |
| Base | 18-20px | Botones, acciones principales |
| Mediano | 24px | Cards de estadísticas, headers |
| Grande | 32-48px | Estados, ilustraciones, welcome |
| Extra Grande | 64px+ | Placeholders vacíos, empty states |

### 3. **Color y Significado**

```css
/* Estados semánticos */
Éxito: #10B981 (verde) → check-circle
Advertencia: #F59E0B (ámbar) → clock, alert-triangle
Error: #EF4444 (rojo) → x-circle
Información: #3B82F6 (azul) → info
Neutral: inherit (gris) → íconos por defecto
```

---

## 📖 Catálogo de Íconos por Función

### **Navegación**
```jsx
<Icon name="arrow-left" />      // Regresar
<Icon name="chevron-down" />    // Dropdown
<Icon name="x" />               // Cerrar
<Icon name="search" />          // Búsqueda
<Icon name="filter" />          // Filtros
<Icon name="more" />            // Menú contextual
```

### **Usuarios y Roles**
```jsx
<Icon name="user" />    // Vendedor, perfil genérico
<Icon name="shield" />  // Administrador, permisos
<Icon name="users" />   // Grupo de usuarios
```

### **Acciones Principales**
```jsx
<Icon name="plus" />         // Crear nuevo
<Icon name="check" />        // Confirmar, validar
<Icon name="check-circle" /> // Estado completado
<Icon name="clock" />        // Pendiente, esperando
<Icon name="eye" />          // Ver, visualizar
<Icon name="download" />     // Descargar archivo
<Icon name="save" />         // Guardar cambios
<Icon name="trash" />        // Eliminar
<Icon name="edit" />         // Editar
```

### **Comunicación**
```jsx
<Icon name="phone" />         // Llamar, teléfono
<Icon name="mail" />          // Email, correo
<Icon name="map-pin" />       // Dirección, ubicación
<Icon name="copy" />          // Copiar al portapapeles
<Icon name="external-link" /> // Abrir en nueva ventana
```

### **Documentos y Datos**
```jsx
<Icon name="file" />          // Documento genérico
<Icon name="excel" />         // Archivo Excel/spreadsheet
<Icon name="image" />         // Imagen, foto
<Icon name="package" />       // Producto, paquete
<Icon name="receipt" />       // Comprobante, recibo
<Icon name="banknote" />      // Dinero, valor monetario
<Icon name="credit-card" />   // Pago, tarjeta
```

### **Estadísticas**
```jsx
<Icon name="bar-chart" />   // Gráficas, totales
<Icon name="trending-up" /> // Crecimiento
<Icon name="activity" />    // Actividad, resumen
<Icon name="pie-chart" />   // Distribución
```

### **Sistema**
```jsx
<Icon name="settings" />  // Configuración
<Icon name="logout" />    // Cerrar sesión
<Icon name="calendar" />  // Fecha
<Icon name="hash" />      // ID, número
<Icon name="info" />      // Información adicional
```

---

## 💻 Uso en Código

### **Básico**
```jsx
import { Icon } from '../components/common';

<Icon name="user" size={20} />
```

### **Con Props Personalizadas**
```jsx
<Icon 
  name="check-circle" 
  size={24}
  style={{ color: 'var(--color-success)' }}
  className="custom-class"
/>
```

### **En Botones**
```jsx
<Button style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
  <Icon name="plus" size={18} />
  Nuevo Registro
</Button>
```

### **Con Texto Inline**
```jsx
<span style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
  <Icon name="user" size={16} />
  Juan Pérez
</span>
```

---

## 🚨 **LO QUE NO SE DEBE HACER**

❌ **Nunca usar emojis** en lugar de íconos profesionales
```jsx
// ❌ MAL
<button>🛡️ Admin</button>

// ✅ BIEN  
<button>
  <Icon name="shield" size={20} />
  Admin
</button>
```

❌ **No mezclar estilos** (filled + outline)
```jsx
// ❌ MAL - Inconsistente
<Icon name="check" />          // outline
<SolidCheckIcon />             // filled

// ✅ BIEN - Todo outline
<Icon name="check" />
<Icon name="check-circle" />
```

❌ **No usar íconos demasiado decorativos**
```jsx
// ❌ MAL - Demasiado casual
<Icon name="sparkles" />
<Icon name="party-popper" />

// ✅ BIEN - Profesional y claro
<Icon name="check-circle" />
<Icon name="bar-chart" />
```

❌ **No abusar del color**
```jsx
// ❌ MAL - Arcoíris visual
<Icon name="user" style={{ color: 'red' }} />
<Icon name="mail" style={{ color: 'blue' }} />
<Icon name="phone" style={{ color: 'green' }} />

// ✅ BIEN - Color semántico cuando sea necesario
<Icon name="user" />  // hereda color del contexto
<Icon name="check-circle" style={{ color: 'var(--color-success)' }} />
```

---

## 📐 Reglas de Espaciado

```jsx
// Gap entre ícono y texto
gap: 0.375rem  // ~6px - Texto pequeño (14px)
gap: 0.5rem    // ~8px - Texto normal (16px)
gap: 0.75rem   // ~12px - Headers, títulos

// Ejemplo real:
<div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
  <Icon name="shield" size={20} />
  <span>Administrador</span>
</div>
```

---

## 🎨 Estados Interactivos

```css
/* Hover en botones con íconos */
button:hover {
  transform: translateY(-1px);  // Sutil elevación
}

button:hover icon {
  opacity: 0.9;  // Ligera reducción de opacidad
}

/* Activo/Presionado */
button:active {
  transform: translateY(0);
}
```

---

## 🔄 Migración desde Emojis

### Antes (Emojis)
```jsx
📱 🛡️ 👤 📊 ⏳ ✅ 💰 📦 📍 📞 ✉️ 📋
```

### Después (Íconos Profesionales)
```jsx
<Icon name="activity" />
<Icon name="shield" />
<Icon name="user" />
<Icon name="bar-chart" />
<Icon name="clock" />
<Icon name="check-circle" />
<Icon name="banknote" />
<Icon name="package" />
<Icon name="map-pin" />
<Icon name="phone" />
<Icon name="mail" />
<Icon name="copy" />
```

---

## 🏆 Mejores Prácticas

### ✅ **DO:**
1. **Usa íconos que transmitan la acción directamente**
   - `phone` para llamar
   - `mail` para email
   - `download` para descargar

2. **Mantén consistencia en toda la app**
   - Mismo ícono para la misma acción
   - Mismo tamaño en contextos similares

3. **Combina íconos con texto cuando sea posible**
   ```jsx
   <Button>
     <Icon name="plus" />
     Nuevo Registro
   </Button>
   ```

4. **Usa color semántico estratégicamente**
   - Verde para éxito/validado
   - Ámbar para pendiente
   - Rojo para errores

### ❌ **DON'T:**
1. **No uses íconos sin contexto**
   - Un ícono solo puede ser ambiguo
   - Siempre acompaña con texto o tooltip

2. **No sobrecargues de íconos**
   - Menos es más
   - Solo donde agreguen valor

3. **No uses íconos demasiado complejos**
   - Simple y reconocible > Detallado y confuso

4. **No ignores la accesibilidad**
   ```jsx
   <button title="Descargar Excel">
     <Icon name="excel" />
   </button>
   ```

---

## 📚 Recursos Adicionales

- **Librería completa:** [lucide.dev](https://lucide.dev)
- **Documentación React:** [lucide.dev/guide/packages/lucide-react](https://lucide.dev/guide/packages/lucide-react)
- **GitHub:** [github.com/lucide-icons/lucide](https://github.com/lucide-icons/lucide)

---

## 🎓 Conclusión

Esta guía garantiza que la aplicación mantenga un estándar **profesional y empresarial** en toda su iconografía.

**Recuerda:** La iconografía no es decoración, es **comunicación visual funcional**.

Un buen ícono:
- Se entiende inmediatamente
- No compite con el contenido
- Mejora la usabilidad
- Refuerza la identidad profesional

---

**Última actualización:** Enero 2026  
**Versión:** 1.0  
**Mantenedor:** Equipo de Diseño
