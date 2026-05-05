# 📚 Migración a Supabase - Guía Completa

**Sistema:** UESG - Gestión de Ventas y Pedidos  
**Stack:** React + Supabase (PostgreSQL + Auth + RLS)  
**Autor:** GitHub Copilot  
**Fecha:** 2026

---

## 🎯 RESUMEN EJECUTIVO

Este proyecto migra un sistema de ventas de **localStorage** a **Supabase (PostgreSQL)** con autenticación, seguridad RLS, y arquitectura escalable para múltiples dispositivos y sesiones concurrentes.

### Beneficios Clave

| Antes (localStorage) | Después (Supabase) |
|---------------------|-------------------|
| 📱 Un dispositivo | ✅ Multi-dispositivo |
| 👤 Una sesión | ✅ Multi-sesión concurrente |
| 💾 Datos locales (pérdida de datos) | ✅ Datos persistentes en la nube |
| ⚠️ Sin control de acceso real | ✅ RLS con seguridad a nivel de fila |
| 📊 Sin reportes complejos | ✅ SQL queries + vistas materializadas |
| 🔄 Sin sincronización | ✅ Realtime + sincronización automática |
| 🐛 Difícil auditar | ✅ Logs completos de auditoría |

---

## 📖 DOCUMENTACIÓN DISPONIBLE

### 1️⃣ **SUPABASE_DATABASE_DESIGN.md** (Principal)
**Contenido:**
- ✅ Diagrama completo del modelo de datos
- ✅ SQL completo listo para copiar/pegar en Supabase SQL Editor
- ✅ Todas las tablas: `profiles`, `clientes`, `ciclos_pedido`, `pedido_detalle`, `ventas`, `pagos_venta`, `movimientos_stock`
- ✅ Políticas RLS (Row Level Security) para ADMIN y VENDEDOR
- ✅ Triggers automáticos (updated_at, stock, validaciones)
- ✅ Índices optimizados
- ✅ Vistas y funciones auxiliares
- ✅ Testing de RLS con ejemplos SQL
- ✅ Datos de prueba iniciales

**Cuándo usar:** Para crear la estructura de base de datos desde cero

---

### 2️⃣ **SUPABASE_MIGRATION_PLAN.md** (Paso a Paso)
**Contenido:**
- ✅ Estrategia de migración incremental
- ✅ Scripts de backup de localStorage
- ✅ Scripts de migración de datos (usuarios, vendedores, pedidos, ventas)
- ✅ Mapeo de IDs antiguos → nuevos (crítico para FK)
- ✅ Refactorización completa de código:
  - `AuthContext.jsx` → Supabase Auth
  - `pedidosService.js` → Queries SQL
  - `ventasService.js` → Queries SQL
  - Componentes → async/await + loading states
- ✅ Plan de testing (manual + RLS)
- ✅ Plan de rollback
- ✅ Checklist completo por fase

**Cuándo usar:** Para ejecutar la migración de localStorage a Supabase

---

### 3️⃣ **SUPABASE_ADVANCED_FEATURES.md** (Funcionalidades Avanzadas)
**Contenido:**
- ✅ Tabla `productos_metadata` (sin inventario, solo descripciones)
- ✅ Tabla `comisiones` con cálculo automático
- ✅ Tabla `devoluciones` con trigger de stock
- ✅ Configuración del sistema (parámetros globales)
- ✅ Realtime (suscripciones en tiempo real)
- ✅ Storage para fotos (comprobantes)
- ✅ Edge Functions (webhooks/emails)
- ✅ Optimizaciones (índices, vistas materializadas, paginación)
- ✅ Seguridad avanzada (rate limiting, auditoría)
- ✅ Reportes SQL (top vendedores, productos más vendidos)

**Cuándo usar:** Después de completar la migración básica

---

## 🚀 QUICK START

### Opción A: Solo quiero el SQL completo
1. Abrir [SUPABASE_DATABASE_DESIGN.md](./SUPABASE_DATABASE_DESIGN.md)
2. Ir a sección **"SQL COMPLETO"**
3. Copiar TODO el SQL (desde extensiones hasta RLS)
4. Pegar en **Supabase SQL Editor**
5. Ejecutar
6. ✅ Base de datos lista

### Opción B: Migración completa desde localStorage
1. **Preparación:**
   - Leer [SUPABASE_MIGRATION_PLAN.md](./SUPABASE_MIGRATION_PLAN.md) - Fase 1
   - Ejecutar `scripts/backup-localstorage.js` para backup
   - Analizar datos con `analizarDatos()`

2. **Configurar Supabase:**
   - Crear proyecto en [supabase.com](https://supabase.com)
   - Copiar credenciales a `.env.local`
   - Ejecutar SQL de [SUPABASE_DATABASE_DESIGN.md](./SUPABASE_DATABASE_DESIGN.md)

3. **Migrar Datos:**
   - Ejecutar scripts en orden:
     ```bash
     node scripts/migration/03-migrate-users.js
     node scripts/migration/04-migrate-vendedores.js
     node scripts/migration/05-migrate-pedidos.js
     node scripts/migration/06-migrate-ventas.js
     node scripts/migration/07-verify.js
     ```

4. **Refactorizar Código:**
   - Instalar: `npm install @supabase/supabase-js`
   - Crear `src/lib/supabaseClient.js`
   - Refactorizar servicios según ejemplos en [SUPABASE_MIGRATION_PLAN.md](./SUPABASE_MIGRATION_PLAN.md) - Fase 4

5. **Testing:**
   - Login como Admin → validar acceso a todo
   - Login como Vendedor → validar RLS (solo sus datos)
   - Crear venta → validar actualización de stock

6. **Deploy:**
   - Configurar variables de entorno en hosting
   - `npm run build`
   - Deploy a Netlify/Vercel

---

## 📊 ARQUITECTURA DE DATOS

### Tablas Principales (MVP)

```
profiles (usuarios)
├── id (uuid, FK → auth.users.id)
├── rol (ADMIN | VENDEDOR)
├── nombres, apellidos, cedula
├── comision_base (%)
└── activo (boolean)

clientes
├── id (uuid)
├── vendedor_id (FK → profiles)
├── nombre, cedula, telefono
└── direccion

ciclos_pedido (inventario mensual vendedor)
├── id (uuid)
├── vendedor_id (FK → profiles)
├── ciclo (YYYY-MM)
├── estado (ABIERTO | PENDIENTE_DEVOLUCION | CERRADO)
├── cupo_maximo (default: 40)
└── total_items (calculado)

pedido_detalle (productos del pedido)
├── id (uuid)
├── ciclo_pedido_id (FK → ciclos_pedido)
├── codigo_producto
├── descripcion
├── cantidad
├── cantidad_vendida
└── cantidad_disponible (calculado)

ventas
├── id (uuid)
├── vendedor_id (FK → profiles)
├── cliente_id (FK → clientes)
├── pedido_detalle_id (FK → pedido_detalle)
├── producto, descripcion, cantidad
├── precio_unitario, subtotal, descuento, impuesto, total
├── tipo_venta (CONTADO | CREDITO)
├── estado (PENDIENTE | VISTO | ANULADA)
└── fecha_venta

pagos_venta
├── id (uuid)
├── venta_id (FK → ventas)
├── monto
├── metodo_pago (EFECTIVO | TRANSFERENCIA | TARJETA)
└── fecha_pago

movimientos_stock (auditoría)
├── id (uuid)
├── pedido_detalle_id (FK → pedido_detalle)
├── tipo_movimiento (ASIGNACION | VENTA | DEVOLUCION)
├── cantidad
├── saldo_anterior, saldo_nuevo
└── venta_id (FK → ventas, opcional)
```

### Tablas Avanzadas (Fase 2)

```
productos_metadata (opcional)
├── codigo_producto (PK)
├── descripcion_comun
├── categoria
└── veces_usado

comisiones
├── id (uuid)
├── vendedor_id (FK → profiles)
├── periodo (YYYY-MM)
├── venta_total
├── comision_base (%)
├── monto_comision_base (calculado)
├── bonos, descuentos
├── total_comision (calculado)
└── estado_pago (PENDIENTE | PAGADA | RETENIDA)

devoluciones
├── id (uuid)
├── venta_id (FK → ventas)
├── pedido_detalle_id (FK → pedido_detalle)
├── codigo_producto, cantidad
├── tipo_devolucion, motivo
└── estado (PENDIENTE | APROBADA | RECHAZADA)

configuracion_sistema
├── clave (PK)
├── valor
├── tipo_dato (string | number | boolean | json)
└── descripcion
```

---

## 🔒 SEGURIDAD RLS

### Reglas Principales

**ADMIN:**
- ✅ Acceso total a todas las tablas
- ✅ Puede crear usuarios y asignar roles
- ✅ Puede modificar cualquier registro
- ✅ Ve todos los reportes y estadísticas

**VENDEDOR:**
- ✅ Solo ve sus propios pedidos
- ✅ Solo ve sus propias ventas
- ✅ Solo ve sus propios clientes
- ✅ Puede crear clientes y ventas
- ❌ NO puede ver datos de otros vendedores
- ❌ NO puede cambiar su propio rol
- ❌ NO puede editar pedidos (solo consultar)

### Ejemplo de Política RLS

```sql
-- Vendedor solo ve sus clientes
CREATE POLICY "Vendedor puede ver sus clientes"
  ON clientes FOR SELECT
  TO authenticated
  USING (vendedor_id = auth.uid());

-- Admin ve todo
CREATE POLICY "Admin puede ver todos los clientes"
  ON clientes FOR SELECT
  TO authenticated
  USING (auth.get_user_rol() = 'ADMIN');
```

**Ventaja:** RLS se aplica automáticamente en TODAS las queries, incluso desde frontend. No es posible bypassear.

---

## 🔄 FLUJO DE DATOS

### 1. Ciclo de Pedido (Mensual)

```
1. Admin crea pedido para vendedor
   → INSERT INTO ciclos_pedido (vendedor_id, ciclo, cupo_maximo)
   
2. Admin asigna productos al pedido
   → INSERT INTO pedido_detalle (ciclo_pedido_id, codigo_producto, cantidad)
   
3. Vendedor ve pedido en su dashboard
   → SELECT * FROM ciclos_pedido WHERE vendedor_id = auth.uid()
   
4. Vendedor realiza ventas
   → INSERT INTO ventas (vendedor_id, pedido_detalle_id, cantidad)
   → TRIGGER actualiza cantidad_vendida en pedido_detalle
   → TRIGGER registra movimiento en movimientos_stock
   
5. Admin cierra pedido al finalizar ciclo
   → UPDATE ciclos_pedido SET estado = 'CERRADO'
```

### 2. Ciclo de Venta

```
1. Vendedor crea venta
   → INSERT INTO ventas (vendedor_id, cliente_id, producto, total)
   
2. Trigger valida stock disponible
   → Si pedido_detalle_id no es null:
     → Verificar cantidad_disponible >= cantidad_venta
     → Si no hay stock → RAISE EXCEPTION
     
3. Trigger actualiza stock
   → UPDATE pedido_detalle SET cantidad_vendida = cantidad_vendida + venta.cantidad
   
4. Trigger registra movimiento
   → INSERT INTO movimientos_stock (tipo='VENTA', cantidad, saldo_anterior, saldo_nuevo)
   
5. Vendedor registra pago
   → INSERT INTO pagos_venta (venta_id, monto, metodo_pago)
   
6. Admin valida venta
   → UPDATE ventas SET estado = 'VISTO', fecha_validacion = NOW()
```

### 3. Ciclo de Comisión (Mensual)

```
1. Admin ejecuta función de cálculo
   → SELECT * FROM calcular_comisiones_periodo('2026-01')
   
2. Función calcula automáticamente:
   → venta_total = SUM de ventas del periodo
   → monto_comision_base = venta_total * comision_base / 100
   → total_comision = monto_comision_base + bonos - descuentos
   
3. Admin aprueba comisión
   → UPDATE comisiones SET estado_pago = 'PAGADA', fecha_pago = NOW()
```

---

## 🛠️ HERRAMIENTAS Y TECNOLOGÍAS

### Backend
- **Supabase:** Plataforma completa (DB + Auth + Storage + Realtime)
- **PostgreSQL 15+:** Base de datos relacional
- **Row Level Security (RLS):** Seguridad a nivel de fila
- **Triggers y Functions:** Lógica de negocio en DB

### Frontend
- **React 18+:** UI framework
- **@supabase/supabase-js:** Cliente oficial de Supabase
- **React Query (opcional):** Cache y gestión de estado servidor
- **Vite:** Build tool

### DevOps
- **Git:** Control de versiones
- **Supabase CLI:** Migraciones y funciones Edge
- **Netlify/Vercel:** Hosting frontend

---

## 📝 CHECKLIST COMPLETO DE MIGRACIÓN

### Fase 1: Preparación
- [ ] Backup completo de localStorage (JSON exportado)
- [ ] Análisis de datos actuales (cantidades, inconsistencias)
- [ ] Proyecto Supabase creado
- [ ] Credenciales guardadas en `.env.local`

### Fase 2: Configuración Supabase
- [ ] SQL de creación de tablas ejecutado
- [ ] ENUMs creados
- [ ] Triggers configurados
- [ ] Índices creados
- [ ] RLS habilitado en todas las tablas
- [ ] Políticas RLS creadas
- [ ] Autenticación configurada (Email provider)

### Fase 3: Migración de Datos
- [ ] Script de migración de usuarios ejecutado
- [ ] Usuario admin creado manualmente
- [ ] Vendedores migrados con mapeo de IDs
- [ ] Pedidos migrados con FK correctos
- [ ] Productos de pedidos migrados
- [ ] Ventas migradas
- [ ] Script de verificación ejecutado (números coinciden)

### Fase 4: Refactorización de Código
- [ ] `@supabase/supabase-js` instalado
- [ ] `src/lib/supabaseClient.js` creado
- [ ] `AuthContext.jsx` refactorizado (Supabase Auth)
- [ ] `pedidosService.js` refactorizado (queries SQL)
- [ ] `ventasService.js` refactorizado
- [ ] `vendedoresStorage.js` refactorizado
- [ ] Componentes actualizados (async/await, loading, errors)
- [ ] localStorage limpiado (solo cache temporal)

### Fase 5: Testing
- [ ] Login como Admin → acceso completo
- [ ] Login como Vendedor → solo sus datos
- [ ] Crear pedido (Admin) → vendedor lo ve
- [ ] Crear venta (Vendedor) → stock se actualiza
- [ ] Validar RLS en SQL Editor
- [ ] Testing de triggers (stock, movimientos)
- [ ] Testing de constraints (totales, cantidades)

### Fase 6: Deploy
- [ ] Variables de entorno configuradas en hosting
- [ ] Build de producción ejecutado
- [ ] Deploy a Netlify/Vercel
- [ ] URLs configuradas en Supabase Auth
- [ ] Testing en producción
- [ ] Monitoreo activo (logs, errores)

### Fase 7: Features Avanzadas (Opcional)
- [ ] `productos_metadata` implementada
- [ ] `comisiones` con cálculo automático
- [ ] `devoluciones` con trigger de stock
- [ ] Realtime habilitado
- [ ] Storage para fotos configurado
- [ ] Vistas materializadas creadas
- [ ] Reportes SQL implementados

---

## 🐛 TROUBLESHOOTING

### Error: "RLS policy prevents access"
**Causa:** Usuario sin permisos según RLS  
**Solución:** Verificar políticas RLS con:
```sql
SELECT * FROM pg_policies WHERE tablename = 'nombre_tabla';
```

### Error: "Foreign key constraint violated"
**Causa:** Intentando insertar FK que no existe  
**Solución:** Validar que el ID referenciado exista:
```sql
SELECT * FROM profiles WHERE id = 'uuid-del-vendedor';
```

### Error: "Stock insuficiente"
**Causa:** Trigger `validar_stock_venta` detectó stock insuficiente  
**Solución:** Verificar stock disponible:
```sql
SELECT cantidad_disponible FROM pedido_detalle WHERE id = 'uuid-del-detalle';
```

### Error: "Authentication failed"
**Causa:** Email/password incorrectos o usuario no existe  
**Solución:** Verificar en Supabase Dashboard > Authentication > Users

### Lentitud en queries
**Causa:** Falta de índices o RLS complejo  
**Solución:** Ejecutar `EXPLAIN ANALYZE` en query lento:
```sql
EXPLAIN ANALYZE SELECT * FROM ventas WHERE vendedor_id = 'uuid';
```

---

## 📞 SOPORTE

### Documentación Oficial
- **Supabase Docs:** https://supabase.com/docs
- **PostgreSQL RLS:** https://www.postgresql.org/docs/current/ddl-rowsecurity.html
- **React Query:** https://tanstack.com/query/latest

### Comunidad
- **Supabase Discord:** https://discord.supabase.com
- **Stack Overflow:** Tag `supabase`

---

## 📄 LICENCIA

Este diseño es parte del sistema UESG. Uso interno exclusivo.

---

## 🎓 APRENDIZAJES CLAVE

1. **RLS es obligatorio:** Nunca depender solo de validaciones frontend
2. **Triggers para lógica crítica:** Stock, auditoría, validaciones
3. **Índices desde el inicio:** Performance crítico en producción
4. **Soft delete siempre:** `deleted_at` en lugar de DELETE
5. **Constraints en DB:** No confiar solo en validaciones frontend
6. **Auditoría completa:** `created_at`, `updated_at`, `created_by` en todo
7. **Testing de RLS exhaustivo:** Validar cada política con queries SQL
8. **Migración incremental:** Nunca "big bang", ir paso a paso
9. **Backup antes de todo:** localStorage exportado antes de migrar
10. **Documentación continua:** Cada decisión documentada

---

**🚀 ¡Éxito en la migración!**

Si tienes dudas, consulta los documentos específicos:
- **Diseño DB:** [SUPABASE_DATABASE_DESIGN.md](./SUPABASE_DATABASE_DESIGN.md)
- **Migración:** [SUPABASE_MIGRATION_PLAN.md](./SUPABASE_MIGRATION_PLAN.md)
- **Features:** [SUPABASE_ADVANCED_FEATURES.md](./SUPABASE_ADVANCED_FEATURES.md)
