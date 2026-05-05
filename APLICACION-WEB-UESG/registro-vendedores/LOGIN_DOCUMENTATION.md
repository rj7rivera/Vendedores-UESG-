# 🎯 Sistema de Login Premium - Registros App

## ✅ Archivos Creados

### 1. **LoginPage.jsx** - Componente principal de login

- ✅ Diseño premium con estilo dark
- ✅ Selector de rol (Administrador/Vendedor)
- ✅ Formularios específicos por rol
- ✅ Validaciones en tiempo real
- ✅ Detección de CapsLock
- ✅ Loading states y animaciones
- ✅ Manejo de errores elegante
- ✅ Toggle show/hide password
- ✅ Responsive completo

### 2. **LoginPage.module.css** - Estilos premium

- ✅ Gradientes oscuros con glow azul
- ✅ Animaciones suaves (fade, slide, shake)
- ✅ Focus glow en inputs
- ✅ Microinteracciones
- ✅ Responsive mobile/tablet/desktop

### 3. **authService.js** - Servicio de autenticación

- ✅ Mock de login admin y vendedor
- ✅ Validaciones de credenciales
- ✅ Estructura lista para API real
- ✅ Código comentado para integración backend

### 4. **AuthContext.jsx** - Contexto mejorado

- ✅ Método `login()` mejorado con todos los datos
- ✅ Método `loginLegacy()` para compatibilidad
- ✅ Persistencia en localStorage
- ✅ Validaciones de rol

### 5. **.env** y **.env.example** - Configuración

- ✅ Variables de entorno para API
- ✅ Preparado para desarrollo y producción

---

## 🔄 Flujo de Autenticación

### Opción A: Flujo Recomendado (Implementado)

```
1. Usuario ingresa a "/" → WelcomePage
2. Selecciona rol → Redirige a "/login" con rol preseleccionado
3. Login → Completa formulario según rol
4. Autenticación exitosa → Redirige a dashboard correspondiente
   - Admin → /admin/dashboard
   - Vendedor → /vendedor/nueva-venta
```

### Opción B: Login Directo

```
1. Usuario ingresa directo a "/login"
2. Selecciona rol manualmente en la pantalla de login
3. Completa formulario
4. Redirige a dashboard
```

---

## 🎨 Características Visuales

### Estilos Dark Premium

- Fondo gradiente: `#1E293B` → `#0F172A`
- Glow azul animado
- Cards con `backdrop-filter: blur()`
- Sombras suaves y profundas
- Bordes redondeados consistentes

### Animaciones

- **fadeInUp**: Al cargar la página
- **shake**: En error de credenciales
- **pulse**: Glow de fondo
- **fadeIn**: Mensajes de error/warning

### Estados Interactivos

- Hover en cards y botones
- Focus glow en inputs (azul)
- Transiciones suaves (250ms)
- Loading spinner en botón submit

---

## 🔐 Credenciales Demo

### Administrador

```
Email: admin@demo.com
Password: 123456
```

### Vendedor

```
ID: Cualquier vendedor del sistema
PIN: Opcional (dejar vacío)
```

---

## 📱 Responsive

### Desktop (>640px)

- Card centrada de 440px
- Layout de 2 columnas para badges
- Spacing completo

### Mobile (<640px)

- Card adaptativa
- Badges en columna
- Links apilados
- Padding reducido

---

## 🚀 Cómo Usar

### 1. Importar en tu app

Ya está integrado en `App.jsx`:

```jsx
import { LoginPage } from "./pages/LoginPage";

<Route path="/login" element={<LoginPage />} />;
```

### 2. Desde WelcomePage

El flujo ya está conectado. Al seleccionar rol se redirige automáticamente.

### 3. Acceso directo

Navegar a `/login` funciona independientemente.

### 4. Cerrar sesión

Usa el contexto de Auth:

```jsx
const { logout } = useAuth();

const handleLogout = () => {
  logout();
  navigate("/");
};
```

---

## 🔌 Integración con Backend

### Paso 1: Descomentar código en authService.js

El archivo ya tiene preparado el código para API real (actualmente comentado).

### Paso 2: Configurar endpoints

Actualiza `.env`:

```env
VITE_API_URL=https://tu-api.com
```

### Paso 3: Endpoints esperados

#### POST /auth/admin/login

```json
// Request
{
  "email": "admin@demo.com",
  "password": "123456"
}

// Response
{
  "success": true,
  "data": {
    "token": "jwt_token_here",
    "rol": "ADMINISTRADOR",
    "email": "admin@demo.com",
    "nombre": "Admin"
  }
}
```

#### POST /auth/vendedor/login

```json
// Request
{
  "vendedorId": "V002",
  "pin": "1234"
}

// Response
{
  "success": true,
  "data": {
    "token": "jwt_token_here",
    "rol": "VENDEDOR",
    "vendedorId": "V002",
    "nombre": "Ana",
    "apellidos": "García"
  }
}
```

#### GET /vendedores

```json
// Response
[
  {
    "id": "V001",
    "nombres": "Juan",
    "apellidos": "Pérez",
    "estado": true
  }
]
```

---

## 🛡️ Validaciones Implementadas

### Admin

- ✅ Email válido (formato)
- ✅ Password mínimo 6 caracteres
- ✅ Campos requeridos

### Vendedor

- ✅ ID obligatorio
- ✅ PIN opcional (si está configurado)
- ✅ Verificar vendedor activo

### Seguridad

- ✅ Token guardado en localStorage
- ✅ Validación de rol en rutas protegidas
- ✅ Sesión persistente al recargar
- ✅ Logout limpia todo el storage

---

## 📋 Checklist de Testing

- [ ] Login admin con credenciales correctas
- [ ] Login admin con credenciales incorrectas
- [ ] Login vendedor con ID válido
- [ ] Login vendedor con ID inválido
- [ ] Cambiar entre roles en login
- [ ] Detección de CapsLock
- [ ] Toggle show/hide password
- [ ] Validación de email
- [ ] Validación de campos requeridos
- [ ] Loading state al submit
- [ ] Animación shake en error
- [ ] Redirección correcta por rol
- [ ] Persistencia de sesión (recargar página)
- [ ] Logout y limpieza de sesión
- [ ] Responsive en móvil
- [ ] Accesibilidad con teclado (Tab, Enter)

---

## 🎯 Próximos Pasos Opcionales

### Mejoras Adicionales

1. **Recuperación de contraseña**

   - Modal o página dedicada
   - Envío de email con token

2. **Autenticación 2FA**

   - SMS o email con código
   - Aplicación authenticator

3. **Recordar sesión**

   - Checkbox "Mantener sesión"
   - Token de refresh

4. **Intentos limitados**

   - Bloqueo temporal tras X intentos
   - CAPTCHA después de 3 intentos

5. **Logs de acceso**
   - Registro de intentos de login
   - Histórico de sesiones

---

## 🐛 Troubleshooting

### Error: "useAuth debe usarse dentro de AuthProvider"

**Solución**: Asegúrate que AuthProvider envuelve tu app en App.jsx

### Login no redirige

**Solución**: Verifica que las rutas protegidas estén configuradas correctamente

### Sesión no persiste

**Solución**: Revisa que storageService.saveAuth() se llama correctamente

### Estilos no se aplican

**Solución**: Verifica que importaste LoginPage.module.css

---

## 📞 Soporte

Si tienes dudas o necesitas ayuda:

1. Revisa esta documentación
2. Verifica la consola del navegador
3. Revisa los archivos de ejemplo

---

**✅ Sistema de Login implementado y listo para usar**

Desarrollado con ❤️ siguiendo el estilo premium de Registros App
