# 🚀 INICIO RÁPIDO - Sistema de Login

## ✅ ¿Qué se instaló?

Se creó un sistema de login completo y premium para tu app "Registros App":

### Archivos Nuevos:

```
src/
├── pages/
│   ├── LoginPage.jsx          ✅ Componente de login
│   └── LoginPage.module.css   ✅ Estilos premium
├── services/
│   └── authService.js         ✅ Servicio de autenticación
└── contexts/
    └── AuthContext.jsx        ✅ Mejorado con login completo

.env                           ✅ Variables de entorno
.env.example                   ✅ Ejemplo de configuración

LOGIN_DOCUMENTATION.md         📚 Documentación completa
EJEMPLO_LOGOUT.jsx            📚 Ejemplos de logout
INICIO_RAPIDO.md              📚 Esta guía
```

### Archivos Modificados:

```
src/
├── App.jsx                    ✅ Ruta /login agregada
└── pages/
    └── WelcomePage.jsx        ✅ Flujo a login agregado
```

---

## 🎯 Paso 1: Prueba el Login

### Inicia tu servidor de desarrollo:

```bash
npm run dev
```

### Navega a tu app:

```
http://localhost:5173
```

### Flujo de prueba:

1. Verás la pantalla de bienvenida (WelcomePage)
2. Selecciona **"Administrador"**
3. Serás redirigido a `/login`
4. Usa estas credenciales:
   ```
   Email: admin@demo.com
   Password: 123456
   ```
5. Presiona **"Entrar"**
6. ✅ Deberías ser redirigido a `/admin/dashboard`

### Para probar Vendedor:

1. En WelcomePage, selecciona **"Vendedor"**
2. Selecciona cualquier ID de vendedor
3. Presiona continuar
4. En el login, completa (el PIN es opcional)
5. ✅ Serás redirigido a `/vendedor/nueva-venta`

---

## 🎨 Características Implementadas

### ✅ UI/UX Premium

- Diseño dark con gradiente oscuro
- Glow azul animado
- Cards con sombras suaves
- Animaciones profesionales
- Focus states elegantes
- Responsive completo

### ✅ Funcionalidad

- Login para Admin (email + password)
- Login para Vendedor (ID + PIN opcional)
- Validaciones en tiempo real
- Detección de CapsLock
- Loading states
- Manejo de errores
- Toggle show/hide password
- Persistencia de sesión

### ✅ Seguridad

- Token guardado en localStorage
- Rutas protegidas por rol
- Validación de credenciales
- Sesión persistente al recargar

---

## 🔐 Credenciales Demo

### Administrador

```
Email: admin@demo.com
Password: 123456
```

### Vendedor

```
ID: Cualquier vendedor activo
PIN: Dejar vacío (opcional)
```

---

## 🛠️ Paso 2: Agregar Botón de Logout

Abre cualquiera de tus dashboards y agrega un botón de logout.

### Ejemplo rápido:

```jsx
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { Button, Icon } from "../components/common";

// En tu componente de Dashboard:
const { logout } = useAuth();
const navigate = useNavigate();

const handleLogout = () => {
  logout();
  navigate("/");
};

// En tu JSX:
<Button onClick={handleLogout}>
  <Icon name="log-out" size={18} />
  Cerrar sesión
</Button>;
```

Ver archivo `EJEMPLO_LOGOUT.jsx` para más opciones.

---

## 📱 Paso 3: Personalizar (Opcional)

### Cambiar credenciales demo:

Edita `src/services/authService.js`:

```javascript
const ADMIN_CREDENTIALS = {
  email: "tu@email.com",
  password: "tuPassword",
};
```

### Cambiar colores:

Edita `src/design-system.css`:

```css
--color-primary: #2563eb; /* Tu color principal */
```

### Cambiar textos:

Edita `src/pages/LoginPage.jsx`:

```javascript
<h1 className={styles["login-title"]}>Tu Título</h1>
```

---

## 🔌 Paso 4: Conectar a API Real (Cuando esté lista)

### 1. Configura tu URL de API:

Edita `.env`:

```env
VITE_API_URL=https://tu-api.com
```

### 2. Descomenta código en authService.js:

El archivo `src/services/authService.js` ya tiene el código preparado para API real.
Busca el comentario grande que dice:

```javascript
/*
Función para preparar integración con API real
Descomentar cuando el backend esté listo
*/
```

### 3. Endpoints esperados:

- `POST /auth/admin/login` - Login de administrador
- `POST /auth/vendedor/login` - Login de vendedor
- `GET /vendedores` - Lista de vendedores

Ver `LOGIN_DOCUMENTATION.md` para detalles de los endpoints.

---

## ✅ Checklist de Verificación

- [ ] Login admin funciona
- [ ] Login vendedor funciona
- [ ] Redirección correcta por rol
- [ ] Sesión persiste al recargar
- [ ] Logout funciona y limpia sesión
- [ ] Rutas protegidas funcionan
- [ ] Diseño se ve bien en móvil
- [ ] Validaciones funcionan

---

## 🐛 ¿Problemas?

### Login no redirige:

- Verifica que las rutas estén correctas en App.jsx
- Checa la consola del navegador por errores

### Estilos no se ven:

- Verifica que importaste el archivo CSS Module
- Recarga con Ctrl+Shift+R (limpia caché)

### Sesión no persiste:

- Abre DevTools → Application → Local Storage
- Verifica que existe la key 'registros_app_auth'

---

## 📚 Documentación Completa

Para más detalles, consulta:

- **LOGIN_DOCUMENTATION.md** - Documentación técnica completa
- **EJEMPLO_LOGOUT.jsx** - Ejemplos de implementación de logout
- **Código fuente** - Todo está bien comentado

---

## 🎉 ¡Listo!

Tu sistema de login está **100% funcional** y listo para usar.

**Próximos pasos sugeridos:**

1. ✅ Prueba todas las funcionalidades
2. ✅ Agrega botón de logout a tus dashboards
3. ✅ Personaliza colores/textos si lo deseas
4. ✅ Cuando tengas backend, conecta la API

---

**Desarrollado con ❤️ siguiendo el estilo premium de Registros App**

¿Preguntas? Revisa LOGIN_DOCUMENTATION.md o el código fuente comentado.
