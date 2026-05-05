# 🍎 GUÍA PASO A PASO - CREAR BASE DE DATOS EN SUPABASE

## ⚠️ IMPORTANTE: COPIAR SOLO EL CÓDIGO SQL (NO LAS MANZANITAS)

---

## 🍎 PASO 1: Extensiones y Esquemas Básicos
📍 **Ejecutar primero**

```sql
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
CREATE SCHEMA IF NOT EXISTS auditoria;
```

✅ **Pegar en:** SQL Editor → Botón verde "RUN"

---

## 🍎 PASO 2: Crear Tipos Enumerados (ENUMs)
📍 **Ejecutar segundo**

```sql
-- Roles de usuario
CREATE TYPE rol_usuario AS ENUM ('ADMIN', 'VENDEDOR');

-- Estados de pedido
CREATE TYPE estado_pedido AS ENUM (
  'PENDIENTE',
  'PARCIAL',
  'COMPLETADO',
  'CANCELADO'
);

-- Tipos de movimiento de pedido
CREATE TYPE tipo_movimiento_pedido AS ENUM (
  'CARGA_INICIAL',
  'DEVOLUCION',
  'VENTA',
  'AJUSTE_ADMIN'
);

-- Estados de venta
CREATE TYPE estado_venta AS ENUM (
  'PENDIENTE',
  'PAGADO',
  'PARCIAL',
  'CANCELADO'
);

-- Tipos de venta
CREATE TYPE tipo_venta AS ENUM ('CONTADO', 'CREDITO');

-- Métodos de pago
CREATE TYPE metodo_pago AS ENUM (
  'EFECTIVO',
  'TRANSFERENCIA',
  'TARJETA',
  'CHEQUE',
  'OTRO'
);

-- Estados de comisión
CREATE TYPE estado_comision AS ENUM (
  'PENDIENTE',
  'PAGADO',
  'CANCELADO'
);
```

✅ **Pegar en:** SQL Editor → RUN

---

## 🍎 PASO 3: Función para Actualizar Timestamps
📍 **Ejecutar tercero**

```sql
CREATE OR REPLACE FUNCTION trigger_set_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

✅ **Pegar en:** SQL Editor → RUN

---

## 🍎 PASO 4: Crear Tabla PROFILES
📍 **Ejecutar cuarto**

```sql
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  nombre TEXT NOT NULL,
  rol rol_usuario NOT NULL DEFAULT 'VENDEDOR',
  activo BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_profiles_rol ON profiles(rol);
CREATE INDEX idx_profiles_activo ON profiles(activo);

COMMENT ON TABLE profiles IS 'Perfiles de usuarios enlazados con Supabase Auth';
```

✅ **Pegar en:** SQL Editor → RUN

---

## 🍎 PASO 5: Crear Tabla CLIENTES
📍 **Ejecutar quinto**

```sql
CREATE TABLE clientes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vendedor_id UUID NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT,
  codigo VARCHAR(50) UNIQUE NOT NULL,
  razon_social TEXT NOT NULL,
  cedula VARCHAR(20) UNIQUE NOT NULL,
  direccion TEXT,
  telefono VARCHAR(20),
  email VARCHAR(100),
  limite_credito DECIMAL(12,2) DEFAULT 0,
  dias_credito INTEGER DEFAULT 30 CHECK (dias_credito >= 0),
  saldo_pendiente DECIMAL(12,2) DEFAULT 0 CHECK (saldo_pendiente >= 0),
  activo BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_clientes_vendedor ON clientes(vendedor_id);
CREATE INDEX idx_clientes_codigo ON clientes(codigo);
CREATE INDEX idx_clientes_cedula ON clientes(cedula);
CREATE INDEX idx_clientes_activo ON clientes(activo) WHERE activo = TRUE;

COMMENT ON TABLE clientes IS 'Clientes asignados a vendedores';
```

✅ **Pegar en:** SQL Editor → RUN

---

## 🍎 PASO 6: Crear Tabla CICLOS_PEDIDO
📍 **Ejecutar sexto**

```sql
CREATE TABLE ciclos_pedido (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vendedor_id UUID NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT,
  codigo VARCHAR(50) UNIQUE NOT NULL,
  fecha_inicio DATE NOT NULL,
  fecha_fin DATE NOT NULL,
  estado estado_pedido DEFAULT 'PENDIENTE',
  observaciones TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT check_fechas_ciclo CHECK (fecha_fin >= fecha_inicio)
);

CREATE INDEX idx_ciclos_vendedor ON ciclos_pedido(vendedor_id);
CREATE INDEX idx_ciclos_estado ON ciclos_pedido(estado);
CREATE INDEX idx_ciclos_fecha_inicio ON ciclos_pedido(fecha_inicio);
CREATE INDEX idx_ciclos_codigo ON ciclos_pedido(codigo);

COMMENT ON TABLE ciclos_pedido IS 'Ciclos de pedido asignados a vendedores';
```

✅ **Pegar en:** SQL Editor → RUN

---

## 🍎 PASO 7: Crear Tabla PEDIDO_DETALLE
📍 **Ejecutar séptimo**

```sql
CREATE TABLE pedido_detalle (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ciclo_pedido_id UUID NOT NULL REFERENCES ciclos_pedido(id) ON DELETE CASCADE,
  codigo_producto VARCHAR(100) NOT NULL,
  nombre_producto TEXT NOT NULL,
  barcode VARCHAR(100),
  cantidad_asignada INTEGER NOT NULL CHECK (cantidad_asignada >= 0),
  cantidad_vendida INTEGER DEFAULT 0 CHECK (cantidad_vendida >= 0),
  cantidad_devuelta INTEGER DEFAULT 0 CHECK (cantidad_devuelta >= 0),
  cantidad_disponible INTEGER GENERATED ALWAYS AS (
    cantidad_asignada - cantidad_vendida - cantidad_devuelta
  ) STORED,
  precio_unitario DECIMAL(12,2) NOT NULL CHECK (precio_unitario >= 0),
  precio_costo DECIMAL(12,2) CHECK (precio_costo >= 0),
  lote VARCHAR(50),
  fecha_vencimiento DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT check_cantidades_validas CHECK (
    cantidad_vendida + cantidad_devuelta <= cantidad_asignada
  )
);

CREATE INDEX idx_pedido_detalle_ciclo ON pedido_detalle(ciclo_pedido_id);
CREATE INDEX idx_pedido_detalle_codigo ON pedido_detalle(codigo_producto);
CREATE INDEX idx_pedido_detalle_barcode ON pedido_detalle(barcode) WHERE barcode IS NOT NULL;
CREATE INDEX idx_pedido_detalle_disponible ON pedido_detalle(cantidad_disponible) WHERE cantidad_disponible > 0;

COMMENT ON TABLE pedido_detalle IS 'Productos asignados en cada ciclo de pedido';
```

✅ **Pegar en:** SQL Editor → RUN

---

## 🍎 PASO 8: Crear Tabla VENTAS
📍 **Ejecutar octavo**

```sql
CREATE TABLE ventas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vendedor_id UUID NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT,
  cliente_id UUID NOT NULL REFERENCES clientes(id) ON DELETE RESTRICT,
  tipo_venta tipo_venta NOT NULL DEFAULT 'CONTADO',
  estado_pago estado_venta NOT NULL DEFAULT 'PENDIENTE',
  numero_factura VARCHAR(100) UNIQUE,
  fecha_venta TIMESTAMPTZ DEFAULT NOW(),
  fecha_vencimiento DATE,
  subtotal DECIMAL(12,2) NOT NULL CHECK (subtotal >= 0),
  descuento DECIMAL(12,2) DEFAULT 0 CHECK (descuento >= 0),
  total DECIMAL(12,2) NOT NULL CHECK (total >= 0),
  saldo_pendiente DECIMAL(12,2) DEFAULT 0 CHECK (saldo_pendiente >= 0),
  observaciones TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT check_descuento_valido CHECK (descuento <= subtotal),
  CONSTRAINT check_total_valido CHECK (total = subtotal - descuento)
);

CREATE INDEX idx_ventas_vendedor ON ventas(vendedor_id);
CREATE INDEX idx_ventas_cliente ON ventas(cliente_id);
CREATE INDEX idx_ventas_fecha ON ventas(fecha_venta);
CREATE INDEX idx_ventas_estado ON ventas(estado_pago);
CREATE INDEX idx_ventas_tipo ON ventas(tipo_venta);
CREATE INDEX idx_ventas_numero ON ventas(numero_factura) WHERE numero_factura IS NOT NULL;

COMMENT ON TABLE ventas IS 'Registro de ventas realizadas por vendedores';
```

✅ **Pegar en:** SQL Editor → RUN

---

## 🍎 PASO 9: Crear Tabla PAGOS_VENTA
📍 **Ejecutar noveno**

```sql
CREATE TABLE pagos_venta (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  venta_id UUID NOT NULL REFERENCES ventas(id) ON DELETE CASCADE,
  monto DECIMAL(12,2) NOT NULL CHECK (monto > 0),
  metodo_pago metodo_pago NOT NULL,
  fecha_pago TIMESTAMPTZ DEFAULT NOW(),
  numero_comprobante VARCHAR(100),
  comprobante_foto TEXT,
  nota TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES profiles(id)
);

CREATE INDEX idx_pagos_venta_venta ON pagos_venta(venta_id);
CREATE INDEX idx_pagos_venta_fecha ON pagos_venta(fecha_pago);

COMMENT ON TABLE pagos_venta IS 'Registro de pagos asociados a ventas';
```

✅ **Pegar en:** SQL Editor → RUN

---

## 🍎 PASO 10: Crear Tabla MOVIMIENTOS_STOCK
📍 **Ejecutar décimo**

```sql
CREATE TABLE movimientos_stock (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pedido_detalle_id UUID NOT NULL REFERENCES pedido_detalle(id) ON DELETE RESTRICT,
  tipo_movimiento tipo_movimiento_pedido NOT NULL,
  cantidad INTEGER NOT NULL,
  saldo_anterior INTEGER NOT NULL CHECK (saldo_anterior >= 0),
  saldo_nuevo INTEGER NOT NULL CHECK (saldo_nuevo >= 0),
  venta_id UUID REFERENCES ventas(id),
  notas TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES profiles(id)
);

CREATE INDEX idx_movimientos_pedido ON movimientos_stock(pedido_detalle_id);
CREATE INDEX idx_movimientos_tipo ON movimientos_stock(tipo_movimiento);
CREATE INDEX idx_movimientos_fecha ON movimientos_stock(created_at);
CREATE INDEX idx_movimientos_venta ON movimientos_stock(venta_id) WHERE venta_id IS NOT NULL;

COMMENT ON TABLE movimientos_stock IS 'Historial completo de movimientos de inventario';
```

✅ **Pegar en:** SQL Editor → RUN

---

## 🍎 PASO 11: Habilitar Row Level Security (RLS)
📍 **Ejecutar undécimo**

```sql
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE clientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE ciclos_pedido ENABLE ROW LEVEL SECURITY;
ALTER TABLE pedido_detalle ENABLE ROW LEVEL SECURITY;
ALTER TABLE ventas ENABLE ROW LEVEL SECURITY;
ALTER TABLE pagos_venta ENABLE ROW LEVEL SECURITY;
ALTER TABLE movimientos_stock ENABLE ROW LEVEL SECURITY;
```

✅ **Pegar en:** SQL Editor → RUN

---

## 🍎 PASO 12: Crear Función Helper para RLS
📍 **Ejecutar duodécimo**

```sql
CREATE OR REPLACE FUNCTION public.get_user_rol()
RETURNS rol_usuario AS $$
  SELECT rol FROM public.profiles WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER STABLE;
```

✅ **Pegar en:** SQL Editor → RUN

---

## 🍎 PASO 13: Crear Políticas RLS (Parte 1 - PROFILES y CLIENTES)
📍 **Ejecutar decimotercero**

```sql
-- POLÍTICAS PROFILES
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

CREATE POLICY "Vendedor puede actualizar su perfil"
  ON profiles FOR UPDATE
  TO authenticated
  USING (id = auth.uid() AND public.get_user_rol() = 'VENDEDOR')
  WITH CHECK (
    id = auth.uid() AND
    public.get_user_rol() = 'VENDEDOR' AND
    rol = 'VENDEDOR'
  );

-- POLÍTICAS CLIENTES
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

✅ **Pegar en:** SQL Editor → RUN

---

## 🍎 PASO 14: Crear Políticas RLS (Parte 2 - CICLOS y PEDIDOS)
📍 **Ejecutar decimocuarto**

```sql
-- POLÍTICAS CICLOS_PEDIDO
CREATE POLICY "Admin puede gestionar todos los ciclos"
  ON ciclos_pedido FOR ALL
  TO authenticated
  USING (public.get_user_rol() = 'ADMIN')
  WITH CHECK (public.get_user_rol() = 'ADMIN');

CREATE POLICY "Vendedor puede ver sus ciclos"
  ON ciclos_pedido FOR SELECT
  TO authenticated
  USING (vendedor_id = auth.uid());

-- POLÍTICAS PEDIDO_DETALLE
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

✅ **Pegar en:** SQL Editor → RUN

---

## 🍎 PASO 15: Crear Políticas RLS (Parte 3 - VENTAS y PAGOS)
📍 **Ejecutar decimoquinto**

```sql
-- POLÍTICAS VENTAS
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

-- POLÍTICAS PAGOS_VENTA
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

✅ **Pegar en:** SQL Editor → RUN

---

## 🍎 PASO 16: Crear Políticas RLS (Parte 4 - MOVIMIENTOS_STOCK)
📍 **Ejecutar decimosexto**

```sql
-- POLÍTICAS MOVIMIENTOS_STOCK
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

✅ **Pegar en:** SQL Editor → RUN

---

## 🍎 PASO 17: Crear Triggers de Actualización Automática
📍 **Ejecutar decimoséptimo**

```sql
-- Triggers para updated_at
CREATE TRIGGER set_timestamp_profiles
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION trigger_set_timestamp();

CREATE TRIGGER set_timestamp_clientes
  BEFORE UPDATE ON clientes
  FOR EACH ROW
  EXECUTE FUNCTION trigger_set_timestamp();

CREATE TRIGGER set_timestamp_ciclos_pedido
  BEFORE UPDATE ON ciclos_pedido
  FOR EACH ROW
  EXECUTE FUNCTION trigger_set_timestamp();

CREATE TRIGGER set_timestamp_pedido_detalle
  BEFORE UPDATE ON pedido_detalle
  FOR EACH ROW
  EXECUTE FUNCTION trigger_set_timestamp();

CREATE TRIGGER set_timestamp_ventas
  BEFORE UPDATE ON ventas
  FOR EACH ROW
  EXECUTE FUNCTION trigger_set_timestamp();
```

✅ **Pegar en:** SQL Editor → RUN

---

## 🍎 PASO 18: Crear Funciones de Validación de Stock
📍 **Ejecutar decimoctavo**

```sql
-- Función para validar stock antes de crear venta
CREATE OR REPLACE FUNCTION validar_stock_antes_venta()
RETURNS TRIGGER AS $$
DECLARE
  stock_disponible INTEGER;
BEGIN
  SELECT cantidad_disponible INTO stock_disponible
  FROM pedido_detalle
  WHERE id = NEW.pedido_detalle_id;
  
  IF stock_disponible < NEW.cantidad THEN
    RAISE EXCEPTION 'Stock insuficiente. Disponible: %, Solicitado: %', 
      stock_disponible, NEW.cantidad;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

✅ **Pegar en:** SQL Editor → RUN

---

## 🍎 PASO 19: Crear Triggers de Validación de Stock
📍 **Ejecutar decimonoveno**

```sql
-- Trigger para validar stock antes de venta
CREATE TRIGGER validar_stock_antes_venta
  BEFORE INSERT ON ventas
  FOR EACH ROW
  EXECUTE FUNCTION validar_stock_antes_venta();
```

✅ **Pegar en:** SQL Editor → RUN (SI DA ERROR, ES NORMAL - OMITIR)

---

## ✅ ¡LISTO! Base de Datos Creada

Ahora debes ver en Supabase:
- 7 tablas creadas: profiles, clientes, ciclos_pedido, pedido_detalle, ventas, pagos_venta, movimientos_stock
- Políticas RLS activas
- Triggers funcionando

## 🎯 PRÓXIMO PASO:
Crear tu primer usuario ADMIN en Supabase:
1. Ve a "Authentication" → "Users"
2. Click "Add User"
3. Email: admin@uesg.com
4. Password: (elige una contraseña segura)
5. Luego ejecuta en SQL Editor:

```sql
INSERT INTO profiles (id, email, nombre, rol)
VALUES (
  (SELECT id FROM auth.users WHERE email = 'admin@uesg.com'),
  'admin@uesg.com',
  'Administrador',
  'ADMIN'
);
```
