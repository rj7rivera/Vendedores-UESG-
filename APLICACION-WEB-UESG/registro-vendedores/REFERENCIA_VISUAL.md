# 📸 Referencia Visual - Sistema de Login

## 🎨 Estilos y Colores Usados

### Paleta de Colores Principal

```css
/* Del design-system.css existente */
--color-primary: #2563EB          /* Azul principal */
--color-primary-light: #3B82F6    /* Azul claro */
--bg-primary: #0F172A             /* Fondo oscuro principal */
--bg-surface: #1E293B             /* Fondo de cards */
--bg-elevated: #2D3B52            /* Fondo hover */
--text-primary: #F1F5F9           /* Texto principal */
--text-secondary: #CBD5E1         /* Texto secundario */
--border-color: #334155           /* Bordes */
```

### Gradiente de Fondo

```css
background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
```

### Sombras

```css
box-shadow: var(--shadow-xl);
box-shadow: 0 0 20px rgba(37, 99, 235, 0.3); /* Glow azul */
```

---

## 🧩 Componentes Reutilizados

### Icon (ya existente en tu proyecto)

```jsx
import { Icon } from '../components/common';

<Icon name="lock" size={36} />
<Icon name="mail" size={20} />
<Icon name="user" size={20} />
<Icon name="eye" size={18} />
<Icon name="eye-off" size={18} />
<Icon name="log-in" size={20} />
<Icon name="arrow-left" size={16} />
```

### Button (ya existente en tu proyecto)

```jsx
import { Button } from "../components/common";

<Button
  type="submit"
  variant="primary"
  fullWidth
  disabled={!isFormValid() || loading}
>
  <Icon name="log-in" size={20} />
  Entrar
</Button>;
```

---

## 📐 Estructura del Layout

### Container Principal

```jsx
<div className={styles["login-container"]}>
  {/* Fondo con gradiente + glow animado */}
</div>
```

### Card de Login

```jsx
<div className={styles["login-card"]}>
  {/* Header */}
  <div className={styles["login-header"]}>
    <div className={styles["login-logo"]}>
      <Icon name="lock" size={36} />
    </div>
    <h1>Iniciar sesión</h1>
    <p>Ingresa tus credenciales para continuar</p>
  </div>

  {/* Selector de rol */}
  <div className={styles["role-badge-container"]}>
    {/* Badges de Admin/Vendedor */}
  </div>

  {/* Formulario */}
  <form className={styles["login-form"]}>{/* Inputs según rol */}</form>

  {/* Hint de demo */}
  <div className={styles["demo-hint"]}>{/* Credenciales demo */}</div>
</div>
```

---

## 🎭 Estados del Formulario

### Estado Normal

```jsx
const [email, setEmail] = useState("");
const [password, setPassword] = useState("");
const [loading, setLoading] = useState(false);
const [error, setError] = useState("");
```

### Estado Loading

```jsx
{
  loading ? (
    <>
      <span className={styles["spinner"]}></span>
      Ingresando...
    </>
  ) : (
    <>
      <Icon name="log-in" size={20} />
      Entrar
    </>
  );
}
```

### Estado Error

```jsx
{
  error && (
    <div className={styles["error-message"]}>
      <Icon name="alert-circle" size={16} />
      {error}
    </div>
  );
}
```

---

## 🔐 Flujo de Autenticación (Código)

### 1. Submit del formulario

```jsx
const handleSubmit = async (e) => {
  e.preventDefault();

  if (!isFormValid()) {
    setError("Por favor completa todos los campos obligatorios");
    return;
  }

  setLoading(true);
  setError("");

  try {
    let result;

    if (selectedRole === ROLES.ADMINISTRADOR) {
      result = await loginAdmin(email, password);
    } else {
      result = await loginVendedor(vendedorId, pin);
    }

    if (result.success) {
      login(result.data);
      navigate(targetPath, { replace: true });
    } else {
      setError(result.error);
    }
  } catch {
    setError("Error de conexión. Intenta nuevamente.");
  } finally {
    setLoading(false);
  }
};
```

### 2. Servicio de autenticación (Mock)

```javascript
export const loginAdmin = async (email, password) => {
  await new Promise((resolve) => setTimeout(resolve, 800));

  if (
    email === ADMIN_CREDENTIALS.email &&
    password === ADMIN_CREDENTIALS.password
  ) {
    return {
      success: true,
      data: {
        rol: ROLES.ADMINISTRADOR,
        email: email,
        nombre: "Administrador",
        token: generateMockToken(),
      },
    };
  }

  return {
    success: false,
    error: "Credenciales inválidas",
  };
};
```

### 3. Guardar en contexto

```javascript
const login = (userData) => {
  const authData = {
    rol: userData.rol,
    token: userData.token,
    email: userData.email || null,
    nombre: userData.nombre || null,
    timestamp: new Date().toISOString(),
  };

  setUser(authData);
  storageService.saveAuth(authData);
};
```

---

## 🎬 Animaciones Implementadas

### Fade In Up (Entrada de card)

```css
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.login-card {
  animation: fadeInUp 0.5s ease-out;
}
```

### Shake (Error)

```css
@keyframes shake {
  0%,
  100% {
    transform: translateX(0);
  }
  25% {
    transform: translateX(-8px);
  }
  75% {
    transform: translateX(8px);
  }
}

.login-form.shake {
  animation: shake 0.4s ease-in-out;
}
```

### Pulse (Glow de fondo)

```css
@keyframes pulse {
  0%,
  100% {
    opacity: 0.5;
    transform: translate(-50%, -50%) scale(1);
  }
  50% {
    opacity: 0.8;
    transform: translate(-50%, -50%) scale(1.1);
  }
}
```

### Spinner (Loading)

```css
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.spinner {
  display: inline-block;
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}
```

---

## 🎯 Inputs con Iconos

### Estructura HTML

```jsx
<div className={styles["input-wrapper"]}>
  <Icon name="mail" size={20} className={styles["input-icon"]} />
  <input
    type="email"
    className={styles["form-input"]}
    placeholder="admin@demo.com"
    value={email}
    onChange={(e) => setEmail(e.target.value)}
  />
</div>
```

### Estilos CSS

```css
.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.input-icon {
  position: absolute;
  left: 1rem;
  color: var(--text-muted);
  pointer-events: none;
  transition: color var(--transition-base);
}

.form-input {
  width: 100%;
  padding: 0.875rem 1rem 0.875rem 3rem; /* padding-left para el icono */
  background: var(--bg-primary);
  border: 2px solid var(--border-color);
  border-radius: var(--radius-md);
  color: var(--text-primary);
  transition: all var(--transition-base);
}

.form-input:focus {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1), var(--shadow-glow);
}
```

---

## 🔄 Toggle Password

### Código

```jsx
const [showPassword, setShowPassword] = useState(false);

<div className={styles["input-wrapper"]}>
  <Icon name="lock" size={20} className={styles["input-icon"]} />
  <input
    type={showPassword ? "text" : "password"}
    placeholder="••••••"
    value={password}
    onChange={(e) => setPassword(e.target.value)}
  />
  <button
    type="button"
    className={styles["password-toggle"]}
    onClick={() => setShowPassword(!showPassword)}
  >
    <Icon name={showPassword ? "eye-off" : "eye"} size={18} />
  </button>
</div>;
```

### Estilos

```css
.password-toggle {
  position: absolute;
  right: 1rem;
  background: none;
  border: none;
  color: var(--text-muted);
  cursor: pointer;
  transition: color var(--transition-base);
}

.password-toggle:hover {
  color: var(--text-primary);
}
```

---

## 🏷️ Role Badges (Chips)

### Código

```jsx
<div className={styles["role-badge-container"]}>
  <button
    type="button"
    className={`${styles["role-badge"]} ${
      selectedRole === ROLES.ADMINISTRADOR ? styles.active : ""
    }`}
    onClick={() => handleRoleChange(ROLES.ADMINISTRADOR)}
  >
    <Icon name="shield" size={16} />
    Administrador
  </button>
  <button
    type="button"
    className={`${styles["role-badge"]} ${
      selectedRole === ROLES.VENDEDOR ? styles.active : ""
    }`}
    onClick={() => handleRoleChange(ROLES.VENDEDOR)}
  >
    <Icon name="user" size={16} />
    Vendedor
  </button>
</div>
```

### Estilos

```css
.role-badge-container {
  display: flex;
  gap: 0.5rem;
  padding: 0.375rem;
  background: var(--bg-elevated);
  border-radius: var(--radius-lg);
}

.role-badge {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.625rem 1rem;
  background: transparent;
  border: none;
  border-radius: var(--radius-md);
  color: var(--text-secondary);
  transition: all var(--transition-base);
}

.role-badge.active {
  background: linear-gradient(
    135deg,
    rgba(37, 99, 235, 0.2),
    rgba(37, 99, 235, 0.1)
  );
  color: var(--color-primary-light);
  box-shadow: 0 0 15px rgba(37, 99, 235, 0.2);
}
```

---

## 📱 Responsive Breakpoints

### Mobile (<640px)

```css
@media (max-width: 640px) {
  .login-container {
    padding: 1rem;
  }

  .login-card {
    padding: 2rem 1.5rem;
  }

  .login-title {
    font-size: var(--font-h3);
  }

  .role-badge-container {
    flex-direction: column;
  }

  .form-links {
    flex-direction: column;
    gap: 0.75rem;
  }
}
```

---

## 🔗 Integración con Rutas

### App.jsx

```jsx
import { LoginPage } from "./pages/LoginPage";

<Routes>
  <Route path="/" element={<WelcomePage />} />
  <Route path="/login" element={<LoginPage />} />

  <Route
    path="/admin/dashboard"
    element={
      <ProtectedRoute requiredRole={ROLES.ADMINISTRADOR}>
        <AdminDashboard />
      </ProtectedRoute>
    }
  />
</Routes>;
```

### Redirección desde WelcomePage

```jsx
const handleRoleSelect = (role) => {
  navigate("/login", { state: { role } });
};
```

### Recibir estado en LoginPage

```jsx
const location = useLocation();
const preselectedRole = location.state?.role || null;
```

---

## ✨ Detalles Finos

### Detección CapsLock

```jsx
const [capsLockOn, setCapsLockOn] = useState(false);

const handleKeyDown = (e) => {
  if (e.getModifierState && e.getModifierState("CapsLock")) {
    setCapsLockOn(true);
  } else {
    setCapsLockOn(false);
  }
};

<input onKeyDown={handleKeyDown} />;

{
  capsLockOn && (
    <div className={styles["caps-warning"]}>
      <Icon name="alert-circle" size={14} />
      Mayúsculas activadas
    </div>
  );
}
```

### Limpiar error al escribir

```jsx
useEffect(() => {
  setError("");
}, [email, password, vendedorId, pin, selectedRole]);
```

### Validación en tiempo real

```jsx
const isFormValid = () => {
  if (selectedRole === ROLES.ADMINISTRADOR) {
    return email.trim() !== "" && password.length >= 6;
  } else {
    return vendedorId.trim() !== "";
  }
};

<Button disabled={!isFormValid() || loading}>Entrar</Button>;
```

---

**🎨 Sistema de Login con diseño premium completamente implementado**

Todos estos elementos trabajan juntos para crear una experiencia de usuario profesional y pulida.
