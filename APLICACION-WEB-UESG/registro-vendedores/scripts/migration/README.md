# 🚀 Scripts de Migración - localStorage → Supabase

Scripts automatizados para migrar datos de localStorage a Supabase PostgreSQL.

---

## 📋 PRE-REQUISITOS

### 1. Supabase Configurado
- ✅ Proyecto creado en [supabase.com](https://supabase.com)
- ✅ SQL de creación de tablas ejecutado (ver `SUPABASE_DATABASE_DESIGN.md`)
- ✅ RLS habilitado y políticas creadas
- ✅ Credenciales guardadas en `.env.local`

### 2. Archivo `.env.local` en Raíz del Proyecto

```env
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

⚠️ **IMPORTANTE:** `SUPABASE_SERVICE_ROLE_KEY` solo para scripts de migración (NO incluir en frontend)

### 3. Node.js Instalado
```bash
node --version  # v18+ recomendado
```

---

## 📦 INSTALACIÓN

```bash
cd scripts/migration
npm install
```

---

## 🔄 PROCESO DE MIGRACIÓN

### PASO 1: Backup de localStorage

**En el navegador (F12 > Console):**

```javascript
// Abrir la app en producción
// Ejecutar en consola del navegador
backupLocalStorage()
```

Esto descarga `localstorage-backup-YYYY-MM-DD.json`

**Guardar el archivo en:**
```
registro-vendedores/backups/localStorage/
```

**Verificar datos:**
```javascript
analizarDatos()
```

✅ Resolver inconsistencias antes de continuar (duplicados, FK rotas, etc.)

---

### PASO 2: Migrar Usuarios Admin

```bash
npm run migrate:users
```

**Qué hace:**
- ✅ Crea usuario admin en `auth.users`
- ✅ Crea perfil en tabla `profiles`
- ✅ Genera `backups/admin-mapping.json`

**Credenciales generadas:**
- Email: `admin@uesg.com`
- Password: `Admin123!` (cambiar en producción)

---

### PASO 3: Migrar Vendedores

```bash
npm run migrate:vendedores
```

**Qué hace:**
- ✅ Crea usuarios vendedores en `auth.users`
- ✅ Crea perfiles en tabla `profiles`
- ✅ Genera `backups/vendedores-mapping.json` (crítico para FK)

**Passwords temporales:**
- Formato: `Vend{primeros4DigitosCedula}!`
- Ejemplo: Si cédula es `1234567890` → password: `Vend1234!`

⚠️ **IMPORTANTE:** Enviar passwords a vendedores para que los cambien

---

### PASO 4: Migrar Pedidos

```bash
npm run migrate:pedidos
```

**Qué hace:**
- ✅ Crea ciclos de pedido en `ciclos_pedido`
- ✅ Crea productos en `pedido_detalle`
- ✅ Vincula con vendedores usando mapeo de IDs

**Requiere:**
- `backups/vendedores-mapping.json` (del paso anterior)

---

### PASO 5: Migrar Ventas

```bash
npm run migrate:ventas
```

**Qué hace:**
- ✅ Crea ventas en tabla `ventas`
- ✅ Vincula con vendedores usando mapeo

**Requiere:**
- `backups/vendedores-mapping.json`

---

### PASO 6: Verificar Migración

```bash
npm run verify
```

**Qué verifica:**
- ✅ Números de registros coinciden (localStorage vs Supabase)
- ✅ Integridad referencial (FK válidas)
- ✅ Sin registros huérfanos
- ✅ Totales financieros correctos

---

### OPCIÓN: Migrar Todo de Una Vez

```bash
npm run migrate:all
```

Ejecuta todos los scripts en orden: users → vendedores → pedidos → ventas → verify

⚠️ **ADVERTENCIA:** Si un paso falla, corregir antes de continuar

---

## 📂 ESTRUCTURA DE ARCHIVOS

```
scripts/migration/
├── package.json                    # Dependencias y scripts npm
├── migrate-base.js                 # Utilidades compartidas
├── 01-backup-localstorage.js       # Script para navegador (backup)
├── 03-migrate-users.js             # Migración admin
├── 04-migrate-vendedores.js        # Migración vendedores
├── 05-migrate-pedidos.js           # Migración pedidos
├── 06-migrate-ventas.js            # Migración ventas
├── 07-verify.js                    # Verificación
└── README.md                       # Este archivo

backups/
├── localStorage/
│   └── localstorage-backup-*.json  # Backups de localStorage
├── admin-mapping.json              # Mapeo admin oldId→newId
└── vendedores-mapping.json         # Mapeo vendedores oldId→newId
```

---

## 🔧 TROUBLESHOOTING

### Error: "Faltan variables de entorno"

**Causa:** `.env.local` no encontrado o incompleto

**Solución:**
```bash
# Verificar que .env.local existe en la raíz
ls ../../.env.local

# Verificar contenido
cat ../../.env.local
```

Debe contener:
```env
VITE_SUPABASE_URL=...
SUPABASE_SERVICE_ROLE_KEY=...
```

---

### Error: "Directorio de backups no existe"

**Causa:** No se ejecutó el backup de localStorage

**Solución:**
1. Abrir la app en navegador
2. Ejecutar en consola: `backupLocalStorage()`
3. Guardar archivo en `backups/localStorage/`

---

### Error: "Usuario admin ya existe"

**Causa:** Script ya se ejecutó previamente

**Solución:** El script detecta usuarios existentes automáticamente y continúa

---

### Error: "Mapeo no encontrado"

**Causa:** Ejecutaste un script sin correr el anterior

**Solución:** Ejecutar scripts EN ORDEN:
1. migrate:users
2. migrate:vendedores
3. migrate:pedidos
4. migrate:ventas

---

### Error: "Foreign key constraint violated"

**Causa:** ID de vendedor no existe en tabla `profiles`

**Solución:**
```bash
# Verificar mapeo de vendedores
cat ../../backups/vendedores-mapping.json

# Re-ejecutar migración de vendedores
npm run migrate:vendedores
```

---

### Verificar datos migrados

**SQL en Supabase SQL Editor:**
```sql
-- Contar registros
SELECT 
  'profiles' as tabla, COUNT(*) as total FROM profiles
UNION ALL
SELECT 'ciclos_pedido', COUNT(*) FROM ciclos_pedido
UNION ALL
SELECT 'pedido_detalle', COUNT(*) FROM pedido_detalle
UNION ALL
SELECT 'ventas', COUNT(*) FROM ventas;

-- Verificar vendedores sin pedidos
SELECT p.id, p.nombres, p.apellidos
FROM profiles p
LEFT JOIN ciclos_pedido cp ON cp.vendedor_id = p.id
WHERE p.rol = 'VENDEDOR'
  AND cp.id IS NULL;
```

---

## 🧪 TESTING POST-MIGRACIÓN

### 1. Testing Manual en Supabase Dashboard

**Authentication > Users:**
- ✅ Verificar admin existe
- ✅ Verificar vendedores existen
- ✅ Todos con email confirmado

**Table Editor:**
- ✅ `profiles` tiene ADMIN + vendedores
- ✅ `ciclos_pedido` tiene pedidos
- ✅ `pedido_detalle` tiene productos
- ✅ `ventas` tiene ventas

### 2. Testing de RLS

**SQL Editor:**
```sql
-- Simular vendedor (cambiar UUID)
SET LOCAL ROLE authenticated;
SET LOCAL request.jwt.claims TO '{"sub": "uuid-del-vendedor"}';

-- Debe ver SOLO sus pedidos
SELECT * FROM ciclos_pedido;

-- Debe ver SOLO sus ventas
SELECT * FROM ventas;
```

### 3. Testing desde Frontend

1. Login como admin → ver todo
2. Login como vendedor → solo sus datos
3. Crear venta → stock se actualiza
4. Validar que no hay errores en consola

---

## 🔄 ROLLBACK

Si la migración falla y necesitas volver a localStorage:

### En el navegador:
```javascript
// Cargar backup (copiar contenido del JSON)
const backup = { /* pegar JSON aquí */ };

// Restaurar
restaurarLocalStorage(backup);
```

### Limpiar Supabase (opcional):
```sql
-- SQL en Supabase SQL Editor
TRUNCATE TABLE ventas CASCADE;
TRUNCATE TABLE pagos_venta CASCADE;
TRUNCATE TABLE pedido_detalle CASCADE;
TRUNCATE TABLE ciclos_pedido CASCADE;
TRUNCATE TABLE clientes CASCADE;
TRUNCATE TABLE movimientos_stock CASCADE;
DELETE FROM profiles WHERE rol = 'VENDEDOR';
```

---

## 📊 LOGS Y DEBUGGING

### Ver logs detallados:
```bash
npm run migrate:vendedores 2>&1 | tee migration.log
```

### Guardar errores:
```bash
npm run migrate:all > migration-success.log 2> migration-errors.log
```

---

## 🎯 CHECKLIST DE MIGRACIÓN

### Pre-Migración
- [ ] Backup de localStorage descargado
- [ ] `analizarDatos()` ejecutado
- [ ] Inconsistencias resueltas
- [ ] `.env.local` configurado
- [ ] SQL de tablas ejecutado en Supabase
- [ ] RLS habilitado

### Migración
- [ ] `npm install` ejecutado
- [ ] `migrate:users` completado ✅
- [ ] `migrate:vendedores` completado ✅
- [ ] `migrate:pedidos` completado ✅
- [ ] `migrate:ventas` completado ✅
- [ ] `verify` ejecutado sin errores ✅

### Post-Migración
- [ ] Testing manual en Supabase Dashboard
- [ ] Testing de RLS con SQL
- [ ] Login como admin funcionando
- [ ] Login como vendedor funcionando
- [ ] Código frontend refactorizado
- [ ] localStorage limpiado (opcional)

---

## 📞 SOPORTE

Ver documentación completa:
- **Plan de migración:** `SUPABASE_MIGRATION_PLAN.md`
- **Diseño de BD:** `SUPABASE_DATABASE_DESIGN.md`
- **Features avanzadas:** `SUPABASE_ADVANCED_FEATURES.md`

---

## ⚠️ ADVERTENCIAS IMPORTANTES

1. **NUNCA** ejecutar en producción sin testing en staging
2. **SIEMPRE** tener backup antes de migrar
3. **SERVICE_ROLE_KEY** es sensible - NO commitear en Git
4. **Passwords temporales** deben cambiarse inmediatamente
5. **Verificar** que `.env.local` está en `.gitignore`

---

**🚀 ¡Éxito en la migración!**
