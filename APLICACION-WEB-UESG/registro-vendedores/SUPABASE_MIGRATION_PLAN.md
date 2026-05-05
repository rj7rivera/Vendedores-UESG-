# 🚀 Plan de Migración: localStorage → Supabase

**Proyecto:** Sistema UESG - Migración a Base de Datos  
**Tecnología:** React + Supabase (PostgreSQL + Auth + RLS)

---

## 📋 ÍNDICE

1. [Estrategia General](#estrategia-general)
2. [Fase 1: Preparación](#fase-1-preparación)
3. [Fase 2: Configuración Supabase](#fase-2-configuración-supabase)
4. [Fase 3: Migración de Datos](#fase-3-migración-de-datos)
5. [Fase 4: Refactorización de Código](#fase-4-refactorización-de-código)
6. [Fase 5: Testing y QA](#fase-5-testing-y-qa)
7. [Fase 6: Deploy y Monitoreo](#fase-6-deploy-y-monitoreo)
8. [Rollback Plan](#rollback-plan)

---

## 🎯 ESTRATEGIA GENERAL

### Principios Clave

1. **Migración Incremental**: No "big bang", ir paso a paso
2. **Zero Downtime**: La app sigue funcionando durante migración
3. **Rollback Seguro**: Backup de localStorage antes de cualquier cambio
4. **Testing Exhaustivo**: QA en cada fase antes de continuar
5. **Documentación Continua**: Registrar cada decisión y cambio

### Arquitectura de Transición

```
┌─────────────────────────────────────────────────────────┐
│                    FASE 1-2: Actual                     │
│  React App → localStorage (único source of truth)       │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│              FASE 3: Modo Híbrido (Lectura)             │
│  React App → Supabase (read) + localStorage (write)     │
│  - Validación de datos migrados                         │
│  - Sin cambios en escritura                             │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│         FASE 4: Modo Híbrido (Escritura Dual)           │
│  React App → Supabase (write+read) + localStorage (bkp) │
│  - Escritura dual (Supabase + localStorage)             │
│  - localStorage como backup                             │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│              FASE 5-6: Supabase Puro                    │
│  React App → Supabase (único source of truth)           │
│  - localStorage solo para cache temporal               │
└─────────────────────────────────────────────────────────┘
```

---

## 📦 FASE 1: PREPARACIÓN

### 1.1 Backup Completo de localStorage

**Objetivo:** Exportar todos los datos actuales en formato JSON

#### Script: `scripts/backup-localstorage.js`

```javascript
// Script de backup de localStorage
const backupLocalStorage = () => {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backup = {};
  
  // Capturar todas las keys
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    backup[key] = JSON.parse(localStorage.getItem(key));
  }
  
  // Metadata del backup
  const backupData = {
    timestamp,
    version: '1.0',
    keys: Object.keys(backup),
    data: backup
  };
  
  // Exportar como JSON
  const blob = new Blob([JSON.stringify(backupData, null, 2)], {
    type: 'application/json'
  });
  
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `localstorage-backup-${timestamp}.json`;
  a.click();
  
  console.log('✅ Backup completado:', timestamp);
  return backupData;
};

// Ejecutar en consola del navegador
backupLocalStorage();
```

**Checklist:**
- [ ] Ejecutar script en navegador con datos reales
- [ ] Guardar JSON en carpeta `backups/localStorage/`
- [ ] Validar estructura del JSON (verificar keys)
- [ ] Subir a repositorio Git en branch separado

### 1.2 Análisis de Datos Actuales

**Objetivo:** Entender volumen y calidad de datos

#### Script de Análisis

```javascript
const analizarDatos = () => {
  const estadisticas = {
    vendedores: JSON.parse(localStorage.getItem('vendedores_sistema') || '[]').length,
    pedidos: JSON.parse(localStorage.getItem('uesg_pedidos') || '[]').length,
    ventas: JSON.parse(localStorage.getItem('ventas_data') || '[]').length,
    productos: Object.keys(JSON.parse(localStorage.getItem('uesg_productos_metadata') || '{}')).length,
    usuariosAuth: localStorage.getItem('auth_data') ? 1 : 0
  };
  
  console.table(estadisticas);
  
  // Detectar inconsistencias
  const vendedores = JSON.parse(localStorage.getItem('vendedores_sistema') || '[]');
  const pedidos = JSON.parse(localStorage.getItem('uesg_pedidos') || '[]');
  
  const vendedoresEnPedidos = new Set(pedidos.map(p => p.idVendedor));
  const vendedoresSinPedidos = vendedores.filter(v => !vendedoresEnPedidos.has(v.id));
  
  console.log('Vendedores sin pedidos:', vendedoresSinPedidos.length);
  
  return estadisticas;
};

analizarDatos();
```

**Checklist:**
- [ ] Ejecutar análisis y guardar resultado
- [ ] Identificar datos huérfanos o inconsistentes
- [ ] Documentar casos edge (ej: pedidos sin vendedor)

### 1.3 Preparar Estructura de Proyecto

```bash
# Crear carpetas para migración
mkdir -p scripts/migration
mkdir -p backups/localStorage
mkdir -p docs/migration

# Estructura de scripts
touch scripts/migration/01-backup.js
touch scripts/migration/02-transform.js
touch scripts/migration/03-migrate-users.js
touch scripts/migration/04-migrate-vendedores.js
touch scripts/migration/05-migrate-pedidos.js
touch scripts/migration/06-migrate-ventas.js
touch scripts/migration/07-verify.js
```

**Checklist:**
- [ ] Crear estructura de carpetas
- [ ] Instalar dependencias: `npm install @supabase/supabase-js dotenv`
- [ ] Crear `.env.local` con credenciales Supabase

---

## ⚙️ FASE 2: CONFIGURACIÓN SUPABASE

### 2.1 Crear Proyecto en Supabase

**Pasos:**
1. Ir a [supabase.com](https://supabase.com)
2. Crear nuevo proyecto: `uesg-sistema`
3. Guardar credenciales:
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (⚠️ solo para scripts de migración)

**Archivo `.env.local`:**
```env
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9... # Solo scripts
```

### 2.2 Ejecutar SQL de Creación de Tablas

**Ubicación:** `SUPABASE_DATABASE_DESIGN.md` (documento principal)

**Pasos en Supabase:**
1. Ir a **SQL Editor** en dashboard
2. Copiar SQL completo de `SUPABASE_DATABASE_DESIGN.md`
3. Ejecutar en orden:
   - ✅ Extensiones y schemas
   - ✅ ENUMs
   - ✅ Función `trigger_set_timestamp()`
   - ✅ Tablas (profiles, clientes, ciclos_pedido, etc.)
   - ✅ Triggers
   - ✅ Índices
   - ✅ RLS policies

**Checklist:**
- [ ] SQL ejecutado sin errores
- [ ] Verificar tablas creadas: `SELECT * FROM information_schema.tables WHERE table_schema = 'public';`
- [ ] Verificar RLS habilitado: `SELECT tablename, rowsecurity FROM pg_tables WHERE schemaname = 'public';`

### 2.3 Configurar Autenticación

**Configuración en Supabase:**

1. **Authentication > Providers > Email**
   - ✅ Habilitar Email Auth
   - ✅ Confirmar email: **Deshabilitado** (para testing, habilitar en producción)
   - ✅ Mensaje de confirmación: personalizar (opcional)

2. **Authentication > URL Configuration**
   - Site URL: `http://localhost:5173` (desarrollo)
   - Redirect URLs: `http://localhost:5173/**`

3. **Authentication > Email Templates**
   - Personalizar plantillas (opcional)

**Checklist:**
- [ ] Email auth habilitado
- [ ] URLs configuradas
- [ ] Crear usuario admin manualmente para testing

---

## 📤 FASE 3: MIGRACIÓN DE DATOS

### 3.1 Script Base de Migración

**Archivo:** `scripts/migration/migrate-base.js`

```javascript
import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

// Cliente con Service Role (bypass RLS)
const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Cargar backup
const loadBackup = () => {
  const files = fs.readdirSync('./backups/localStorage');
  const latest = files.sort().reverse()[0];
  const data = fs.readFileSync(`./backups/localStorage/${latest}`, 'utf8');
  return JSON.parse(data).data;
};

export { supabase, loadBackup };
```

### 3.2 Migración de Usuarios (CRÍTICO)

**Archivo:** `scripts/migration/03-migrate-users.js`

```javascript
import { supabase, loadBackup } from './migrate-base.js';

const migrateUsers = async () => {
  const backup = loadBackup();
  const authData = backup['auth_data'];
  
  if (!authData) {
    console.log('❌ No hay datos de autenticación');
    return;
  }
  
  console.log('📦 Migrando usuarios...');
  
  // 1. Crear usuario ADMIN en Supabase Auth
  const adminEmail = 'admin@uesg.com';
  const adminPassword = 'Admin123!'; // Cambiar en producción
  
  const { data: adminUser, error: adminError } = await supabase.auth.admin.createUser({
    email: adminEmail,
    password: adminPassword,
    email_confirm: true,
    user_metadata: {
      role: 'ADMIN'
    }
  });
  
  if (adminError) {
    console.error('❌ Error creando admin:', adminError);
    return;
  }
  
  console.log('✅ Usuario admin creado:', adminUser.user.id);
  
  // 2. Crear perfil del admin
  const { error: profileError } = await supabase
    .from('profiles')
    .insert({
      id: adminUser.user.id,
      rol: 'ADMIN',
      nombres: 'Administrador',
      apellidos: 'Sistema',
      cedula: '9999999999',
      email: adminEmail,
      activo: true
    });
  
  if (profileError) {
    console.error('❌ Error creando perfil admin:', profileError);
    return;
  }
  
  console.log('✅ Perfil admin creado');
  
  return adminUser.user.id;
};

// Ejecutar
migrateUsers()
  .then(() => console.log('✅ Migración de usuarios completada'))
  .catch(err => console.error('❌ Error:', err));
```

**Ejecución:**
```bash
node scripts/migration/03-migrate-users.js
```

**Checklist:**
- [ ] Usuario admin creado en `auth.users`
- [ ] Perfil admin en tabla `profiles`
- [ ] Guardar UUID del admin para siguientes scripts

### 3.3 Migración de Vendedores

**Archivo:** `scripts/migration/04-migrate-vendedores.js`

```javascript
import { supabase, loadBackup } from './migrate-base.js';

const migrateVendedores = async () => {
  const backup = loadBackup();
  const vendedores = backup['vendedores_sistema'] || [];
  
  console.log(`📦 Migrando ${vendedores.length} vendedores...`);
  
  const migrated = [];
  const errors = [];
  
  for (const vendedor of vendedores) {
    try {
      // 1. Crear usuario en Supabase Auth
      const email = vendedor.email || `vendedor_${vendedor.cedula}@uesg.com`;
      const password = `Vend${vendedor.cedula.slice(0, 4)}!`; // Temporal
      
      const { data: authUser, error: authError } = await supabase.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: {
          role: 'VENDEDOR'
        }
      });
      
      if (authError) throw authError;
      
      // 2. Crear perfil del vendedor
      const { error: profileError } = await supabase
        .from('profiles')
        .insert({
          id: authUser.user.id,
          rol: 'VENDEDOR',
          nombres: vendedor.nombres,
          apellidos: vendedor.apellidos,
          cedula: vendedor.cedula,
          telefono: vendedor.telefono,
          email: email,
          comision_base: 5.00, // Default
          activo: vendedor.estado === 'activo'
        });
      
      if (profileError) throw profileError;
      
      migrated.push({
        oldId: vendedor.id,
        newId: authUser.user.id,
        email,
        cedula: vendedor.cedula
      });
      
      console.log(`✅ Vendedor migrado: ${vendedor.nombres} ${vendedor.apellidos}`);
      
    } catch (error) {
      console.error(`❌ Error con vendedor ${vendedor.cedula}:`, error);
      errors.push({ vendedor, error: error.message });
    }
  }
  
  // Guardar mapeo oldId → newId
  fs.writeFileSync(
    './backups/vendedores-mapping.json',
    JSON.stringify(migrated, null, 2)
  );
  
  console.log(`\n✅ Migrados: ${migrated.length}`);
  console.log(`❌ Errores: ${errors.length}`);
  
  if (errors.length > 0) {
    fs.writeFileSync(
      './backups/vendedores-errors.json',
      JSON.stringify(errors, null, 2)
    );
  }
};

migrateVendedores()
  .then(() => console.log('✅ Migración de vendedores completada'))
  .catch(err => console.error('❌ Error:', err));
```

**Checklist:**
- [ ] Vendedores migrados a `auth.users`
- [ ] Perfiles creados en `profiles`
- [ ] Archivo `vendedores-mapping.json` generado (crítico para FK)
- [ ] Validar que cedulas no se dupliquen

### 3.4 Migración de Pedidos

**Archivo:** `scripts/migration/05-migrate-pedidos.js`

```javascript
import { supabase, loadBackup } from './migrate-base.js';
import fs from 'fs';

const migratePedidos = async () => {
  const backup = loadBackup();
  const pedidos = backup['uesg_pedidos'] || [];
  
  // Cargar mapeo de vendedores
  const mapping = JSON.parse(fs.readFileSync('./backups/vendedores-mapping.json', 'utf8'));
  const idMap = Object.fromEntries(mapping.map(m => [m.oldId, m.newId]));
  
  console.log(`📦 Migrando ${pedidos.length} pedidos...`);
  
  for (const pedido of pedidos) {
    try {
      const vendedorNewId = idMap[pedido.idVendedor];
      
      if (!vendedorNewId) {
        console.warn(`⚠️ Vendedor no encontrado: ${pedido.idVendedor}`);
        continue;
      }
      
      // 1. Crear ciclo de pedido
      const { data: ciclo, error: cicloError } = await supabase
        .from('ciclos_pedido')
        .insert({
          vendedor_id: vendedorNewId,
          ciclo: pedido.ciclo,
          estado: pedido.estado || 'ABIERTO',
          cupo_maximo: pedido.cupoMaximo || 40,
          unidades_pedido_inicial: pedido.totalItems || 0,
          fecha_creacion: pedido.fechaCreacion || new Date().toISOString()
        })
        .select()
        .single();
      
      if (cicloError) throw cicloError;
      
      // 2. Migrar productos del pedido
      if (pedido.productos && pedido.productos.length > 0) {
        const productosData = pedido.productos.map(prod => ({
          ciclo_pedido_id: ciclo.id,
          codigo_producto: prod.codigoProducto || prod.codigo,
          descripcion: prod.descripcion || 'Sin descripción',
          cantidad: prod.cantidad || 1,
          tipo_movimiento: 'ASIGNACION'
        }));
        
        const { error: productosError } = await supabase
          .from('pedido_detalle')
          .insert(productosData);
        
        if (productosError) throw productosError;
      }
      
      console.log(`✅ Pedido migrado: ${pedido.ciclo} - ${pedido.nombreVendedor}`);
      
    } catch (error) {
      console.error(`❌ Error con pedido ${pedido.idPedido}:`, error);
    }
  }
  
  console.log('✅ Migración de pedidos completada');
};

migratePedidos();
```

**Checklist:**
- [ ] Ciclos de pedido creados en `ciclos_pedido`
- [ ] Productos insertados en `pedido_detalle`
- [ ] FKs a vendedores correctos (validar con mapeo)
- [ ] Estados migrados correctamente

### 3.5 Migración de Ventas

**Archivo:** `scripts/migration/06-migrate-ventas.js`

```javascript
import { supabase, loadBackup } from './migrate-base.js';
import fs from 'fs';

const migrateVentas = async () => {
  const backup = loadBackup();
  const ventas = backup['ventas_data'] || [];
  
  const mapping = JSON.parse(fs.readFileSync('./backups/vendedores-mapping.json', 'utf8'));
  const idMap = Object.fromEntries(mapping.map(m => [m.oldId, m.newId]));
  
  console.log(`📦 Migrando ${ventas.length} ventas...`);
  
  for (const venta of ventas) {
    try {
      const vendedorNewId = idMap[venta.vendedorId || venta.idVendedor];
      
      if (!vendedorNewId) {
        console.warn(`⚠️ Vendedor no encontrado para venta: ${venta.id}`);
        continue;
      }
      
      // Insertar venta
      const { error } = await supabase
        .from('ventas')
        .insert({
          vendedor_id: vendedorNewId,
          producto: venta.producto,
          descripcion: venta.descripcion,
          cantidad: venta.cantidad || 1,
          precio_unitario: venta.valor || venta.precioUnitario || 0,
          subtotal: venta.valor || venta.subtotal || 0,
          descuento: venta.descuento || 0,
          impuesto: venta.impuesto || 0,
          total: venta.valor || venta.total || 0,
          tipo_venta: venta.tipoVenta || 'CONTADO',
          estado: venta.estado || 'PENDIENTE',
          metodo_pago: venta.metodoPago || 'EFECTIVO',
          fecha_venta: venta.fecha || venta.fechaCreacion || new Date().toISOString(),
          created_at: venta.fechaCreacion || new Date().toISOString()
        });
      
      if (error) throw error;
      
      console.log(`✅ Venta migrada: ${venta.producto}`);
      
    } catch (error) {
      console.error(`❌ Error con venta ${venta.id}:`, error);
    }
  }
  
  console.log('✅ Migración de ventas completada');
};

migrateVentas();
```

**Checklist:**
- [ ] Ventas insertadas en tabla `ventas`
- [ ] FKs a vendedores correctos
- [ ] Totales validados (subtotal - descuento + impuesto = total)
- [ ] Estados migrados

### 3.6 Script de Verificación

**Archivo:** `scripts/migration/07-verify.js`

```javascript
import { supabase, loadBackup } from './migrate-base.js';

const verify = async () => {
  const backup = loadBackup();
  
  console.log('🔍 Verificando migración...\n');
  
  // Contar registros
  const { count: profilesCount } = await supabase
    .from('profiles')
    .select('*', { count: 'exact', head: true });
  
  const { count: pedidosCount } = await supabase
    .from('ciclos_pedido')
    .select('*', { count: 'exact', head: true });
  
  const { count: ventasCount } = await supabase
    .from('ventas')
    .select('*', { count: 'exact', head: true });
  
  const { count: clientesCount } = await supabase
    .from('clientes')
    .select('*', { count: 'exact', head: true });
  
  console.table({
    'Perfiles': {
      'localStorage': (backup['vendedores_sistema'] || []).length + 1, // +1 admin
      'Supabase': profilesCount,
      'Match': profilesCount === ((backup['vendedores_sistema'] || []).length + 1) ? '✅' : '❌'
    },
    'Pedidos': {
      'localStorage': (backup['uesg_pedidos'] || []).length,
      'Supabase': pedidosCount,
      'Match': pedidosCount === (backup['uesg_pedidos'] || []).length ? '✅' : '❌'
    },
    'Ventas': {
      'localStorage': (backup['ventas_data'] || []).length,
      'Supabase': ventasCount,
      'Match': ventasCount === (backup['ventas_data'] || []).length ? '✅' : '❌'
    }
  });
  
  // Verificar integridad referencial
  const { data: pedidosSinVendedor } = await supabase
    .from('ciclos_pedido')
    .select('id')
    .is('vendedor_id', null);
  
  if (pedidosSinVendedor && pedidosSinVendedor.length > 0) {
    console.log(`⚠️ ${pedidosSinVendedor.length} pedidos sin vendedor`);
  } else {
    console.log('✅ Todos los pedidos tienen vendedor');
  }
};

verify();
```

**Checklist:**
- [ ] Números de registros coinciden
- [ ] No hay FK nulas (excepto opcionales)
- [ ] Todos los vendedores tienen email único

---

## 🔧 FASE 4: REFACTORIZACIÓN DE CÓDIGO

### 4.1 Configurar Cliente Supabase

**Archivo:** `src/lib/supabaseClient.js`

```javascript
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Faltan variables de entorno de Supabase');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionUrl: true
  }
});
```

### 4.2 Refactorizar AuthContext

**Archivo:** `src/contexts/AuthContext.jsx` (ANTES)

```javascript
// ANTES: localStorage
const login = async (email, password) => {
  const savedUser = JSON.parse(localStorage.getItem('auth_data') || 'null');
  if (savedUser?.email === email && savedUser?.password === password) {
    setUser(savedUser);
    localStorage.setItem('auth_data', JSON.stringify(savedUser));
    return { success: true };
  }
  throw new Error('Credenciales incorrectas');
};
```

**Archivo:** `src/contexts/AuthContext.jsx` (DESPUÉS)

```javascript
import { supabase } from '../lib/supabaseClient';

const login = async (email, password) => {
  try {
    // 1. Autenticar con Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password
    });
    
    if (authError) throw authError;
    
    // 2. Obtener perfil del usuario
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authData.user.id)
      .single();
    
    if (profileError) throw profileError;
    
    // 3. Actualizar estado
    const userData = {
      id: authData.user.id,
      email: authData.user.email,
      rol: profile.rol,
      nombres: profile.nombres,
      apellidos: profile.apellidos,
      cedula: profile.cedula
    };
    
    setUser(userData);
    
    return { success: true, user: userData };
    
  } catch (error) {
    console.error('Error en login:', error);
    throw error;
  }
};

const logout = async () => {
  await supabase.auth.signOut();
  setUser(null);
};

// Detectar sesión al cargar
useEffect(() => {
  supabase.auth.getSession().then(({ data: { session } }) => {
    if (session) {
      // Cargar perfil
      supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .single()
        .then(({ data }) => {
          setUser({
            id: session.user.id,
            email: session.user.email,
            rol: data.rol,
            nombres: data.nombres,
            apellidos: data.apellidos
          });
        });
    }
  });
  
  // Escuchar cambios de autenticación
  const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_OUT') {
      setUser(null);
    }
  });
  
  return () => subscription.unsubscribe();
}, []);
```

### 4.3 Refactorizar Servicio de Pedidos

**Archivo:** `src/services/pedidosService.js` (ANTES)

```javascript
// ANTES
export const obtenerPedidos = () => {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
};

export const crearPedido = (pedido) => {
  const pedidos = obtenerPedidos();
  const nuevoPedido = {
    idPedido: `PED-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    ...pedido,
    fechaCreacion: new Date().toISOString()
  };
  pedidos.push(nuevoPedido);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(pedidos));
  return nuevoPedido;
};
```

**Archivo:** `src/services/pedidosService.js` (DESPUÉS)

```javascript
import { supabase } from '../lib/supabaseClient';

// Obtener pedidos (con RLS automático)
export const obtenerPedidos = async () => {
  const { data, error } = await supabase
    .from('ciclos_pedido')
    .select(`
      *,
      vendedor:profiles!vendedor_id(nombres, apellidos, cedula),
      pedido_detalle(*)
    `)
    .order('created_at', { ascending: false });
  
  if (error) throw error;
  return data;
};

// Crear pedido (solo ADMIN por RLS)
export const crearPedido = async (pedido) => {
  const { data, error } = await supabase
    .from('ciclos_pedido')
    .insert({
      vendedor_id: pedido.vendedorId,
      ciclo: pedido.ciclo,
      estado: 'ABIERTO',
      cupo_maximo: pedido.cupoMaximo || 40
    })
    .select()
    .single();
  
  if (error) throw error;
  
  // Insertar productos si existen
  if (pedido.productos && pedido.productos.length > 0) {
    const productosData = pedido.productos.map(p => ({
      ciclo_pedido_id: data.id,
      codigo_producto: p.codigo,
      descripcion: p.descripcion,
      cantidad: p.cantidad,
      tipo_movimiento: 'ASIGNACION'
    }));
    
    const { error: productosError } = await supabase
      .from('pedido_detalle')
      .insert(productosData);
    
    if (productosError) throw productosError;
  }
  
  return data;
};

// Agregar producto a pedido
export const agregarProductoPedido = async (cicloPedidoId, producto) => {
  const { data, error } = await supabase
    .from('pedido_detalle')
    .insert({
      ciclo_pedido_id: cicloPedidoId,
      codigo_producto: producto.codigo,
      descripcion: producto.descripcion,
      cantidad: producto.cantidad,
      tipo_movimiento: 'ASIGNACION'
    })
    .select()
    .single();
  
  if (error) throw error;
  return data;
};
```

### 4.4 Refactorizar Componentes

**Ejemplo: PedidosVendedor.jsx**

```javascript
// ANTES
useEffect(() => {
  const pedidos = obtenerPedidos();
  const misPedidos = pedidos.filter(p => p.idVendedor === user.id);
  setPedidos(misPedidos);
}, [user]);

// DESPUÉS
useEffect(() => {
  const cargarPedidos = async () => {
    try {
      setLoading(true);
      const data = await obtenerPedidos(); // RLS filtra automáticamente
      setPedidos(data);
    } catch (error) {
      console.error('Error cargando pedidos:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };
  
  cargarPedidos();
}, []);
```

**Checklist de Refactorización:**
- [ ] `AuthContext.jsx` → Supabase Auth
- [ ] `pedidosService.js` → Supabase queries
- [ ] `ventasService.js` → Supabase queries
- [ ] `vendedoresStorage.js` → Supabase queries (profiles)
- [ ] `productosMetadataService.js` → Supabase queries (opcional)
- [ ] Componentes de UI → async/await + loading states
- [ ] Manejo de errores global

---

## 🧪 FASE 5: TESTING Y QA

### 5.1 Testing Manual

**Checklist:**
- [ ] Login como ADMIN → ver todos los pedidos
- [ ] Login como VENDEDOR → ver solo propios pedidos
- [ ] Admin crea pedido → vendedor lo ve
- [ ] Vendedor crea venta → se actualiza stock
- [ ] Vendedor NO puede ver ventas de otro vendedor
- [ ] Admin puede cambiar rol de vendedor
- [ ] Logout y re-login → sesión persiste

### 5.2 Testing de RLS

```sql
-- Ejecutar en SQL Editor de Supabase

-- Test 1: Vendedor NO puede ver otros vendedores
SET LOCAL ROLE authenticated;
SET LOCAL request.jwt.claims TO '{"sub": "uuid-del-vendedor"}';
SELECT * FROM profiles WHERE rol = 'VENDEDOR';
-- Debe devolver SOLO su perfil

-- Test 2: Admin ve todos
SET LOCAL request.jwt.claims TO '{"sub": "uuid-del-admin"}';
SELECT * FROM profiles;
-- Debe devolver TODOS
```

### 5.3 Testing de Migración

```javascript
// Script de comparación
const comparar = async () => {
  const backup = loadBackup();
  const { data: supabaseData } = await supabase.from('ventas').select('*');
  
  const localStorageTotal = backup['ventas_data'].reduce((sum, v) => sum + v.valor, 0);
  const supabaseTotal = supabaseData.reduce((sum, v) => sum + v.total, 0);
  
  console.log('Total localStorage:', localStorageTotal);
  console.log('Total Supabase:', supabaseTotal);
  console.log('Diferencia:', Math.abs(localStorageTotal - supabaseTotal));
};
```

---

## 🚀 FASE 6: DEPLOY Y MONITOREO

### 6.1 Deploy en Producción

**Pasos:**
1. **Configurar variables de entorno en hosting:**
   ```env
   VITE_SUPABASE_URL=https://prod.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGci...
   ```

2. **Build de producción:**
   ```bash
   npm run build
   ```

3. **Deploy:**
   - Netlify: `netlify deploy --prod`
   - Vercel: `vercel --prod`

4. **Configurar URL en Supabase:**
   - Authentication > URL Configuration
   - Site URL: `https://uesg.com`
   - Redirect URLs: `https://uesg.com/**`

### 6.2 Monitoreo

**Métricas a vigilar:**
- [ ] Latencia de queries (Supabase Dashboard)
- [ ] Errores de autenticación
- [ ] Uso de conexiones a DB
- [ ] RLS performance (queries lentos)

**Logs en Supabase:**
- Ir a **Logs** en dashboard
- Filtrar por errores de Postgres
- Activar alertas para errores críticos

---

## 🔙 ROLLBACK PLAN

### Si la migración falla:

1. **Restaurar localStorage:**
   ```javascript
   const restaurar = () => {
     const backup = JSON.parse(/* cargar backup.json */);
     Object.entries(backup.data).forEach(([key, value]) => {
       localStorage.setItem(key, JSON.stringify(value));
     });
   };
   ```

2. **Revertir código a commit anterior:**
   ```bash
   git checkout <commit-antes-migracion>
   ```

3. **Limpiar tablas de Supabase (opcional):**
   ```sql
   TRUNCATE TABLE ventas CASCADE;
   TRUNCATE TABLE pedido_detalle CASCADE;
   TRUNCATE TABLE ciclos_pedido CASCADE;
   TRUNCATE TABLE clientes CASCADE;
   TRUNCATE TABLE profiles CASCADE;
   ```

---

## 📊 CHECKLIST FINAL

### Pre-Migración
- [ ] Backup completo de localStorage
- [ ] Análisis de datos completado
- [ ] Proyecto Supabase creado
- [ ] SQL ejecutado sin errores
- [ ] Credenciales guardadas en `.env.local`

### Migración
- [ ] Usuario admin creado
- [ ] Vendedores migrados con mapping
- [ ] Pedidos migrados con FK correctos
- [ ] Ventas migradas
- [ ] Script de verificación ejecutado

### Post-Migración
- [ ] Código refactorizado (Auth, Servicios, Componentes)
- [ ] Testing manual completado
- [ ] Testing de RLS pasado
- [ ] Deploy en producción
- [ ] Monitoreo activo

### Rollback
- [ ] Plan de rollback documentado
- [ ] Backups accesibles
- [ ] Commits etiquetados en Git

---

**🎯 Tiempo Estimado:** 2-3 días (dependiendo del volumen de datos)

**⚠️ Recomendación:** Hacer migración en ambiente de staging primero antes de producción.
