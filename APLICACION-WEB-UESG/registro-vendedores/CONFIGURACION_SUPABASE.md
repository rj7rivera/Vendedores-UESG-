# 🔐 CONFIGURACIÓN DE CONEXIÓN A SUPABASE

## ✅ Pasos completados:

- ✅ Cliente de Supabase instalado (`@supabase/supabase-js`)
- ✅ Archivo de configuración creado (`src/lib/supabaseClient.js`)
- ✅ AuthContext actualizado para usar Supabase
- ✅ LoginPage adaptado para autenticación con Supabase
- ✅ Usuario ADMIN creado en la base de datos

---

## 🔑 PASO FINAL: Obtener credenciales de Supabase

### 1. Ve a tu proyecto en Supabase

Abre tu proyecto en: https://supabase.com/dashboard

### 2. Obtén las credenciales

1. **En el menú lateral**, haz clic en ⚙️ **Settings**
2. Selecciona **API** en el submenú
3. Verás dos valores importantes:

   - **Project URL**: `https://xxxxxxxxxxxxx.supabase.co`
   - **anon public key**: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` (cadena larga)

### 3. Copia las credenciales

**COPIA** estos dos valores (los necesitarás en el siguiente paso)

---

## 📝 Actualizar archivo .env

Abre el archivo `.env` en la raíz del proyecto y reemplaza:

```env
VITE_SUPABASE_URL=https://TU-PROYECTO.supabase.co
VITE_SUPABASE_ANON_KEY=TU_ANON_KEY_AQUI
```

Por tus valores reales:

```env
VITE_SUPABASE_URL=https://xxxxxxxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## 🚀 Ejecutar la aplicación

1. **Guarda** el archivo `.env`
2. **Reinicia** el servidor de desarrollo:

```bash
npm run dev
```

3. Abre la aplicación en el navegador
4. **Inicia sesión** con:
   - Email: `ryan1095.jimenez@gmail.com`
   - Password: `1234567`

---

## ✅ Verificar conexión

Si todo está bien, deberías:

1. ✅ Ver el login sin errores de consola
2. ✅ Poder iniciar sesión con el usuario ADMIN
3. ✅ Ver en la consola: `✅ Conexión a Supabase exitosa`
4. ✅ Ser redirigido al dashboard de administrador

---

## 🆘 Si hay errores:

### Error: "Missing credentials"
- Verifica que copiaste las credenciales correctamente
- Asegúrate de que no haya espacios extra

### Error: "Invalid API key"
- Verifica que copiaste el **anon public key** completo
- No copies el "service_role key" (es privado)

### Error de conexión
- Verifica tu conexión a internet
- Revisa que el proyecto de Supabase esté activo

---

## 📌 Credenciales actuales del ADMIN

- **Email:** `ryan1095.jimenez@gmail.com`
- **Password:** `1234567`
- **Rol:** ADMIN

---

## 🎯 Próximos pasos (después de configurar):

1. Migrar vendedores a Supabase
2. Crear servicios para productos, clientes, ventas
3. Implementar RLS policies
4. Sincronización de datos

---

**¿Necesitas ayuda para obtener las credenciales o tienes algún error?** 🚀
