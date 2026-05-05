# 🏗️ Diseño de Base de Datos - Sistema UESG en Supabase/PostgreSQL

**Arquitecto:** Sistema de Ventas con Inventario y Comisiones  
**Tecnología:** Supabase (PostgreSQL 15+) + Row Level Security  
**Autenticación:** Supabase Auth (email/password)

---

## 📋 ÍNDICE

1. [Diagrama del Modelo](#diagrama-del-modelo)
2. [Decisiones Arquitectónicas](#decisiones-arquitectónicas)
3. [Lista de Tablas](#lista-de-tablas)
4. [SQL Completo](#sql-completo)
5. [Políticas RLS](#políticas-rls)
6. [Plan de Migración](#plan-de-migración)
7. [Testing y Ejemplos](#testing-y-ejemplos)

---

## 🗺️ DIAGRAMA DEL MODELO

```
┌─────────────────────────────────────────────────────────────────┐
│                      SUPABASE AUTH                              │
│  auth.users (email, password) → manejado por Supabase           │
└──────────────────────┬──────────────────────────────────────────┘
                       │
                       ▼
    ┌──────────────────────────────────────────────────┐
    │            PERFILES (profiles)                   │
    │  - id (uuid, FK → auth.users.id)                │
    │  - rol (enum: ADMIN, VENDEDOR)                  │
    │  - nombres, apellidos, cedula                    │
    │  - estado, comision_base                         │
    └─────────────┬────────────────────────────────────┘
                  │
        ┌─────────┴─────────┐
        ▼                   ▼
┌────────────────┐   ┌──────────────────┐
│   CLIENTES     │   │  CICLOS_PEDIDO   │
│  - id (uuid)   │   │  - id (uuid)     │
│  - vendedor_id │   │  - vendedor_id   │
│  - nombre      │   │  - ciclo (YYYY-MM)│
│  - telefono    │   │  - estado (enum) │
│  - direccion   │   │  - cupo_maximo   │
└────┬───────────┘   └────┬─────────────┘
     │                    │
     │                    ▼
     │            ┌──────────────────────┐
     │            │  PEDIDO_DETALLE      │
     │            │  - id (uuid)         │
     │            │  - ciclo_pedido_id   │
     │            │  - codigo_producto   │
     │            │  - descripcion       │
     │            │  - cantidad          │
     │            │  - tipo_movimiento   │
     │            └──────┬───────────────┘
     │                   │
     ▼                   ▼
┌──────────────────────────────────────┐
│           VENTAS                     │
│  - id (uuid)                         │
│  - vendedor_id                       │
│  - cliente_id                        │
│  - pedido_detalle_id (opcional)      │
│  - producto, descripcion             │
│  - cantidad, precio_unitario         │
│  - subtotal, descuento, impuesto     │
│  - total, tipo_venta                 │
│  - estado, metodo_pago               │
└──────────┬───────────────────────────┘
           │
           ▼
    ┌─────────────────────┐
    │   PAGOS_VENTA       │
    │  - id (uuid)        │
    │  - venta_id         │
    │  - monto            │
    │  - metodo_pago      │
    │  - fecha_pago       │
    │  - comprobante      │
    └─────────────────────┘

    ┌─────────────────────────┐
    │  PRODUCTOS_METADATA     │  (opcional - solo metadata)
    │  - codigo_producto (PK) │
    │  - descripcion_comun    │
    │  - categoria            │
    │  - veces_usado          │
    └─────────────────────────┘

    ┌─────────────────────┐
    │  COMISIONES         │
    │  - id (uuid)        │
    │  - vendedor_id      │
    │  - periodo (YYYY-MM)│
    │  - venta_total      │
    │  - comision_base    │
    │  - bonos            │
    │  - total_comision   │
    │  - estado_pago      │
    └─────────────────────┘

    ┌──────────────────────┐
    │  MOVIMIENTOS_STOCK   │  (auditoría/historial)
    │  - id (uuid)         │
    │  - pedido_detalle_id │
    │  - tipo_movimiento   │
    │  - cantidad          │
    │  - saldo_anterior    │
    │  - saldo_nuevo       │
    │  - created_by        │
    └──────────────────────┘
```

---

## 🎯 DECISIONES ARQUITECTÓNICAS

### 1. **Autenticación: Supabase Auth**
- ✅ Usa `auth.users` para email/password
- ✅ La tabla `profiles` extiende `auth.users` con 1:1 FK
- ✅ RLS se basa en `auth.uid()` automáticamente
- ✅ NO guardar contraseñas en tablas propias

### 2. **Separación: Pedidos vs Ventas**
- **Pedidos (ciclos_pedido + pedido_detalle):** Inventario asignado al vendedor
- **Ventas:** Transacciones reales con clientes
- ✅ Un pedido_detalle puede tener N ventas (reducen stock)
- ✅ Ventana temporal: día 5-20 de cada mes

### 3. **Sin BD de Productos Central**
- ✅ La tabla `productos_metadata` es **opcional** y solo guarda descripciones comunes
- ✅ NO es inventario, NO tiene stock
- ✅ Los productos se registran al escanear (código + descripción)

### 4. **Auditoría Completa**
- ✅ `created_at`, `updated_at` en todas las tablas
- ✅ `created_by` (uuid FK → profiles) donde aplique
- ✅ Soft delete con `deleted_at` en tablas críticas
- ✅ `movimientos_stock` para trazabilidad completa

### 5. **Totales Calculados vs Almacenados**
- ✅ **Almacenar:** `subtotal`, `descuento`, `impuesto`, `total` en `ventas`
- ✅ **Calcular:** Comisiones en tiempo real con función o vista materializada
- ✅ Constraint: `total = subtotal - descuento + impuesto`

### 6. **Índices Estratégicos**
- ✅ Por `vendedor_id` (queries frecuentes)
- ✅ Por `ciclo` y `periodo` (reportes mensuales)
- ✅ Por `estado` (filtros en UI)
- ✅ Por `created_at` (ordenamiento temporal)

### 7. **RLS Multi-Dispositivo**
- ✅ Un usuario puede iniciar sesión desde N dispositivos
- ✅ RLS valida con `auth.uid()` en cada request
- ✅ Vendedor solo ve sus datos, Admin ve todo

---

## 📊 LISTA DE TABLAS

### MVP (Fase 1 - Esencial)
1. **profiles** - Usuarios del sistema (vendedores + admins)
2. **clientes** - Base de clientes
3. **ciclos_pedido** - Pedidos mensuales (inventario vendedor)
4. **pedido_detalle** - Items del pedido (productos asignados)
5. **ventas** - Transacciones de venta
6. **pagos_venta** - Pagos asociados a ventas
7. **movimientos_stock** - Trazabilidad de inventario

### Fase 2 (Opcional/Avanzado)
8. **productos_metadata** - Metadata de productos (sin stock)
9. **comisiones** - Cálculo de comisiones mensuales
10. **devoluciones** - Gestión de devoluciones/anulaciones
11. **configuracion_sistema** - Parámetros globales

---

## 💾 SQL COMPLETO

### 1. EXTENSIONES Y ESQUEMAS

```sql
-- Habilitar extensiones necesarias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- Para búsquedas de texto

-- Schema para auditoría (opcional)
CREATE SCHEMA IF NOT EXISTS auditoria;
```

### 2. ENUMS (Tipos Personalizados)

```sql
-- Rol de usuario
CREATE TYPE rol_usuario AS ENUM ('ADMIN', 'VENDEDOR');

-- Estado de pedido
CREATE TYPE estado_pedido AS ENUM ('ABIERTO', 'PENDIENTE_DEVOLUCION', 'CERRADO');

-- Tipo de movimiento en pedido
CREATE TYPE tipo_movimiento_pedido AS ENUM ('ASIGNACION', 'REPOSICION', 'VENTA', 'DEVOLUCION');

-- Estado de venta
CREATE TYPE estado_venta AS ENUM ('PENDIENTE', 'VISTO', 'ANULADA');

-- Tipo de venta
CREATE TYPE tipo_venta AS ENUM ('CONTADO', 'CREDITO');

-- Método de pago
CREATE TYPE metodo_pago AS ENUM ('EFECTIVO', 'TRANSFERENCIA', 'TARJETA', 'OTRO');

-- Estado de comisión
CREATE TYPE estado_comision AS ENUM ('PENDIENTE', 'PAGADA', 'RETENIDA');
```

### 3. FUNCIÓN DE TRIGGER: updated_at

```sql
-- Función para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION trigger_set_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

---

## 📝 TABLAS PRINCIPALES

### 3.1 PROFILES (Extensión de auth.users)

```sql
-- Tabla de perfiles de usuario
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  rol rol_usuario NOT NULL DEFAULT 'VENDEDOR',
  
  -- Datos personales
  nombres VARCHAR(100) NOT NULL,
  apellidos VARCHAR(100) NOT NULL,
  cedula VARCHAR(20) UNIQUE NOT NULL,
  telefono VARCHAR(20),
  email VARCHAR(255) NOT NULL,
  direccion TEXT,
  
  -- Configuración vendedor
  comision_base NUMERIC(5,2) DEFAULT 0.00 CHECK (comision_base >= 0 AND comision_base <= 100),
  activo BOOLEAN DEFAULT TRUE,
  
  -- Auditoría
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

-- Trigger para updated_at
CREATE TRIGGER set_timestamp_profiles
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION trigger_set_timestamp();

-- Índices
CREATE INDEX idx_profiles_rol ON profiles(rol) WHERE deleted_at IS NULL;
CREATE INDEX idx_profiles_cedula ON profiles(cedula) WHERE deleted_at IS NULL;
CREATE INDEX idx_profiles_activo ON profiles(activo) WHERE deleted_at IS NULL;

-- Comentarios
COMMENT ON TABLE profiles IS 'Perfiles de usuarios del sistema (Admin + Vendedores)';
COMMENT ON COLUMN profiles.comision_base IS 'Porcentaje de comisión base (0-100)';
```

### 3.2 CLIENTES

```sql
-- Tabla de clientes
CREATE TABLE clientes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vendedor_id UUID NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT,
  
  -- Datos cliente
  nombre VARCHAR(200) NOT NULL,
  cedula VARCHAR(20),
  telefono VARCHAR(20),
  email VARCHAR(255),
  direccion TEXT,
  
  -- Metadata
  notas TEXT,
  
  -- Auditoría
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES profiles(id),
  deleted_at TIMESTAMPTZ,
  
  -- Constraints
  CONSTRAINT clientes_telefono_o_email CHECK (telefono IS NOT NULL OR email IS NOT NULL)
);

CREATE TRIGGER set_timestamp_clientes
  BEFORE UPDATE ON clientes
  FOR EACH ROW
  EXECUTE FUNCTION trigger_set_timestamp();

-- Índices
CREATE INDEX idx_clientes_vendedor ON clientes(vendedor_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_clientes_cedula ON clientes(cedula) WHERE deleted_at IS NULL AND cedula IS NOT NULL;
CREATE INDEX idx_clientes_telefono ON clientes(telefono) WHERE deleted_at IS NULL;

-- Índice para búsqueda de texto
CREATE INDEX idx_clientes_nombre_trgm ON clientes USING gin(nombre gin_trgm_ops);

COMMENT ON TABLE clientes IS 'Base de datos de clientes por vendedor';
```

### 3.3 CICLOS_PEDIDO

```sql
-- Tabla de ciclos de pedido (inventario mensual del vendedor)
CREATE TABLE ciclos_pedido (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vendedor_id UUID NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT,
  
  -- Ciclo temporal
  ciclo CHAR(7) NOT NULL, -- Formato: YYYY-MM
  estado estado_pedido NOT NULL DEFAULT 'ABIERTO',
  
  -- Control de cupo
  cupo_maximo INTEGER DEFAULT 40 CHECK (cupo_maximo > 0),
  unidades_pedido_inicial INTEGER DEFAULT 0 CHECK (unidades_pedido_inicial >= 0),
  unidades_reposicion INTEGER DEFAULT 0 CHECK (unidades_reposicion >= 0),
  total_items INTEGER GENERATED ALWAYS AS (unidades_pedido_inicial + unidades_reposicion) STORED,
  
  -- Fechas clave
  fecha_creacion TIMESTAMPTZ DEFAULT NOW(),
  fecha_cierre TIMESTAMPTZ,
  
  -- Auditoría
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES profiles(id),
  
  -- Constraints
  UNIQUE(vendedor_id, ciclo),
  CONSTRAINT ciclo_formato CHECK (ciclo ~ '^\d{4}-\d{2}$'),
  CONSTRAINT cupo_inicial_valido CHECK (unidades_pedido_inicial <= cupo_maximo)
);

CREATE TRIGGER set_timestamp_ciclos_pedido
  BEFORE UPDATE ON ciclos_pedido
  FOR EACH ROW
  EXECUTE FUNCTION trigger_set_timestamp();

-- Índices
CREATE INDEX idx_ciclos_pedido_vendedor ON ciclos_pedido(vendedor_id);
CREATE INDEX idx_ciclos_pedido_ciclo ON ciclos_pedido(ciclo);
CREATE INDEX idx_ciclos_pedido_estado ON ciclos_pedido(estado);
CREATE INDEX idx_ciclos_pedido_vendedor_ciclo ON ciclos_pedido(vendedor_id, ciclo);

COMMENT ON TABLE ciclos_pedido IS 'Pedidos mensuales asignados a vendedores (inventario)';
COMMENT ON COLUMN ciclos_pedido.cupo_maximo IS 'Máximo de prendas en pedido inicial (default: 40)';
```

### 3.4 PEDIDO_DETALLE

```sql
-- Tabla de detalles de pedido (items/productos)
CREATE TABLE pedido_detalle (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ciclo_pedido_id UUID NOT NULL REFERENCES ciclos_pedido(id) ON DELETE CASCADE,
  
  -- Producto (sin FK a tabla productos)
  codigo_producto VARCHAR(100) NOT NULL,
  descripcion VARCHAR(200),
  
  -- Cantidad
  cantidad INTEGER NOT NULL DEFAULT 1 CHECK (cantidad >= 0),
  cantidad_vendida INTEGER DEFAULT 0 CHECK (cantidad_vendida >= 0),
  cantidad_disponible INTEGER GENERATED ALWAYS AS (cantidad - cantidad_vendida) STORED,
  
  -- Tipo de movimiento
  tipo_movimiento tipo_movimiento_pedido NOT NULL DEFAULT 'ASIGNACION',
  
  -- Auditoría
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES profiles(id),
  deleted_at TIMESTAMPTZ,
  
  -- Constraints
  CONSTRAINT cantidad_vendida_valida CHECK (cantidad_vendida <= cantidad)
);

CREATE TRIGGER set_timestamp_pedido_detalle
  BEFORE UPDATE ON pedido_detalle
  FOR EACH ROW
  EXECUTE FUNCTION trigger_set_timestamp();

-- Índices
CREATE INDEX idx_pedido_detalle_ciclo ON pedido_detalle(ciclo_pedido_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_pedido_detalle_codigo ON pedido_detalle(codigo_producto) WHERE deleted_at IS NULL;
CREATE INDEX idx_pedido_detalle_tipo ON pedido_detalle(tipo_movimiento) WHERE deleted_at IS NULL;

COMMENT ON TABLE pedido_detalle IS 'Detalles de productos en cada pedido';
COMMENT ON COLUMN pedido_detalle.cantidad_disponible IS 'Calculado: cantidad - cantidad_vendida';
```

### 3.5 VENTAS

```sql
-- Tabla de ventas
CREATE TABLE ventas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vendedor_id UUID NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT,
  cliente_id UUID REFERENCES clientes(id) ON DELETE RESTRICT,
  pedido_detalle_id UUID REFERENCES pedido_detalle(id) ON DELETE SET NULL,
  
  -- Producto vendido
  producto VARCHAR(200) NOT NULL,
  descripcion TEXT,
  cantidad INTEGER NOT NULL CHECK (cantidad > 0),
  
  -- Financiero
  precio_unitario NUMERIC(12,2) NOT NULL CHECK (precio_unitario >= 0),
  subtotal NUMERIC(12,2) NOT NULL CHECK (subtotal >= 0),
  descuento NUMERIC(12,2) DEFAULT 0.00 CHECK (descuento >= 0),
  impuesto NUMERIC(12,2) DEFAULT 0.00 CHECK (impuesto >= 0),
  total NUMERIC(12,2) NOT NULL CHECK (total >= 0),
  
  -- Tipo y estado
  tipo_venta tipo_venta NOT NULL DEFAULT 'CONTADO',
  estado estado_venta NOT NULL DEFAULT 'PENDIENTE',
  metodo_pago metodo_pago,
  
  -- Metadata
  nota TEXT,
  comprobante_foto TEXT, -- URL de imagen
  
  -- Fechas
  fecha_venta DATE NOT NULL DEFAULT CURRENT_DATE,
  fecha_validacion TIMESTAMPTZ,
  
  -- Auditoría
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES profiles(id),
  deleted_at TIMESTAMPTZ,
  
  -- Constraint: total debe ser correcto
  CONSTRAINT venta_total_valido CHECK (total = subtotal - descuento + impuesto)
);

CREATE TRIGGER set_timestamp_ventas
  BEFORE UPDATE ON ventas
  FOR EACH ROW
  EXECUTE FUNCTION trigger_set_timestamp();

-- Índices críticos
CREATE INDEX idx_ventas_vendedor ON ventas(vendedor_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_ventas_cliente ON ventas(cliente_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_ventas_pedido_detalle ON ventas(pedido_detalle_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_ventas_estado ON ventas(estado) WHERE deleted_at IS NULL;
CREATE INDEX idx_ventas_fecha ON ventas(fecha_venta) WHERE deleted_at IS NULL;
CREATE INDEX idx_ventas_vendedor_fecha ON ventas(vendedor_id, fecha_venta) WHERE deleted_at IS NULL;

COMMENT ON TABLE ventas IS 'Transacciones de venta realizadas por vendedores';
COMMENT ON COLUMN ventas.total IS 'Debe cumplir: total = subtotal - descuento + impuesto';
```

### 3.6 PAGOS_VENTA

```sql
-- Tabla de pagos de ventas
CREATE TABLE pagos_venta (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  venta_id UUID NOT NULL REFERENCES ventas(id) ON DELETE CASCADE,
  
  -- Pago
  monto NUMERIC(12,2) NOT NULL CHECK (monto > 0),
  metodo_pago metodo_pago NOT NULL,
  fecha_pago TIMESTAMPTZ DEFAULT NOW(),
  
  -- Comprobante
  numero_comprobante VARCHAR(100),
  comprobante_foto TEXT,
  
  -- Metadata
  nota TEXT,
  
  -- Auditoría
  created_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES profiles(id)
);

-- Índices
CREATE INDEX idx_pagos_venta_venta ON pagos_venta(venta_id);
CREATE INDEX idx_pagos_venta_fecha ON pagos_venta(fecha_pago);

COMMENT ON TABLE pagos_venta IS 'Registro de pagos asociados a ventas';
```

### 3.7 MOVIMIENTOS_STOCK (Auditoría)

```sql
-- Tabla de movimientos de stock (trazabilidad completa)
CREATE TABLE movimientos_stock (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pedido_detalle_id UUID NOT NULL REFERENCES pedido_detalle(id) ON DELETE RESTRICT,
  
  -- Movimiento
  tipo_movimiento tipo_movimiento_pedido NOT NULL,
  cantidad INTEGER NOT NULL,
  saldo_anterior INTEGER NOT NULL CHECK (saldo_anterior >= 0),
  saldo_nuevo INTEGER NOT NULL CHECK (saldo_nuevo >= 0),
  
  -- Referencia a transacción
  venta_id UUID REFERENCES ventas(id),
  
  -- Metadata
  notas TEXT,
  
  -- Auditoría
  created_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES profiles(id)
);

-- Índices
CREATE INDEX idx_movimientos_pedido ON movimientos_stock(pedido_detalle_id);
CREATE INDEX idx_movimientos_tipo ON movimientos_stock(tipo_movimiento);
CREATE INDEX idx_movimientos_fecha ON movimientos_stock(created_at);
CREATE INDEX idx_movimientos_venta ON movimientos_stock(venta_id) WHERE venta_id IS NOT NULL;

COMMENT ON TABLE movimientos_stock IS 'Historial completo de movimientos de inventario';
```

---

## 🔒 POLÍTICAS RLS (Row Level Security)

### Habilitar RLS en todas las tablas

```sql
-- Habilitar RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE clientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE ciclos_pedido ENABLE ROW LEVEL SECURITY;
ALTER TABLE pedido_detalle ENABLE ROW LEVEL SECURITY;
ALTER TABLE ventas ENABLE ROW LEVEL SECURITY;
ALTER TABLE pagos_venta ENABLE ROW LEVEL SECURITY;
ALTER TABLE movimientos_stock ENABLE ROW LEVEL SECURITY;
```

### Función Helper: Obtener Rol del Usuario

```sql
-- Función para obtener el rol del usuario actual
-- NOTA: Esta función debe crearse en el esquema PUBLIC, no en AUTH
CREATE OR REPLACE FUNCTION public.get_user_rol()
RETURNS rol_usuario AS $$
  SELECT rol FROM public.profiles WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER STABLE;
```

### Políticas para PROFILES

```sql
-- PROFILES: ADMIN ve todo, VENDEDOR solo su perfil
CREATE POLICY "Admin puede ver todos los perfiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (public.get_user_rol() = 'ADMIN' OR id = auth.uid());

CREATE POLICY "Admin puede crear perfiles"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (public.get_user_rol() = 'ADMIN');

CREATE POLICY "Admin puede actualizar perfiles"
  ON profiles FOR UPDATE
  TO authenticated
  USING (public.get_user_rol() = 'ADMIN')
  WITH CHECK (public.get_user_rol() = 'ADMIN');

-- Vendedor puede actualizar solo algunos campos de su perfil
CREATE POLICY "Vendedor puede actualizar su perfil"
  ON profiles FOR UPDATE
  TO authenticated
  USING (id = auth.uid() AND public.get_user_rol() = 'VENDEDOR')
  WITH CHECK (
    id = auth.uid() AND
    public.get_user_rol() = 'VENDEDOR' AND
    rol = 'VENDEDOR' -- No puede cambiar su rol
  );
```

### Políticas para CLIENTES

```sql
-- CLIENTES: ADMIN ve todo, VENDEDOR solo sus clientes
CREATE POLICY "Admin puede ver todos los clientes"
  ON clientes FOR SELECT
  TO authenticated
  USING (public.get_user_rol() = 'ADMIN');

CREATE POLICY "Vendedor puede ver sus clientes"
  ON clientes FOR SELECT
  TO authenticated
  USING (vendedor_id = auth.uid());

CREATE POLICY "Vendedor puede crear sus clientes"
  ON clientes FOR INSERT
  TO authenticated
  WITH CHECK (vendedor_id = auth.uid() AND public.get_user_rol() = 'VENDEDOR');

CREATE POLICY "Vendedor puede actualizar sus clientes"
  ON clientes FOR UPDATE
  TO authenticated
  USING (vendedor_id = auth.uid())
  WITH CHECK (vendedor_id = auth.uid());

CREATE POLICY "Admin puede gestionar clientes"
  ON clientes FOR ALL
  TO authenticated
  USING (public.get_user_rol() = 'ADMIN')
  WITH CHECK (public.get_user_rol() = 'ADMIN');
```

### Políticas para CICLOS_PEDIDO

```sql
-- CICLOS_PEDIDO: ADMIN crea, VENDEDOR solo ve los suyos
CREATE POLICY "Admin puede gestionar todos los ciclos"
  ON ciclos_pedido FOR ALL
  TO authenticated
  USING (public.get_user_rol() = 'ADMIN')
  WITH CHECK (public.get_user_rol() = 'ADMIN');

CREATE POLICY "Vendedor puede ver sus ciclos"
  ON ciclos_pedido FOR SELECT
  TO authenticated
  USING (vendedor_id = auth.uid());
```

### Políticas para PEDIDO_DETALLE

```sql
-- PEDIDO_DETALLE: ADMIN escribe, VENDEDOR lee
CREATE POLICY "Admin puede gestionar detalles de pedido"
  ON pedido_detalle FOR ALL
  TO authenticated
  USING (public.get_user_rol() = 'ADMIN')
  WITH CHECK (public.get_user_rol() = 'ADMIN');

CREATE POLICY "Vendedor puede ver detalles de sus pedidos"
  ON pedido_detalle FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM ciclos_pedido cp
      WHERE cp.id = pedido_detalle.ciclo_pedido_id
      AND cp.vendedor_id = auth.uid()
    )
  );
```

### Políticas para VENTAS

```sql
-- VENTAS: ADMIN ve todo, VENDEDOR crea y ve las suyas
CREATE POLICY "Admin puede ver todas las ventas"
  ON ventas FOR SELECT
  TO authenticated
  USING (public.get_user_rol() = 'ADMIN');

CREATE POLICY "Vendedor puede ver sus ventas"
  ON ventas FOR SELECT
  TO authenticated
  USING (vendedor_id = auth.uid());

CREATE POLICY "Vendedor puede crear sus ventas"
  ON ventas FOR INSERT
  TO authenticated
  WITH CHECK (
    vendedor_id = auth.uid() AND
    public.get_user_rol() = 'VENDEDOR'
  );

CREATE POLICY "Admin puede gestionar ventas"
  ON ventas FOR UPDATE
  TO authenticated
  USING (public.get_user_rol() = 'ADMIN')
  WITH CHECK (public.get_user_rol() = 'ADMIN');
```

### Políticas para PAGOS_VENTA

```sql
-- PAGOS_VENTA: Similar a ventas
CREATE POLICY "Admin puede ver todos los pagos"
  ON pagos_venta FOR SELECT
  TO authenticated
  USING (public.get_user_rol() = 'ADMIN');

CREATE POLICY "Vendedor puede ver pagos de sus ventas"
  ON pagos_venta FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM ventas v
      WHERE v.id = pagos_venta.venta_id
      AND v.vendedor_id = auth.uid()
    )
  );

CREATE POLICY "Vendedor puede crear pagos"
  ON pagos_venta FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM ventas v
      WHERE v.id = pagos_venta.venta_id
      AND v.vendedor_id = auth.uid()
    )
  );
```

### Políticas para MOVIMIENTOS_STOCK

```sql
-- MOVIMIENTOS_STOCK: Solo lectura para auditoría
CREATE POLICY "Admin puede ver todos los movimientos"
  ON movimientos_stock FOR SELECT
  TO authenticated
  USING (public.get_user_rol() = 'ADMIN');

CREATE POLICY "Vendedor puede ver movimientos de sus pedidos"
  ON movimientos_stock FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM pedido_detalle pd
      JOIN ciclos_pedido cp ON cp.id = pd.ciclo_pedido_id
      WHERE pd.id = movimientos_stock.pedido_detalle_id
      AND cp.vendedor_id = auth.uid()
    )
  );
```

---

## 📊 VISTAS Y FUNCIONES

### Vista: Ventas con Información Completa

```sql
CREATE OR REPLACE VIEW vista_ventas_completas AS
SELECT 
  v.id,
  v.fecha_venta,
  v.producto,
  v.descripcion,
  v.cantidad,
  v.precio_unitario,
  v.subtotal,
  v.descuento,
  v.impuesto,
  v.total,
  v.tipo_venta,
  v.estado,
  v.metodo_pago,
  
  -- Vendedor
  p.nombres || ' ' || p.apellidos AS vendedor_nombre,
  p.cedula AS vendedor_cedula,
  
  -- Cliente
  c.nombre AS cliente_nombre,
  c.telefono AS cliente_telefono,
  
  -- Timestamps
  v.created_at,
  v.fecha_validacion
FROM ventas v
LEFT JOIN profiles p ON p.id = v.vendedor_id
LEFT JOIN clientes c ON c.id = v.cliente_id
WHERE v.deleted_at IS NULL;

-- RLS para la vista
ALTER VIEW vista_ventas_completas SET (security_invoker = true);
```

### Vista Materializada: Estadísticas por Vendedor (Opcional - Fase 2)

```sql
CREATE MATERIALIZED VIEW estadisticas_vendedor AS
SELECT 
  p.id AS vendedor_id,
  p.nombres || ' ' || p.apellidos AS vendedor_nombre,
  DATE_TRUNC('month', v.fecha_venta) AS periodo,
  
  -- Totales
  COUNT(v.id) AS total_ventas,
  SUM(v.total) AS venta_total,
  AVG(v.total) AS venta_promedio,
  
  -- Por estado
  COUNT(v.id) FILTER (WHERE v.estado = 'PENDIENTE') AS ventas_pendientes,
  COUNT(v.id) FILTER (WHERE v.estado = 'VISTO') AS ventas_vistas,
  
  -- Por tipo
  SUM(v.total) FILTER (WHERE v.tipo_venta = 'CONTADO') AS total_contado,
  SUM(v.total) FILTER (WHERE v.tipo_venta = 'CREDITO') AS total_credito,
  
  MAX(v.created_at) AS ultima_actualizacion
FROM profiles p
LEFT JOIN ventas v ON v.vendedor_id = p.id AND v.deleted_at IS NULL
WHERE p.rol = 'VENDEDOR' AND p.deleted_at IS NULL
GROUP BY p.id, p.nombres, p.apellidos, DATE_TRUNC('month', v.fecha_venta);

-- Índices en vista materializada
CREATE INDEX idx_estadisticas_vendedor_id ON estadisticas_vendedor(vendedor_id);
CREATE INDEX idx_estadisticas_periodo ON estadisticas_vendedor(periodo);

-- Refrescar periódicamente (cron job en Supabase)
-- SELECT cron.schedule('refresh-estadisticas', '0 */6 * * *', 'REFRESH MATERIALIZED VIEW estadisticas_vendedor');
```

---

## 🔄 TRIGGERS Y FUNCIONES

### Trigger: Actualizar Stock al Registrar Venta

```sql
-- Función para actualizar stock al crear venta
CREATE OR REPLACE FUNCTION trigger_venta_actualizar_stock()
RETURNS TRIGGER AS $$
BEGIN
  -- Si la venta está vinculada a un pedido_detalle
  IF NEW.pedido_detalle_id IS NOT NULL THEN
    -- Actualizar cantidad_vendida
    UPDATE pedido_detalle
    SET cantidad_vendida = cantidad_vendida + NEW.cantidad
    WHERE id = NEW.pedido_detalle_id;
    
    -- Registrar movimiento de stock
    INSERT INTO movimientos_stock (
      pedido_detalle_id,
      tipo_movimiento,
      cantidad,
      saldo_anterior,
      saldo_nuevo,
      venta_id,
      created_by
    )
    SELECT 
      NEW.pedido_detalle_id,
      'VENTA'::tipo_movimiento_pedido,
      NEW.cantidad,
      pd.cantidad_disponible + NEW.cantidad, -- antes de la venta
      pd.cantidad_disponible, -- después de la venta
      NEW.id,
      auth.uid()
    FROM pedido_detalle pd
    WHERE pd.id = NEW.pedido_detalle_id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER venta_actualizar_stock
  AFTER INSERT ON ventas
  FOR EACH ROW
  EXECUTE FUNCTION trigger_venta_actualizar_stock();
```

### Trigger: Validar Stock Disponible

```sql
-- Función para validar stock antes de venta
CREATE OR REPLACE FUNCTION trigger_validar_stock_venta()
RETURNS TRIGGER AS $$
DECLARE
  stock_disponible INTEGER;
BEGIN
  IF NEW.pedido_detalle_id IS NOT NULL THEN
    -- Obtener stock disponible
    SELECT cantidad_disponible INTO stock_disponible
    FROM pedido_detalle
    WHERE id = NEW.pedido_detalle_id;
    
    -- Validar que haya suficiente stock
    IF stock_disponible < NEW.cantidad THEN
      RAISE EXCEPTION 'Stock insuficiente. Disponible: %, Solicitado: %', stock_disponible, NEW.cantidad;
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER validar_stock_antes_venta
  BEFORE INSERT ON ventas
  FOR EACH ROW
  EXECUTE FUNCTION trigger_validar_stock_venta();
```

---

## 🧪 DATOS DE PRUEBA

### Insertar Datos Iniciales

```sql
-- 1. Crear usuario Admin en Supabase Auth (hacer desde UI o API)
-- Email: admin@uesg.com, Password: Admin123!

-- 2. Obtener el UUID del admin de auth.users
-- Supongamos que es: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'

-- 3. Crear perfil Admin
INSERT INTO profiles (id, rol, nombres, apellidos, cedula, email, activo)
VALUES (
  'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  'ADMIN',
  'Administrador',
  'Sistema',
  '1234567890',
  'admin@uesg.com',
  TRUE
);

-- 4. Crear usuario Vendedor en Supabase Auth
-- Email: vendedor1@uesg.com, Password: Vend123!
-- UUID: 'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a22'

-- 5. Crear perfil Vendedor
INSERT INTO profiles (id, rol, nombres, apellidos, cedula, telefono, email, comision_base, activo)
VALUES (
  'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a22',
  'VENDEDOR',
  'Juan',
  'Pérez',
  '0987654321',
  '0999888777',
  'vendedor1@uesg.com',
  5.00, -- 5% de comisión
  TRUE
);

-- 6. Crear cliente de prueba
INSERT INTO clientes (vendedor_id, nombre, cedula, telefono, direccion, created_by)
VALUES (
  'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a22',
  'María González',
  '1122334455',
  '0987654321',
  'Av. Principal 123',
  'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a22'
);

-- 7. Crear ciclo de pedido
INSERT INTO ciclos_pedido (vendedor_id, ciclo, estado, cupo_maximo, created_by)
VALUES (
  'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a22',
  '2026-01',
  'ABIERTO',
  40,
  'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'
) RETURNING id;

-- Supongamos que el ID del ciclo es: 'c1eebc99-9c0b-4ef8-bb6d-6bb9bd380a33'

-- 8. Agregar productos al pedido
INSERT INTO pedido_detalle (ciclo_pedido_id, codigo_producto, descripcion, cantidad, tipo_movimiento, created_by)
VALUES 
  ('c1eebc99-9c0b-4ef8-bb6d-6bb9bd380a33', 'USGAHPN0EG002', 'Pantalón táctico', 5, 'ASIGNACION', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'),
  ('c1eebc99-9c0b-4ef8-bb6d-6bb9bd380a33', 'USGAHBE2EG004', 'Chaleco verde', 3, 'ASIGNACION', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11');
```

---

## 🧪 TESTING RLS

### Script de Prueba

```sql
-- PRUEBA 1: Como ADMIN, ver todos los vendedores
SET LOCAL ROLE authenticated;
SET LOCAL request.jwt.claims TO '{"sub": "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11"}';

SELECT * FROM profiles; -- Debe mostrar TODOS los perfiles

-- PRUEBA 2: Como VENDEDOR, ver solo su perfil
SET LOCAL request.jwt.claims TO '{"sub": "b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a22"}';

SELECT * FROM profiles; -- Debe mostrar SOLO su perfil

-- PRUEBA 3: Vendedor intenta ver clientes de otro vendedor (debe fallar)
SELECT * FROM clientes WHERE vendedor_id != 'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a22';
-- Resultado: 0 filas

-- PRUEBA 4: Vendedor puede crear cliente
INSERT INTO clientes (vendedor_id, nombre, telefono)
VALUES ('b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', 'Cliente Test', '0999000111');
-- Debe funcionar

-- PRUEBA 5: Vendedor NO puede cambiar su rol
UPDATE profiles SET rol = 'ADMIN' WHERE id = 'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a22';
-- Debe fallar (RLS lo bloquea)
```

---

*Documento continúa en parte 2...*
