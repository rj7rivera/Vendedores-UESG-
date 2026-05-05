# 🔐 Implementación Edge Function - Crear Usuario con Rol

## ✅ CAMBIOS REALIZADOS EN FRONTEND

### 📁 Archivos Modificados

1. **`src/services/usersService.js`** - ✨ NUEVO ARCHIVO
   - Función `crearUsuarioConRol()` para invocar Edge Function
   - Validaciones antes de llamar a la función
   - Función `obtenerRolesPermitidos()` para roles dinámicos

2. **`src/components/vendedores/VendedorForm.jsx`**
   - Agregado import de `useAuth` y `obtenerRolesPermitidos`
   - Select de roles ahora es dinámico según usuario actual
   - ADMIN ve: VENDEDOR, ENCARGADO
   - ENCARGADO ve: VENDEDOR

3. **`src/pages/NuevoVendedor.jsx`**
   - Reemplazado `crearVendedorSupabase()` por `crearUsuarioConRol()`
   - Ahora usa Edge Function en vez de signUp directo
   - Manejo de errores mejorado

---

## 🚀 CÓDIGO DE LA EDGE FUNCTION

### Crear archivo: `supabase/functions/crear_usuario_con_rol/index.ts`

```typescript
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface CreateUserPayload {
  email: string
  password: string
  nombres: string
  apellidos: string
  rol: 'VENDEDOR' | 'ENCARGADO' | 'ADMIN'
  cedula?: string
  telefono?: string
  direccion?: string
  fecha_ingreso?: string
  tipo_vendedor?: string
  estado?: boolean
  activo?: boolean
  observaciones?: string
}

serve(async (req) => {
  // Manejo de CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Crear cliente de Supabase con Service Role Key (tiene permisos de admin)
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    )

    // Obtener el token del usuario que hace la petición
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      throw new Error('No se proporcionó autorización')
    }

    // Verificar que el usuario esté autenticado y tenga permisos
    const token = authHeader.replace('Bearer ', '')
    const { data: { user: requestingUser }, error: authError } = await supabaseAdmin.auth.getUser(token)
    
    if (authError || !requestingUser) {
      throw new Error('Usuario no autenticado')
    }

    // Obtener perfil del usuario que hace la petición
    const { data: requestingProfile, error: profileError } = await supabaseAdmin
      .from('profiles')
      .select('rol')
      .eq('id', requestingUser.id)
      .single()

    if (profileError || !requestingProfile) {
      throw new Error('No se pudo obtener el perfil del usuario')
    }

    // Validar permisos según rol
    const payload: CreateUserPayload = await req.json()
    
    // Solo ADMIN puede crear ENCARGADO
    // Solo ADMIN y ENCARGADO pueden crear VENDEDOR
    const allowedRoles = requestingProfile.rol === 'ADMIN' 
      ? ['VENDEDOR', 'ENCARGADO', 'ADMIN']
      : requestingProfile.rol === 'ENCARGADO'
      ? ['VENDEDOR']
      : []

    if (!allowedRoles.includes(payload.rol)) {
      throw new Error(`No tienes permisos para crear usuarios con rol ${payload.rol}`)
    }

    // Validaciones del payload
    if (!payload.email || !payload.password) {
      throw new Error('Email y contraseña son obligatorios')
    }

    if (payload.password.length < 8) {
      throw new Error('La contraseña debe tener al menos 8 caracteres')
    }

    if (!payload.nombres || !payload.apellidos) {
      throw new Error('Nombres y apellidos son obligatorios')
    }

    // Crear usuario en auth.users usando admin client
    const { data: newUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
      email: payload.email.toLowerCase().trim(),
      password: payload.password,
      email_confirm: true, // Auto-confirmar email
      user_metadata: {
        nombres: payload.nombres.trim(),
        apellidos: payload.apellidos.trim(),
        rol: payload.rol
      }
    })

    if (createError) {
      console.error('Error creando usuario:', createError)
      throw new Error(`Error al crear usuario: ${createError.message}`)
    }

    if (!newUser.user) {
      throw new Error('No se pudo crear el usuario')
    }

    // Insertar/actualizar perfil en tabla profiles
    const { error: profileInsertError } = await supabaseAdmin
      .from('profiles')
      .upsert({
        id: newUser.user.id,
        email: payload.email.toLowerCase().trim(),
        nombres: payload.nombres.trim(),
        apellidos: payload.apellidos.trim(),
        rol: payload.rol,
        cedula: payload.cedula?.trim() || null,
        telefono: payload.telefono?.trim() || null,
        direccion: payload.direccion?.trim() || null,
        fecha_ingreso: payload.fecha_ingreso || new Date().toISOString().split('T')[0],
        tipo_vendedor: payload.tipo_vendedor || 'INTERNO',
        estado: payload.estado !== undefined ? payload.estado : true,
        activo: payload.activo !== undefined ? payload.activo : true,
        observaciones: payload.observaciones?.trim() || null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })

    if (profileInsertError) {
      console.error('Error insertando perfil:', profileInsertError)
      // Intentar eliminar el usuario de auth si falla el perfil
      await supabaseAdmin.auth.admin.deleteUser(newUser.user.id)
      throw new Error(`Error al crear perfil: ${profileInsertError.message}`)
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Usuario creado exitosamente',
        user: {
          id: newUser.user.id,
          email: newUser.user.email,
          rol: payload.rol
        }
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    )

  } catch (error) {
    console.error('Error en Edge Function:', error)
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message || 'Error al crear usuario'
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    )
  }
})
```

---

## 📝 PASOS PARA DESPLEGAR LA EDGE FUNCTION

### 1. Instalar Supabase CLI (si no lo tienes)

```bash
npm install -g supabase
```

### 2. Inicializar Supabase en tu proyecto (si no está inicializado)

```bash
cd registro-vendedores
supabase init
```

### 3. Crear la Edge Function

```bash
supabase functions new crear_usuario_con_rol
```

### 4. Copiar el código

Copia el código TypeScript de arriba en:
```
supabase/functions/crear_usuario_con_rol/index.ts
```

### 5. Configurar variables de entorno locales (para testing)

Crear archivo `.env.local` en la raíz del proyecto:

```env
SUPABASE_URL=tu_url_de_supabase
SUPABASE_ANON_KEY=tu_anon_key
SUPABASE_SERVICE_ROLE_KEY=tu_service_role_key
```

### 6. Probar localmente (opcional)

```bash
supabase functions serve crear_usuario_con_rol --env-file .env.local
```

### 7. Desplegar a producción

```bash
supabase functions deploy crear_usuario_con_rol
```

### 8. Verificar en Supabase Dashboard

- Ve a **Edge Functions** en tu proyecto de Supabase
- Deberías ver `crear_usuario_con_rol` desplegada
- Verifica que tenga acceso a `SUPABASE_SERVICE_ROLE_KEY`

---

## 🔒 SEGURIDAD

### ✅ Ventajas de usar Edge Function

1. **No expone Service Role Key** en el frontend
2. **Validación de permisos** en el backend
3. **Control de qué roles puede crear cada usuario**:
   - ADMIN → puede crear VENDEDOR, ENCARGADO, ADMIN
   - ENCARGADO → solo puede crear VENDEDOR
4. **Transacciones atómicas**: Si falla el perfil, elimina el usuario de auth
5. **Auto-confirmación de email** desde el backend

### ⚠️ Variables de Entorno Requeridas

En Supabase Dashboard → Settings → Edge Functions:

```
SUPABASE_URL=https://tu-proyecto.supabase.co
SUPABASE_SERVICE_ROLE_KEY=tu_service_role_key_aqui
```

---

## ✅ RESULTADO FINAL

### UI sin cambios ✨
- Mismo diseño
- Mismos colores
- Misma tipografía
- Misma estructura

### Lógica mejorada 🚀
- ✅ No usa `localStorage`
- ✅ No usa `signUp` desde frontend
- ✅ Roles dinámicos según usuario actual
- ✅ Validaciones en backend
- ✅ Seguridad mejorada
- ✅ Control de permisos por rol

### Flujo de Creación de Usuario

```mermaid
Frontend (Admin/Encargado)
    ↓
Llena formulario con datos + contraseña
    ↓
Click "Guardar Vendedor"
    ↓
usersService.crearUsuarioConRol(payload)
    ↓
supabase.functions.invoke('crear_usuario_con_rol', { body })
    ↓
Edge Function valida permisos
    ↓
Crea usuario en auth.users (con admin client)
    ↓
Inserta perfil en tabla profiles
    ↓
Retorna éxito al frontend
    ↓
Toast de confirmación
```

---

## 🧪 TESTING

### Probar como ADMIN:
1. Login como ADMIN
2. Ir a "Gestión de Vendedores"
3. Llenar formulario
4. Seleccionar rol: VENDEDOR o ENCARGADO
5. Guardar → Debería crear exitosamente

### Probar como ENCARGADO:
1. Login como ENCARGADO
2. Ir a "Gestión de Vendedores"
3. Solo debería ver opción: VENDEDOR
4. Guardar → Debería crear exitosamente

### Errores esperados:
- Si ENCARGADO intenta crear ENCARGADO → Error de permisos
- Si contraseña < 8 caracteres → Error de validación
- Si faltan campos requeridos → Error de validación

---

## 📌 NOTAS IMPORTANTES

1. **Backup de datos**: Antes de desplegar, haz backup de tus usuarios
2. **Migración de usuarios existentes**: Los usuarios creados con el método anterior seguirán funcionando
3. **RLS Policies**: Asegúrate de que las políticas RLS de la tabla `profiles` permitan que la Edge Function inserte registros
4. **Logs**: Monitorea los logs de la Edge Function en Supabase Dashboard

---

✅ **Implementación completada** - El sistema ahora usa Edge Functions de forma segura sin exponer credenciales en el frontend.
