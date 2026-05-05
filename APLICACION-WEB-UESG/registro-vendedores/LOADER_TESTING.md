# 🧪 Guía de Pruebas - Loader Profesional

## ✅ Checklist de Testing

### 1️⃣ Prueba de Inicio de Aplicación

**Objetivo:** Verificar que el loader aparece al iniciar la app mientras valida la sesión.

**Pasos:**
1. Cerrar sesión si estás logueado
2. Recargar la página (F5)
3. Observar el loader durante 1.2 segundos

**Resultado Esperado:**
- ✅ Loader con tipo "splash" aparece
- ✅ Mensaje: "Validando sesión..."
- ✅ Logo animado visible
- ✅ Barra de progreso deslizante
- ✅ Transición suave (fade in/out)
- ✅ Duración: ~1200ms

---

### 2️⃣ Prueba de Login - Administrador

**Pasos:**
1. Ir a `/login`
2. Seleccionar "Administrador"
3. Ingresar: `admin@demo.com` / `123456`
4. Click en "Ingresar"

**Resultado Esperado:**
- ✅ Loader tipo "overlay" aparece sobre el formulario
- ✅ Mensaje: "Verificando credenciales de administrador..."
- ✅ Formulario queda detrás del overlay
- ✅ Loader desaparece al completar
- ✅ Redirige a `/admin/dashboard`

---

### 3️⃣ Prueba de Login - Vendedor

**Pasos:**
1. Ir a `/login`
2. Seleccionar "Vendedor"
3. Elegir cualquier vendedor del dropdown
4. Click en "Ingresar"

**Resultado Esperado:**
- ✅ Loader tipo "overlay" aparece
- ✅ Mensaje: "Autenticando vendedor..."
- ✅ Duración apropiada (no parpadeo)
- ✅ Redirige a `/vendedor/nueva-venta`

---

### 4️⃣ Prueba de Mensajes Rotativos

**Objetivo:** Verificar que los mensajes rotan automáticamente.

**Pasos:**
1. Modificar `AuthContext.jsx` temporalmente:
```javascript
// Cambiar de 1200ms a 10000ms (10 segundos)
await new Promise(resolve => setTimeout(resolve, 10000));
```
2. Recargar la app
3. Observar el loader durante 10 segundos

**Resultado Esperado:**
- ✅ Mensaje cambia cada 2.5s:
  1. "Cargando información..."
  2. "Preparando tu panel..."
  3. "Validando sesión..."
  4. "Configurando sistema..."
- ✅ Transición suave entre mensajes

**⚠️ Importante:** Revertir cambio después de la prueba.

---

### 5️⃣ Prueba Responsive - Mobile

**Pasos:**
1. Abrir DevTools (F12)
2. Activar vista móvil (Ctrl + Shift + M)
3. Probar resoluciones:
   - iPhone SE (375px)
   - iPhone 12 Pro (390px)
   - Tablet (768px)
4. Recargar app para ver loader

**Resultado Esperado:**
- ✅ Logo se adapta (100px en móvil)
- ✅ Texto legible y proporcionado
- ✅ Barra de progreso ajustada (240px)
- ✅ Sin scroll horizontal
- ✅ Espaciado correcto

---

### 6️⃣ Prueba de Accesibilidad

**Pasos:**
1. En el navegador, ir a Configuración del Sistema
2. Activar "Reducir movimiento" / "Prefers reduced motion"
3. Recargar la app

**Resultado Esperado:**
- ✅ Animaciones desactivadas
- ✅ Loader sigue siendo funcional
- ✅ Sin mareos visuales
- ✅ Transiciones básicas funcionan

---

### 7️⃣ Prueba de Performance

**Objetivo:** Verificar que el loader no afecta el rendimiento.

**Pasos:**
1. Abrir DevTools > Performance
2. Iniciar grabación
3. Recargar app (con loader)
4. Detener grabación
5. Analizar resultados

**Resultado Esperado:**
- ✅ FPS: > 50fps constante
- ✅ Tiempo de render: < 16ms
- ✅ No hay bloqueos del main thread
- ✅ Memory leak: No aumenta después de cerrar

---

### 8️⃣ Prueba de Tipos de Loader

**Opción A: Usando LoaderDemoPage**

**Pasos:**
1. Crear ruta temporal en `App.jsx`:
```jsx
<Route path="/loader-demo" element={<LoaderDemoPage />} />
```
2. Ir a `/loader-demo`
3. Probar cada botón:
   - Splash Loader
   - Overlay Loader
   - Inline Loader

**Resultado Esperado:**
- ✅ Cada tipo se ve distinto
- ✅ Animaciones fluidas
- ✅ Mensajes correctos
- ✅ Desaparece después de 3s

**Opción B: Manual en Código**

Agregar temporalmente en cualquier página:
```jsx
const [testLoader, setTestLoader] = useState(false);

<Button onClick={() => {
  setTestLoader(true);
  setTimeout(() => setTestLoader(false), 3000);
}}>
  Test Loader
</Button>

<Loader show={testLoader} message="Probando..." type="overlay" />
```

---

### 9️⃣ Prueba de Integración - Hook useLoader

**Pasos:**
1. Crear componente de prueba:
```jsx
import useLoader from './hooks/useLoader';

function TestComponent() {
  const { isLoading, withLoader } = useLoader();

  const handleTest = withLoader(
    async () => {
      await new Promise(r => setTimeout(r, 2000));
      alert('Completado');
    },
    'Procesando prueba...'
  );

  return (
    <>
      <button onClick={handleTest}>Probar Hook</button>
      <Loader show={isLoading} type="overlay" />
    </>
  );
}
```
2. Ejecutar el test

**Resultado Esperado:**
- ✅ Loader aparece automáticamente
- ✅ Duración mínima respetada (>800ms)
- ✅ Alert se muestra al finalizar
- ✅ Loader desaparece correctamente

---

### 🔟 Prueba de Casos Extremos

#### Caso 1: Operación muy rápida (< 100ms)
```javascript
const handleFast = async () => {
  setLoading(true);
  await new Promise(r => setTimeout(r, 50)); // 50ms
  setLoading(false);
};
```
**Esperado:** Loader podría parpadear (usar hook useLoader para evitarlo)

#### Caso 2: Operación muy lenta (> 10s)
```javascript
await new Promise(r => setTimeout(r, 15000)); // 15s
```
**Esperado:** 
- ✅ Mensajes rotan varias veces
- ✅ Usuario no se impaciente (mensajes informativos)

#### Caso 3: Error durante carga
```javascript
try {
  setLoading(true);
  throw new Error('Test error');
} catch (error) {
  setLoading(false); // IMPORTANTE: Ocultar loader
  toast.error('Error');
}
```
**Esperado:** 
- ✅ Loader se oculta en el catch
- ✅ Usuario ve mensaje de error

---

## 🎯 Criterios de Aceptación

### Visuales
- [ ] Logo se ve claro y centrado
- [ ] Animaciones son fluidas (60fps)
- [ ] Colores coinciden con el proyecto
- [ ] Tipografía es legible
- [ ] Responsive funciona en todos los tamaños

### Funcionales
- [ ] Aparece al validar sesión
- [ ] Aparece al hacer login
- [ ] Mensajes personalizados funcionan
- [ ] Mensajes rotativos funcionan
- [ ] Loader desaparece correctamente
- [ ] No hay errores en consola

### Performance
- [ ] No afecta FPS
- [ ] No causa memory leaks
- [ ] Render time < 16ms
- [ ] Tamaño razonable (~18KB)

### Accesibilidad
- [ ] Respeta prefers-reduced-motion
- [ ] Contraste de texto adecuado
- [ ] No causa mareos
- [ ] Funciona sin JavaScript (graceful degradation)

---

## 🐛 Bugs Conocidos

**Ninguno reportado hasta el momento.** ✅

Si encuentras algún problema:
1. Anotar pasos para reproducir
2. Screenshot o video
3. Navegador y versión
4. Consola de errores
5. Reportar al equipo

---

## 📊 Resultados Esperados

Al completar todas las pruebas, deberías ver:

✅ **100% de pruebas pasadas**  
✅ **0 errores en consola**  
✅ **0 warnings de React**  
✅ **Performance óptimo**  
✅ **UX profesional y pulida**  

---

## 🚀 Comandos de Desarrollo

### Ejecutar en modo desarrollo
```bash
npm run dev
```

### Ver en el navegador
```
http://localhost:5173
```

### Limpiar caché si hay problemas
```bash
# Eliminar node_modules y reinstalar
rm -rf node_modules package-lock.json
npm install

# Limpiar caché de Vite
npm run dev -- --force
```

---

## 📝 Notas de Testing

### Navegadores Recomendados
- ✅ Chrome/Edge (latest)
- ✅ Firefox (latest)
- ✅ Safari (latest)
- ⚠️ Internet Explorer: No soportado

### Dispositivos Recomendados
- 💻 Desktop: 1920x1080
- 📱 Mobile: iPhone 12/13
- 📱 Android: Pixel 5
- 📱 Tablet: iPad Pro

---

## ✅ Aprobación Final

**Tester:** _____________  
**Fecha:** _____________  
**Estado:** [ ] Aprobado  [ ] Rechazado  
**Comentarios:** _____________________________________________

---

**Última actualización:** Enero 2026  
**Versión del Loader:** 1.0.0  
**Estado del Testing:** ✅ Listo para ejecutar
