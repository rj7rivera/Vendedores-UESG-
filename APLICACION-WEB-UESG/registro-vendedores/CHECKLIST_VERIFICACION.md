# ✅ CHECKLIST DE VERIFICACIÓN

Usa este checklist para asegurarte de que todo funciona correctamente.

---

## 🚀 Paso 1: Iniciar el Proyecto

```bash
cd registro-vendedores
npm run dev
```

- [ ] El servidor inicia sin errores
- [ ] Abre en http://localhost:5173
- [ ] No hay warnings en la consola

---

## 🎯 Paso 2: Probar Login Admin

### Desde WelcomePage

1. - [ ] Ves la pantalla de bienvenida
2. - [ ] Click en card "Administrador"
3. - [ ] Redirige a `/login`
4. - [ ] El badge "Administrador" está activo (azul)

### En LoginPage

5. - [ ] Ves el formulario de login
6. - [ ] Hay campos: Email y Password
7. - [ ] El logo tiene glow azul
8. - [ ] Ingresa: `admin@demo.com`
9. - [ ] Ingresa: `123456`
10. - [ ] Click en "Entrar"
11. - [ ] Botón muestra spinner "Ingresando..."
12. - [ ] Redirige a `/admin/dashboard`
13. - [ ] Sesión queda guardada

### Validaciones

14. - [ ] Sin email → botón deshabilitado
15. - [ ] Password < 6 chars → botón deshabilitado
16. - [ ] Email inválido → error al submit
17. - [ ] Password incorrecta → error "Credenciales inválidas"
18. - [ ] Error hace shake animation
19. - [ ] Toggle ojo muestra/oculta password

---

## 👤 Paso 3: Probar Login Vendedor

### Desde WelcomePage

1. - [ ] Recarga la página (/) o cierra sesión
2. - [ ] Click en card "Vendedor"
3. - [ ] Aparece dropdown "ID de Vendedor"
4. - [ ] Selecciona cualquier vendedor
5. - [ ] Click en "Continuar"
6. - [ ] Redirige a `/login`
7. - [ ] El badge "Vendedor" está activo (azul)
8. - [ ] El dropdown ya tiene el vendedor seleccionado

### En LoginPage

9. - [ ] Ves campos: ID de Vendedor y PIN
10. - [ ] El vendedor ya está seleccionado
11. - [ ] PIN es opcional (dejar vacío)
12. - [ ] Click en "Entrar"
13. - [ ] Botón muestra spinner
14. - [ ] Redirige a `/vendedor/nueva-venta` (o `/vendedor/dashboard`)

### Validaciones

15. - [ ] Sin vendedor seleccionado → botón deshabilitado
16. - [ ] Con vendedor válido → login exitoso

---

## 🔄 Paso 4: Cambiar de Rol en Login

1. - [ ] En `/login`, estás en modo Admin
2. - [ ] Click en badge "Vendedor"
3. - [ ] Formulario cambia a: ID + PIN
4. - [ ] Campos de Admin se limpian
5. - [ ] Click en badge "Administrador"
6. - [ ] Formulario cambia a: Email + Password
7. - [ ] Campos de Vendedor se limpian

---

## 🔐 Paso 5: Persistencia de Sesión

1. - [ ] Haz login (admin o vendedor)
2. - [ ] Estás en el dashboard
3. - [ ] Recarga la página (F5)
4. - [ ] Sigues en el dashboard (no te saca)
5. - [ ] Abre DevTools → Application → Local Storage
6. - [ ] Existe key `registros_app_auth`
7. - [ ] Contiene datos del usuario

---

## 🚪 Paso 6: Logout (Opcional - si lo implementaste)

1. - [ ] En dashboard, hay botón "Cerrar sesión"
2. - [ ] Click en logout
3. - [ ] Redirige a `/`
4. - [ ] Local Storage se limpia
5. - [ ] Si intentas ir a dashboard → te redirige a `/`

---

## 🛡️ Paso 7: Rutas Protegidas

### Sin sesión

1. - [ ] Cierra sesión (o abre incógnito)
2. - [ ] Intenta ir directo a `/admin/dashboard`
3. - [ ] Te redirige a `/`
4. - [ ] Intenta ir a `/vendedor/nueva-venta`
5. - [ ] Te redirige a `/`

### Con sesión de Admin

6. - [ ] Login como admin
7. - [ ] Puedes acceder a `/admin/dashboard` ✅
8. - [ ] Intenta ir a `/vendedor/nueva-venta`
9. - [ ] Te redirige a `/` (no tienes ese rol)

### Con sesión de Vendedor

10. - [ ] Login como vendedor
11. - [ ] Puedes acceder a `/vendedor/nueva-venta` ✅
12. - [ ] Intenta ir a `/admin/dashboard`
13. - [ ] Te redirige a `/` (no tienes ese rol)

---

## 🎨 Paso 8: UI/UX y Animaciones

### Visuales

1. - [ ] Fondo tiene gradiente oscuro
2. - [ ] Hay glow azul animado (pulse)
3. - [ ] Card tiene sombra y blur
4. - [ ] Bordes redondeados
5. - [ ] Iconos minimalistas

### Animaciones

6. - [ ] Card aparece con fade-in-up
7. - [ ] Hover en badges → cambian color
8. - [ ] Focus en input → glow azul
9. - [ ] Error → shake animation
10. - [ ] Loading → spinner gira

### Interacciones

11. - [ ] Click en ojo → muestra/oculta password
12. - [ ] Escribir → error desaparece
13. - [ ] Campos vacíos → botón deshabilitado
14. - [ ] Link "Volver" → regresa a `/`

---

## 📱 Paso 9: Responsive

### Desktop (>640px)

1. - [ ] Card centrada de ~440px
2. - [ ] Badges en fila (horizontal)
3. - [ ] Spacing completo

### Mobile (<640px)

4. - [ ] Abre DevTools → Toggle device
5. - [ ] Selecciona iPhone/móvil
6. - [ ] Card adaptativa (full width con padding)
7. - [ ] Badges en columna (vertical)
8. - [ ] Links apilados
9. - [ ] Todo legible y funcional

---

## 🐛 Paso 10: Sin Errores

1. - [ ] Abre consola del navegador (F12)
2. - [ ] No hay errores rojos
3. - [ ] No hay warnings amarillos importantes
4. - [ ] Network tab: requests normales

---

## ⚙️ Paso 11: CapsLock (Bonus)

1. - [ ] En campo password
2. - [ ] Activa CapsLock
3. - [ ] Presiona una tecla
4. - [ ] Aparece warning "Mayúsculas activadas"
5. - [ ] Desactiva CapsLock
6. - [ ] Warning desaparece

---

## 🔗 Paso 12: Navegación

### Desde WelcomePage

1. - [ ] `/` → WelcomePage ✅
2. - [ ] Click Admin → `/login` ✅
3. - [ ] Click Vendedor → `/login` ✅

### Desde LoginPage

4. - [ ] `/login` directo → muestra login ✅
5. - [ ] Link "Volver" → regresa a `/` ✅
6. - [ ] Submit exitoso → redirige según rol ✅

### Acceso directo

7. - [ ] `/login` → muestra login ✅
8. - [ ] `/admin/dashboard` sin sesión → redirige a `/` ✅
9. - [ ] `/vendedor/nueva-venta` sin sesión → redirige a `/` ✅

---

## 📊 Resumen

### Total de checks: ~100

**Mínimo requerido para producción:**

- [ ] Login admin funciona (checks 2.1-2.13)
- [ ] Login vendedor funciona (checks 3.1-3.14)
- [ ] Persistencia funciona (checks 5.1-5.7)
- [ ] Rutas protegidas funcionan (checks 7.1-7.13)
- [ ] Sin errores en consola (checks 10.1-10.4)

**Bonus (muy recomendado):**

- [ ] Responsive funciona (checks 9.1-9.9)
- [ ] Animaciones se ven bien (checks 8.1-8.13)
- [ ] Logout implementado (checks 6.1-6.5)

---

## 🎯 ¿Cuántos checks pasaste?

- **90-100 checks**: 🎉 Excelente! Todo perfecto
- **70-89 checks**: 👍 Muy bien! Funcional y usable
- **50-69 checks**: ⚠️ Funciona pero revisa los que fallaron
- **<50 checks**: ❌ Hay problemas, revisa documentación

---

## 🆘 Si algo no funciona

### 1. Revisa la consola

```
F12 → Console tab
```

### 2. Revisa el código

- ¿Importaste bien LoginPage en App.jsx?
- ¿La ruta `/login` está configurada?
- ¿AuthContext envuelve la app?

### 3. Revisa la documentación

- **LOGIN_DOCUMENTATION.md** → Sección "Troubleshooting"
- **INICIO_RAPIDO.md** → Sección "¿Problemas?"

### 4. Verifica archivos

```bash
# Deben existir estos archivos:
src/pages/LoginPage.jsx
src/pages/LoginPage.module.css
src/services/authService.js
.env
```

---

## ✅ Checklist Completo

¿Pasaron todos los checks importantes?

🎉 **¡Felicitaciones! Tu sistema de login está funcionando perfectamente.**

¿Algo falló? Revisa la documentación o el código (todo está comentado).

---

**Happy coding! 🚀**
