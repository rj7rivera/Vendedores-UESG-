# 📋 Sistema de Gestión de Vendedores

## 🎯 Descripción
Sistema completo para registrar, editar, visualizar y eliminar vendedores. Incluye validaciones en tiempo real, persistencia en localStorage y diseño profesional.

---

## 📁 Estructura de Archivos

```
src/
├── utils/
│   └── vendedoresStorage.js           # Helpers para localStorage
├── components/
│   └── vendedores/
│       ├── VendedorForm.jsx           # Formulario de vendedor
│       ├── VendedorForm.module.css    # Estilos del formulario
│       ├── VendedorList.jsx           # Listado de vendedores
│       └── VendedorList.module.css    # Estilos del listado
└── pages/
    ├── NuevoVendedor.jsx              # Página principal
    └── NuevoVendedor.module.css       # Estilos de la página
```

---

## 🚀 Cómo Usar

### 1. Acceder a la Gestión de Vendedores

**Ruta:** `/admin/vendedores`

Solo accesible para usuarios con rol **ADMINISTRADOR**.

### 2. Registrar Nuevo Vendedor

1. Completa el formulario con:
   - **Nombres*** (obligatorio)
   - **Apellidos*** (obligatorio)
   - **Cédula*** (10 dígitos obligatorio)
   - **Teléfono*** (mínimo 7 dígitos)
   - Email (opcional pero validado)
   - Dirección (opcional)
   - Tipo de vendedor (Interno/Externo/Freelance)
   - Estado (Activo/Inactivo - switch toggle)
   - Fecha de ingreso (por defecto hoy)
   - Observaciones (opcional)

2. Click en **"GUARDAR VENDEDOR"**
3. Verás una notificación de éxito
4. El vendedor aparecerá en el listado

### 3. Buscar Vendedores

Usa la barra de búsqueda para filtrar por:
- Nombre
- Apellidos
- Cédula
- Teléfono
- Email

### 4. Filtrar por Estado

Click en los botones:
- **Todos** - Muestra todos los vendedores
- **Activos** - Solo vendedores activos
- **Inactivos** - Solo vendedores inactivos

### 5. Ver Detalle

Click en el botón **"Ver"** para abrir un modal con toda la información del vendedor.

### 6. Editar Vendedor

1. Click en **"Editar"**
2. El formulario se carga con los datos actuales
3. Modifica los campos necesarios
4. Click en **"ACTUALIZAR VENDEDOR"**

### 7. Eliminar Vendedor

1. Click en **"Eliminar"**
2. Confirma la acción en el popup
3. El vendedor se elimina permanentemente

---

## ✅ Validaciones Implementadas

### Campos Obligatorios
- ❌ No permite guardar si faltan campos requeridos
- ✅ Muestra mensajes de error claros debajo de cada campo

### Validaciones Específicas
| Campo | Validación |
|-------|-----------|
| Nombres | Mínimo 2 caracteres |
| Apellidos | Mínimo 2 caracteres |
| Cédula | Exactamente 10 dígitos |
| Teléfono | Mínimo 7 dígitos |
| Email | Formato válido si se ingresa |

### Validación en Tiempo Real
- Al escribir: sin validación (no molesta al usuario)
- Al salir del campo (blur): valida y muestra error si existe
- Al enviar: valida todos los campos

---

## 🎨 Características UI/UX

### Diseño Profesional
- ✅ Dark theme consistente con la app
- ✅ Botones 3D con efecto de presión
- ✅ Cards con hover effects elegantes
- ✅ Switch toggle animado para estado
- ✅ Badges con colores (verde/rojo)
- ✅ Modal profesional para detalles
- ✅ Toast notifications

### Responsive
- ✅ Desktop: Formulario en 2 columnas
- ✅ Tablet: Adaptación automática
- ✅ Mobile: 1 columna, botones full-width

### Iconografía
Usa Lucide Icons:
- `user` - Avatar vendedor
- `briefcase` - Tipo vendedor
- `phone` - Teléfono
- `mail` - Email
- `edit` - Editar
- `trash` - Eliminar
- `eye` - Ver detalle
- `save` - Guardar

---

## 💾 Persistencia

### localStorage Key
`vendedores_sistema`

### Estructura de Datos
```javascript
{
  id: "VND-1234567890-abc123",
  nombres: "Juan Carlos",
  apellidos: "Pérez Gómez",
  cedula: "1234567890",
  telefono: "0987654321",
  email: "juan@email.com",
  direccion: "Av. Principal 123",
  tipoVendedor: "INTERNO",
  estado: true,
  fechaIngreso: "2026-01-10",
  observaciones: "Vendedor estrella",
  fechaCreacion: "2026-01-10T10:30:00.000Z",
  fechaModificacion: "2026-01-10T10:30:00.000Z"
}
```

### Helpers Disponibles
```javascript
import {
  obtenerVendedores,      // Obtener todos
  agregarVendedor,        // Agregar nuevo
  actualizarVendedor,     // Actualizar existente
  eliminarVendedor,       // Eliminar por ID
  obtenerVendedorPorId,   // Obtener uno
  buscarVendedores,       // Buscar por término
  validarCedula           // Validar formato
} from '../utils/vendedoresStorage';
```

---

## 🧪 Checklist de Pruebas

### ✅ Formulario
- [ ] Registrar vendedor con todos los campos
- [ ] Registrar solo con campos obligatorios
- [ ] Validación de cédula (10 dígitos)
- [ ] Validación de email inválido
- [ ] Validación de teléfono corto
- [ ] Switch activo/inactivo funciona
- [ ] Fecha de ingreso por defecto es hoy
- [ ] Botón guardar deshabilitado con errores
- [ ] Limpiar formulario funciona

### ✅ Listado
- [ ] Muestra todos los vendedores
- [ ] Búsqueda funciona correctamente
- [ ] Filtro "Activos" funciona
- [ ] Filtro "Inactivos" funciona
- [ ] Contador de resultados correcto
- [ ] Estado vacío se muestra bien

### ✅ Acciones
- [ ] Ver detalle abre modal
- [ ] Modal muestra toda la información
- [ ] Editar carga datos al formulario
- [ ] Actualizar guarda cambios
- [ ] Eliminar pide confirmación
- [ ] Eliminar borra el vendedor
- [ ] Toast aparece en cada acción

### ✅ Persistencia
- [ ] Datos se guardan en localStorage
- [ ] Datos persisten al recargar página
- [ ] IDs únicos se generan correctamente

---

## 🔧 Integración con Menú

Para agregar al menú de administrador:

```jsx
// En AdminDashboard.jsx o donde tengas el menú
<button onClick={() => navigate('/admin/vendedores')}>
  <Icon name="users" size={20} />
  Gestión de Vendedores
</button>
```

---

## 📌 Notas Importantes

1. **Solo Administradores**: La ruta está protegida con `ProtectedRoute`
2. **localStorage**: Los datos solo existen en el navegador local
3. **IDs Únicos**: Se generan con timestamp + random
4. **Validación Cédula**: Específica para Ecuador (10 dígitos)
5. **Email Opcional**: Puede dejarse vacío pero se valida si se llena

---

## 🎓 Tips de Uso

- **Editar rápido**: Click en "Editar" desde la card
- **Ver rápido**: Click en "Ver" para detalles sin editar
- **Buscar rápido**: Escribe en la barra de búsqueda
- **Filtrar rápido**: Click en "Activos" o "Inactivos"
- **Estado visual**: Verde = Activo, Rojo = Inactivo

---

## 🚨 Solución de Problemas

### El formulario no guarda
- Verifica que todos los campos obligatorios estén completos
- Revisa la consola del navegador para errores
- Asegúrate de que la cédula tenga 10 dígitos

### No aparecen los vendedores
- Abre DevTools → Application → localStorage
- Verifica que exista la key `vendedores_sistema`
- Si no hay datos, registra un vendedor de prueba

### Los iconos no aparecen
- Verifica que `lucide-react` esté instalado
- Los iconos `briefcase` y `list` ya están agregados

---

## 📞 Soporte

Si tienes dudas o problemas:
1. Revisa este README
2. Verifica la consola del navegador
3. Inspecciona localStorage en DevTools
4. Revisa los archivos de código fuente

---

**Creado con ❤️ para el proyecto registro-vendedores**
