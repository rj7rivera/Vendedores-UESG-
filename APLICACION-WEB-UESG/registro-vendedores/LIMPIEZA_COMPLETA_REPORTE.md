# 🧹 REPORTE DE LIMPIEZA COMPLETA
## ROL ENCARGADO + localStorage/sessionStorage

**Fecha:** 3 de febrero de 2026  
**Estado:** ✅ EN PROGRESO

---

## 📊 FASE 0: INVENTARIO COMPLETO

### 🔴 ROL "ENCARGADO" - HALLAZGOS

| Archivo | Líneas | Tipo | Acción |
|---------|--------|------|--------|
| `src/utils/constants.js` | 2 | Comentario TODO | ✅ YA LIMPIO |
| `src/services/vendedoresService.js` | 129 | Comentario TODO | ✅ YA LIMPIO |
| `src/pages/EncargadoDashboard.jsx` | 2-28 | Componente completo | ⚠️ ELIMINAR ARCHIVO |
| `src/pages/EncargadoDashboard.module.css` | - | Estilos | ⚠️ ELIMINAR ARCHIVO |

**Total de referencias a ENCARGADO:** 7 (4 ya eliminadas lógicamente, 2 archivos huérfanos pendientes)

---

### 🔴 localStorage/sessionStorage - HALLAZGOS CRÍTICOS

#### ⚠️ ARCHIVOS QUE DEBEN ELIMINARSE COMPLETAMENTE:

| # | Archivo | Uso | Riesgo |
|---|---------|-----|--------|
| 1 | `src/utils/vendedoresStorage.js` | CRUD vendedores en localStorage | 🔴 ALTO |
| 2 | `src/services/storageService.js` | Gestión completa de localStorage | 🔴 CRÍTICO |
| 3 | `scripts/migration/01-backup-localstorage.js` | Scripts de migración | 🟡 MEDIO |
| 4 | `scripts/migration/migrate-base.js` | Funciones de backup | 🟡 MEDIO |

#### ⚠️ ARCHIVOS QUE REQUIEREN REFACTORIZACIÓN:

| # | Archivo | Referencias | Acción |
|---|---------|-------------|--------|
| 1 | `src/services/productosService.js` | 14 refs | Eliminar localStorage, usar Supabase |
| 2 | `src/services/productosMetadataService.js` | 4 refs | Eliminar localStorage, usar Supabase |
| 3 | `src/services/movimientosService.js` | 4 refs | Eliminar localStorage, usar Supabase |
| 4 | `src/services/incentivosService.js` | 8 refs | Eliminar localStorage, usar Supabase |
| 5 | `src/lib/supabaseClient.js` | 1 ref | Mantener (persistSession de Auth) |

#### 📊 ESTADÍSTICAS:

- **Total de referencias localStorage:** 114
- **Total de archivos afectados:** 11
- **Servicios a refactorizar:** 5
- **Archivos a eliminar:** 4

---

## 🎯 PLAN DE ACCIÓN DETALLADO

### FASE 1: ELIMINAR ROL ENCARGADO
- [x] Eliminar de constants.js
- [x] Eliminar de App.jsx (rutas)
- [x] Eliminar de AuthContext
- [x] Eliminar de LoginPage
- [x] Eliminar de WelcomePage
- [x] Eliminar de VendedorForm
- [x] Eliminar de vendedoresService
- [ ] **PENDIENTE:** Eliminar archivos huérfanos (EncargadoDashboard.jsx + .css)

### FASE 2: ELIMINAR localStorage/sessionStorage

#### 2.1 Eliminar archivos completos:
- [ ] `src/utils/vendedoresStorage.js`
- [ ] `src/services/storageService.js`
- [ ] Eliminar imports de estos archivos en toda la app

#### 2.2 Refactorizar servicios:
- [ ] `productosService.js` → Usar SOLO Supabase
- [ ] `productosMetadataService.js` → Usar SOLO Supabase
- [ ] `movimientosService.js` → Usar SOLO Supabase
- [ ] `incentivosService.js` → Eliminar cache localStorage

#### 2.3 Verificar contextos:
- [ ] AuthContext → No usa localStorage ✅
- [ ] VentasContext → Verificar si usa localStorage
- [ ] Otros contextos

### FASE 3: VERIFICACIÓN Y PRUEBAS
- [ ] Compilación sin errores
- [ ] Sin warnings
- [ ] Login admin funcional
- [ ] Login vendedor funcional
- [ ] CRUD productos funcional
- [ ] CRUD ventas funcional
- [ ] Sistema de pedidos funcional
- [ ] Consola limpia (sin errores)

---

## 🚨 NOTAS IMPORTANTES

### ⚠️ SUPABASE AUTH `persistSession: true`
**ARCHIVO:** `src/lib/supabaseClient.js`  
**LÍNEA 16:** `persistSession: true`

**ACCIÓN:** ✅ **MANTENER**  
**RAZÓN:** Esta es la persistencia oficial de Supabase Auth. NO es localStorage manual. Es la forma correcta de mantener sesión.

### 🔒 DATOS EXISTENTES EN BASE DE DATOS

Si existen usuarios con rol ENCARGADO en Supabase:
```sql
-- Ver usuarios con rol ENCARGADO
SELECT id, email, rol, nombres, apellidos 
FROM profiles 
WHERE rol = 'ENCARGADO';

-- Migrarlos a VENDEDOR (o desactivarlos)
UPDATE profiles 
SET rol = 'VENDEDOR' 
WHERE rol = 'ENCARGADO';

-- O desactivarlos temporalmente
UPDATE profiles 
SET activo = false 
WHERE rol = 'ENCARGADO';
```

---

## 📝 PRÓXIMOS PASOS

1. ✅ Eliminar archivos huérfanos de ENCARGADO
2. ⚠️ Eliminar archivos de localStorage
3. ⚠️ Refactorizar servicios
4. ⚠️ Verificar contextos
5. ⚠️ Pruebas completas
6. ⚠️ Generar reporte final

---

**Estado actual:** Rol ENCARGADO 90% eliminado | localStorage 0% eliminado  
**Próximo paso:** Eliminar archivos de localStorage y refactorizar servicios
