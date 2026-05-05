# 🎨 Sistema de Loader - Documentación

## 📋 Descripción

Componente de carga profesional y moderno que se integra perfectamente con la identidad visual del proyecto UESG. Diseñado para mostrar estados de carga durante:

- ✅ Inicio de aplicación
- ✅ Validación de sesión
- ✅ Operaciones asíncronas (login, guardado, exportación)
- ✅ Carga de datos

---

## 🎯 Características

### Diseño
- **Moderno y elegante** con animaciones fluidas
- **Respeta 100%** la paleta de colores del proyecto
- **Logo animado** con efectos de glow y flotación
- **Barra de progreso** con gradiente animado
- **Mensajes rotativos** profesionales
- **Responsive** (desktop y móvil)
- **Accesible** (respeta `prefers-reduced-motion`)

### Técnico
- **3 tipos**: `splash`, `overlay`, `inline`
- **Mensajes personalizados** o rotativos automáticos
- **Transiciones suaves** (fade in/out)
- **Performance optimizado**
- **TypeScript ready** con PropTypes

---

## 📦 Importación

```javascript
import { Loader } from './components/common/Loader';
// o
import { Loader } from './components/common';
```

---

## 🚀 Uso Básico

### 1. Loader Global (Splash)

```jsx
import { Loader } from './components/common';

function App() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simular carga inicial
    setTimeout(() => setLoading(false), 2000);
  }, []);

  return (
    <>
      <Loader show={loading} message="Cargando aplicación..." />
      {/* Tu contenido */}
    </>
  );
}
```

### 2. Loader con Overlay (Login, Submit)

```jsx
function LoginPage() {
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    await authService.login();
    setLoading(false);
  };

  return (
    <div>
      <form onSubmit={handleLogin}>
        {/* Formulario */}
      </form>
      
      <Loader 
        show={loading} 
        message="Verificando credenciales..."
        type="overlay"
      />
    </div>
  );
}
```

### 3. Loader Inline (Secciones específicas)

```jsx
function DataTable() {
  const [loadingData, setLoadingData] = useState(true);

  return (
    <div className="table-container">
      {loadingData ? (
        <Loader 
          show={true}
          message="Cargando datos..."
          type="inline"
          fullScreen={false}
        />
      ) : (
        <Table data={data} />
      )}
    </div>
  );
}
```

---

## 🎛️ Props API

| Prop | Tipo | Default | Descripción |
|------|------|---------|-------------|
| `show` | `boolean` | `false` | Mostrar/ocultar loader |
| `message` | `string` | `null` | Mensaje personalizado. Si es `null`, rota mensajes automáticos |
| `type` | `'splash' \| 'overlay' \| 'inline'` | `'splash'` | Tipo de visualización |
| `fullScreen` | `boolean` | `true` | Ocupar toda la pantalla |

---

## 🎨 Tipos de Loader

### 🌟 `splash` (Por defecto)
- Pantalla completa con fondo sólido
- Ideal para: inicio de app, validación de sesión
- Overlay con gradiente oscuro

### 🔲 `overlay`
- Pantalla completa con overlay semitransparente
- Ideal para: login, operaciones sobre contenido existente
- Fondo con blur effect

### 📦 `inline`
- Contenedor relativo (no fullscreen)
- Ideal para: secciones específicas, tablas, cards
- Más compacto

---

## 🧩 Hook: useLoader

Para simplificar el manejo de loaders en operaciones asíncronas:

```javascript
import useLoader from './hooks/useLoader';

function MyComponent() {
  const { isLoading, message, withLoader } = useLoader();

  const handleSave = withLoader(
    async () => {
      await api.saveData(data);
      toast.success('Guardado');
    },
    'Guardando datos...'
  );

  return (
    <>
      <Button onClick={handleSave}>Guardar</Button>
      <Loader show={isLoading} message={message} type="overlay" />
    </>
  );
}
```

**Beneficios del hook:**
- ✅ Manejo automático de `isLoading`
- ✅ Duración mínima garantizada (UX)
- ✅ Manejo de errores
- ✅ Código más limpio

---

## 🎨 Mensajes Automáticos

Si no pasas `message` prop, el loader rotará entre estos mensajes cada 2.5s:

1. "Cargando información..."
2. "Preparando tu panel..."
3. "Validando sesión..."
4. "Configurando sistema..."

---

## 🎯 Casos de Uso Implementados

### ✅ App.jsx - Validación de Sesión
```jsx
function AppRoutes() {
  const { loading } = useAuth();

  if (loading) {
    return <Loader show={true} message="Validando sesión..." />;
  }

  return <Routes>...</Routes>;
}
```

### ✅ LoginPage.jsx - Autenticación
```jsx
<Loader 
  show={loading} 
  message={
    selectedRole === ROLES.ADMINISTRADOR 
      ? 'Verificando credenciales de administrador...'
      : 'Autenticando vendedor...'
  }
  type="overlay"
/>
```

### 💡 Ejemplo: Descarga de Excel
```jsx
const handleExport = async () => {
  setExporting(true);
  await exportToExcel(data);
  setExporting(false);
};

<Loader 
  show={exporting} 
  message="Generando archivo Excel..."
  type="overlay"
/>
```

---

## 🎨 Personalización de Animaciones

El loader incluye múltiples animaciones sincronizadas:

| Elemento | Animación | Duración |
|----------|-----------|----------|
| Logo | Float up/down | 3s infinite |
| Glow | Pulse scale | 2s infinite |
| Progress Bar | Slide left-right | 1.5s infinite |
| Dots | Bounce staggered | 1.4s infinite |
| Message Text | Fade in/out | 2.5s infinite |

### CSS Variables utilizadas
```css
--color-primary: #2563EB
--bg-primary: #0F172A
--bg-secondary: #1E293B
--text-primary: #F1F5F9
--text-secondary: #CBD5E1
```

---

## ♿ Accesibilidad

```css
@media (prefers-reduced-motion: reduce) {
  /* Desactiva todas las animaciones */
}
```

El loader respeta las preferencias del usuario sobre movimiento reducido.

---

## 📱 Responsive

### Desktop
- Logo: 120px
- Texto: 2.5rem
- Barra: 280px

### Mobile (< 640px)
- Logo: 100px
- Texto: 2rem
- Barra: 240px

---

## 🔧 Troubleshooting

### El loader no desaparece
```javascript
// ❌ Mal - cambio inmediato
setLoading(false);

// ✅ Bien - esperar operación
await operation();
setLoading(false);
```

### Parpadeo rápido
```javascript
// Establecer duración mínima
const MIN_DURATION = 800;
const start = Date.now();

await operation();

const elapsed = Date.now() - start;
if (elapsed < MIN_DURATION) {
  await new Promise(r => setTimeout(r, MIN_DURATION - elapsed));
}

setLoading(false);
```

### Z-index conflicts
El loader usa `z-index: 9999`. Si hay conflictos:
```css
.loaderContainer {
  z-index: 9999 !important;
}
```

---

## 🎯 Mejores Prácticas

### ✅ DO
```javascript
// Mensajes descriptivos
<Loader show={loading} message="Guardando venta..." />

// Tipo apropiado
<Loader type="overlay" /> // Para operaciones
<Loader type="splash" />  // Para carga inicial
<Loader type="inline" />  // Para secciones

// Duración mínima
await delay(800);
```

### ❌ DON'T
```javascript
// Mensajes genéricos
<Loader message="Cargando..." /> // Poco informativo

// Loaders múltiples simultáneos
<Loader show={loading1} />
<Loader show={loading2} /> // Conflicto visual

// Sin control de duración
setLoading(false); // Parpadeo si es muy rápido
```

---

## 📊 Performance

- **Peso**: ~15KB (JSX + CSS)
- **Render**: < 16ms
- **Animaciones**: GPU accelerated
- **Optimizado**: `will-change`, `transform`

---

## 🚀 Roadmap

- [ ] Skeleton loaders para listas
- [ ] Progress bar con porcentaje real
- [ ] Temas light/dark automáticos
- [ ] Animaciones adicionales (spinner, pulse)

---

## 👥 Créditos

**Diseño**: Sistema de diseño UESG  
**Desarrollo**: Equipo Frontend  
**Fecha**: Enero 2026

---

## 📄 Licencia

Propiedad de UESG - Uso interno
