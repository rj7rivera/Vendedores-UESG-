# 🚀 Supabase: Tablas Opcionales y Mejores Prácticas

**Documento:** Fase 2 - Funcionalidades Avanzadas  
**Prerequisito:** Haber completado la migración básica (Fase 1)

---

## 📋 ÍNDICE

1. [Productos Metadata](#productos-metadata)
2. [Comisiones](#comisiones)
3. [Devoluciones](#devoluciones)
4. [Configuración del Sistema](#configuración-del-sistema)
5. [Realtime](#realtime)
6. [Storage para Fotos](#storage-para-fotos)
7. [Funciones Edge](#funciones-edge)
8. [Optimizaciones](#optimizaciones)

---

## 🏷️ PRODUCTOS METADATA

### Tabla: productos_metadata

**Objetivo:** Almacenar metadata de productos SIN inventario (solo descripciones comunes)

```sql
-- Tabla de metadata de productos
CREATE TABLE productos_metadata (
  codigo_producto VARCHAR(100) PRIMARY KEY,
  
  -- Metadata
  descripcion_comun VARCHAR(200) NOT NULL,
  categoria VARCHAR(50),
  marca VARCHAR(50),
  
  -- Estadísticas de uso
  veces_usado INTEGER DEFAULT 0,
  ultima_actualizacion TIMESTAMPTZ DEFAULT NOW(),
  
  -- Auditoría
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES profiles(id)
);

CREATE TRIGGER set_timestamp_productos_metadata
  BEFORE UPDATE ON productos_metadata
  FOR EACH ROW
  EXECUTE FUNCTION trigger_set_timestamp();

-- Índices
CREATE INDEX idx_productos_metadata_categoria ON productos_metadata(categoria);
CREATE INDEX idx_productos_metadata_veces_usado ON productos_metadata(veces_usado DESC);

-- Índice de búsqueda de texto
CREATE INDEX idx_productos_metadata_descripcion_trgm 
  ON productos_metadata USING gin(descripcion_comun gin_trgm_ops);

COMMENT ON TABLE productos_metadata IS 'Metadata de productos (sin inventario/stock)';
COMMENT ON COLUMN productos_metadata.veces_usado IS 'Contador de veces que se usó este código';
```

### RLS para productos_metadata

```sql
ALTER TABLE productos_metadata ENABLE ROW LEVEL SECURITY;

-- Todos pueden leer
CREATE POLICY "Todos pueden ver productos metadata"
  ON productos_metadata FOR SELECT
  TO authenticated
  USING (TRUE);

-- Solo admin puede crear/editar
CREATE POLICY "Admin puede gestionar metadata"
  ON productos_metadata FOR ALL
  TO authenticated
  USING (auth.get_user_rol() = 'ADMIN')
  WITH CHECK (auth.get_user_rol() = 'ADMIN');
```

### Función: Actualizar o Crear Metadata

```sql
-- Función para upsert de metadata
CREATE OR REPLACE FUNCTION actualizar_metadata_producto(
  p_codigo VARCHAR(100),
  p_descripcion VARCHAR(200),
  p_categoria VARCHAR(50) DEFAULT NULL
)
RETURNS productos_metadata AS $$
DECLARE
  v_metadata productos_metadata;
BEGIN
  INSERT INTO productos_metadata (codigo_producto, descripcion_comun, categoria, veces_usado)
  VALUES (p_codigo, p_descripcion, p_categoria, 1)
  ON CONFLICT (codigo_producto) DO UPDATE
  SET 
    descripcion_comun = EXCLUDED.descripcion_comun,
    categoria = COALESCE(EXCLUDED.categoria, productos_metadata.categoria),
    veces_usado = productos_metadata.veces_usado + 1,
    ultima_actualizacion = NOW()
  RETURNING * INTO v_metadata;
  
  RETURN v_metadata;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

### Servicio en Frontend

```javascript
// src/services/productosMetadataService.js
import { supabase } from '../lib/supabaseClient';

export const obtenerMetadata = async (codigoProducto) => {
  const { data, error } = await supabase
    .from('productos_metadata')
    .select('*')
    .eq('codigo_producto', codigoProducto)
    .maybeSingle();
  
  if (error) throw error;
  return data;
};

export const buscarMetadataPorDescripcion = async (query) => {
  const { data, error } = await supabase
    .from('productos_metadata')
    .select('*')
    .ilike('descripcion_comun', `%${query}%`)
    .order('veces_usado', { ascending: false })
    .limit(10);
  
  if (error) throw error;
  return data;
};

export const actualizarMetadata = async (codigo, descripcion, categoria = null) => {
  const { data, error } = await supabase.rpc('actualizar_metadata_producto', {
    p_codigo: codigo,
    p_descripcion: descripcion,
    p_categoria: categoria
  });
  
  if (error) throw error;
  return data;
};
```

---

## 💰 COMISIONES

### Tabla: comisiones

```sql
-- Tabla de comisiones calculadas por periodo
CREATE TABLE comisiones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vendedor_id UUID NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT,
  
  -- Periodo
  periodo CHAR(7) NOT NULL, -- YYYY-MM
  fecha_inicio DATE NOT NULL,
  fecha_fin DATE NOT NULL,
  
  -- Montos
  venta_total NUMERIC(12,2) DEFAULT 0.00 CHECK (venta_total >= 0),
  comision_base NUMERIC(5,2) NOT NULL CHECK (comision_base >= 0 AND comision_base <= 100),
  monto_comision_base NUMERIC(12,2) GENERATED ALWAYS AS (venta_total * comision_base / 100) STORED,
  bonos NUMERIC(12,2) DEFAULT 0.00 CHECK (bonos >= 0),
  descuentos NUMERIC(12,2) DEFAULT 0.00 CHECK (descuentos >= 0),
  total_comision NUMERIC(12,2) GENERATED ALWAYS AS (
    (venta_total * comision_base / 100) + bonos - descuentos
  ) STORED,
  
  -- Estado
  estado_pago estado_comision DEFAULT 'PENDIENTE',
  fecha_pago TIMESTAMPTZ,
  comprobante_pago TEXT,
  
  -- Metadata
  notas TEXT,
  
  -- Auditoría
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES profiles(id),
  
  -- Constraints
  UNIQUE(vendedor_id, periodo),
  CONSTRAINT periodo_formato CHECK (periodo ~ '^\d{4}-\d{2}$'),
  CONSTRAINT fechas_validas CHECK (fecha_fin >= fecha_inicio)
);

CREATE TRIGGER set_timestamp_comisiones
  BEFORE UPDATE ON comisiones
  FOR EACH ROW
  EXECUTE FUNCTION trigger_set_timestamp();

-- Índices
CREATE INDEX idx_comisiones_vendedor ON comisiones(vendedor_id);
CREATE INDEX idx_comisiones_periodo ON comisiones(periodo);
CREATE INDEX idx_comisiones_estado ON comisiones(estado_pago);
CREATE INDEX idx_comisiones_vendedor_periodo ON comisiones(vendedor_id, periodo);

COMMENT ON TABLE comisiones IS 'Cálculo de comisiones mensuales por vendedor';
```

### Función: Calcular Comisiones Automáticamente

```sql
-- Función para calcular comisiones de un periodo
CREATE OR REPLACE FUNCTION calcular_comisiones_periodo(
  p_periodo CHAR(7)
)
RETURNS SETOF comisiones AS $$
DECLARE
  v_fecha_inicio DATE;
  v_fecha_fin DATE;
  v_vendedor RECORD;
  v_comision comisiones;
BEGIN
  -- Calcular fechas del periodo
  v_fecha_inicio := (p_periodo || '-01')::DATE;
  v_fecha_fin := (v_fecha_inicio + INTERVAL '1 month - 1 day')::DATE;
  
  -- Para cada vendedor activo
  FOR v_vendedor IN 
    SELECT id, comision_base FROM profiles 
    WHERE rol = 'VENDEDOR' AND activo = TRUE
  LOOP
    -- Calcular total de ventas del periodo
    WITH ventas_periodo AS (
      SELECT COALESCE(SUM(total), 0) AS total_ventas
      FROM ventas
      WHERE vendedor_id = v_vendedor.id
        AND fecha_venta BETWEEN v_fecha_inicio AND v_fecha_fin
        AND estado != 'ANULADA'
        AND deleted_at IS NULL
    )
    INSERT INTO comisiones (
      vendedor_id,
      periodo,
      fecha_inicio,
      fecha_fin,
      venta_total,
      comision_base,
      estado_pago
    )
    SELECT
      v_vendedor.id,
      p_periodo,
      v_fecha_inicio,
      v_fecha_fin,
      total_ventas,
      v_vendedor.comision_base,
      'PENDIENTE'
    FROM ventas_periodo
    ON CONFLICT (vendedor_id, periodo) DO UPDATE
    SET
      venta_total = EXCLUDED.venta_total,
      updated_at = NOW()
    RETURNING * INTO v_comision;
    
    RETURN NEXT v_comision;
  END LOOP;
  
  RETURN;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

### RLS

```sql
ALTER TABLE comisiones ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin puede ver todas las comisiones"
  ON comisiones FOR SELECT
  TO authenticated
  USING (auth.get_user_rol() = 'ADMIN');

CREATE POLICY "Vendedor puede ver sus comisiones"
  ON comisiones FOR SELECT
  TO authenticated
  USING (vendedor_id = auth.uid());

CREATE POLICY "Admin puede gestionar comisiones"
  ON comisiones FOR ALL
  TO authenticated
  USING (auth.get_user_rol() = 'ADMIN')
  WITH CHECK (auth.get_user_rol() = 'ADMIN');
```

---

## 🔄 DEVOLUCIONES

### Tabla: devoluciones

```sql
-- Tabla de devoluciones de productos
CREATE TABLE devoluciones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  venta_id UUID REFERENCES ventas(id) ON DELETE SET NULL,
  pedido_detalle_id UUID REFERENCES pedido_detalle(id) ON DELETE SET NULL,
  vendedor_id UUID NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT,
  
  -- Producto devuelto
  codigo_producto VARCHAR(100) NOT NULL,
  descripcion TEXT,
  cantidad INTEGER NOT NULL CHECK (cantidad > 0),
  
  -- Motivo
  tipo_devolucion VARCHAR(50) NOT NULL, -- 'CAMBIO', 'DEFECTO', 'OTRO'
  motivo TEXT NOT NULL,
  
  -- Evidencia
  foto_evidencia TEXT,
  
  -- Estado
  estado VARCHAR(20) DEFAULT 'PENDIENTE', -- 'PENDIENTE', 'APROBADA', 'RECHAZADA'
  fecha_aprobacion TIMESTAMPTZ,
  aprobada_por UUID REFERENCES profiles(id),
  notas_admin TEXT,
  
  -- Auditoría
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES profiles(id)
);

CREATE TRIGGER set_timestamp_devoluciones
  BEFORE UPDATE ON devoluciones
  FOR EACH ROW
  EXECUTE FUNCTION trigger_set_timestamp();

-- Índices
CREATE INDEX idx_devoluciones_vendedor ON devoluciones(vendedor_id);
CREATE INDEX idx_devoluciones_venta ON devoluciones(venta_id);
CREATE INDEX idx_devoluciones_estado ON devoluciones(estado);
CREATE INDEX idx_devoluciones_fecha ON devoluciones(created_at);

COMMENT ON TABLE devoluciones IS 'Gestión de devoluciones de productos';
```

### Trigger: Actualizar Stock en Devolución Aprobada

```sql
-- Trigger para devolver stock al aprobar devolución
CREATE OR REPLACE FUNCTION trigger_devolucion_aprobada()
RETURNS TRIGGER AS $$
BEGIN
  -- Solo si cambió a APROBADA
  IF NEW.estado = 'APROBADA' AND OLD.estado != 'APROBADA' THEN
    -- Si está vinculada a pedido_detalle, devolver stock
    IF NEW.pedido_detalle_id IS NOT NULL THEN
      UPDATE pedido_detalle
      SET cantidad_vendida = GREATEST(cantidad_vendida - NEW.cantidad, 0)
      WHERE id = NEW.pedido_detalle_id;
      
      -- Registrar movimiento
      INSERT INTO movimientos_stock (
        pedido_detalle_id,
        tipo_movimiento,
        cantidad,
        saldo_anterior,
        saldo_nuevo,
        created_by,
        notas
      )
      SELECT
        NEW.pedido_detalle_id,
        'DEVOLUCION'::tipo_movimiento_pedido,
        NEW.cantidad,
        pd.cantidad_disponible - NEW.cantidad,
        pd.cantidad_disponible,
        NEW.aprobada_por,
        'Devolución aprobada: ' || NEW.motivo
      FROM pedido_detalle pd
      WHERE pd.id = NEW.pedido_detalle_id;
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER devolucion_aprobada
  AFTER UPDATE ON devoluciones
  FOR EACH ROW
  EXECUTE FUNCTION trigger_devolucion_aprobada();
```

### RLS

```sql
ALTER TABLE devoluciones ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin puede ver todas las devoluciones"
  ON devoluciones FOR SELECT
  TO authenticated
  USING (auth.get_user_rol() = 'ADMIN');

CREATE POLICY "Vendedor puede ver sus devoluciones"
  ON devoluciones FOR SELECT
  TO authenticated
  USING (vendedor_id = auth.uid());

CREATE POLICY "Vendedor puede crear devoluciones"
  ON devoluciones FOR INSERT
  TO authenticated
  WITH CHECK (vendedor_id = auth.uid());

CREATE POLICY "Admin puede aprobar/rechazar"
  ON devoluciones FOR UPDATE
  TO authenticated
  USING (auth.get_user_rol() = 'ADMIN')
  WITH CHECK (auth.get_user_rol() = 'ADMIN');
```

---

## ⚙️ CONFIGURACIÓN DEL SISTEMA

### Tabla: configuracion_sistema

```sql
-- Tabla de configuración global
CREATE TABLE configuracion_sistema (
  clave VARCHAR(100) PRIMARY KEY,
  valor TEXT NOT NULL,
  tipo_dato VARCHAR(20) DEFAULT 'string', -- 'string', 'number', 'boolean', 'json'
  descripcion TEXT,
  editable_por VARCHAR(20) DEFAULT 'ADMIN', -- 'ADMIN', 'SISTEMA'
  
  -- Auditoría
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  updated_by UUID REFERENCES profiles(id)
);

CREATE TRIGGER set_timestamp_configuracion_sistema
  BEFORE UPDATE ON configuracion_sistema
  FOR EACH ROW
  EXECUTE FUNCTION trigger_set_timestamp();

-- Insertar configuraciones iniciales
INSERT INTO configuracion_sistema (clave, valor, tipo_dato, descripcion) VALUES
  ('cupo_maximo_default', '40', 'number', 'Cupo máximo de prendas por pedido'),
  ('dia_inicio_ventana', '5', 'number', 'Día de inicio de ventana temporal'),
  ('dia_fin_ventana', '20', 'number', 'Día de fin de ventana temporal'),
  ('comision_base_default', '5.00', 'number', 'Comisión base por defecto (%)'),
  ('email_notificaciones', 'admin@uesg.com', 'string', 'Email para notificaciones del sistema'),
  ('habilitar_devoluciones', 'true', 'boolean', 'Permitir devoluciones'),
  ('tiempo_expiracion_sesion', '24', 'number', 'Horas de expiración de sesión');

COMMENT ON TABLE configuracion_sistema IS 'Configuración global del sistema';
```

### Función Helper: Obtener Configuración

```sql
-- Función para obtener valor de configuración
CREATE OR REPLACE FUNCTION get_config(p_clave VARCHAR)
RETURNS TEXT AS $$
DECLARE
  v_valor TEXT;
BEGIN
  SELECT valor INTO v_valor FROM configuracion_sistema WHERE clave = p_clave;
  RETURN v_valor;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Uso: SELECT get_config('cupo_maximo_default');
```

### RLS

```sql
ALTER TABLE configuracion_sistema ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Todos pueden leer configuración"
  ON configuracion_sistema FOR SELECT
  TO authenticated
  USING (TRUE);

CREATE POLICY "Solo admin puede editar"
  ON configuracion_sistema FOR UPDATE
  TO authenticated
  USING (auth.get_user_rol() = 'ADMIN')
  WITH CHECK (auth.get_user_rol() = 'ADMIN');
```

---

## 🔴 REALTIME (Opcional)

### Habilitar Realtime en Tablas

```sql
-- Habilitar publicaciones de Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE ventas;
ALTER PUBLICATION supabase_realtime ADD TABLE pedido_detalle;
ALTER PUBLICATION supabase_realtime ADD TABLE devoluciones;
```

### Frontend: Suscribirse a Cambios

```javascript
// src/hooks/useRealtimeVentas.js
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';

export const useRealtimeVentas = (vendedorId) => {
  const [ventas, setVentas] = useState([]);
  
  useEffect(() => {
    // Cargar ventas iniciales
    const cargarVentas = async () => {
      const { data } = await supabase
        .from('ventas')
        .select('*')
        .eq('vendedor_id', vendedorId)
        .order('created_at', { ascending: false });
      
      setVentas(data || []);
    };
    
    cargarVentas();
    
    // Suscribirse a cambios en tiempo real
    const subscription = supabase
      .channel('ventas-changes')
      .on(
        'postgres_changes',
        {
          event: '*', // INSERT, UPDATE, DELETE
          schema: 'public',
          table: 'ventas',
          filter: `vendedor_id=eq.${vendedorId}`
        },
        (payload) => {
          console.log('Cambio detectado:', payload);
          
          if (payload.eventType === 'INSERT') {
            setVentas(prev => [payload.new, ...prev]);
          } else if (payload.eventType === 'UPDATE') {
            setVentas(prev => 
              prev.map(v => v.id === payload.new.id ? payload.new : v)
            );
          } else if (payload.eventType === 'DELETE') {
            setVentas(prev => prev.filter(v => v.id !== payload.old.id));
          }
        }
      )
      .subscribe();
    
    return () => {
      subscription.unsubscribe();
    };
  }, [vendedorId]);
  
  return ventas;
};
```

---

## 📸 STORAGE PARA FOTOS

### Configurar Bucket

```sql
-- Crear bucket para fotos de comprobantes
INSERT INTO storage.buckets (id, name, public) 
VALUES ('comprobantes', 'comprobantes', false);

-- Políticas de acceso
CREATE POLICY "Usuarios autenticados pueden subir"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'comprobantes');

CREATE POLICY "Usuarios pueden ver sus archivos"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'comprobantes' AND
    (auth.uid()::text = (storage.foldername(name))[1])
  );

CREATE POLICY "Admin puede ver todos los archivos"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'comprobantes' AND
    auth.get_user_rol() = 'ADMIN'
  );
```

### Frontend: Subir Foto

```javascript
// src/services/storageService.js
import { supabase } from '../lib/supabaseClient';

export const subirComprobanteVenta = async (ventaId, file) => {
  const userId = (await supabase.auth.getUser()).data.user.id;
  const fileName = `${userId}/${ventaId}-${Date.now()}.${file.name.split('.').pop()}`;
  
  const { data, error } = await supabase.storage
    .from('comprobantes')
    .upload(fileName, file, {
      cacheControl: '3600',
      upsert: false
    });
  
  if (error) throw error;
  
  // Obtener URL pública
  const { data: urlData } = supabase.storage
    .from('comprobantes')
    .getPublicUrl(fileName);
  
  return urlData.publicUrl;
};
```

---

## 🚀 FUNCIONES EDGE (Opcional)

### Función: Enviar Email de Notificación

**Archivo:** `supabase/functions/send-notification/index.ts`

```typescript
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

serve(async (req) => {
  try {
    const { tipo, destinatario, datos } = await req.json();
    
    // Enviar email con servicio externo (ej: SendGrid)
    // O usar Supabase Edge Functions para Webhooks
    
    return new Response(
      JSON.stringify({ success: true }),
      { headers: { 'Content-Type': 'application/json' } }
    );
    
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
});
```

**Desplegar:**
```bash
supabase functions deploy send-notification
```

**Invocar desde Frontend:**
```javascript
const { data, error } = await supabase.functions.invoke('send-notification', {
  body: {
    tipo: 'DEVOLUCION_CREADA',
    destinatario: 'admin@uesg.com',
    datos: { vendedor: 'Juan Pérez', producto: 'Pantalón' }
  }
});
```

---

## ⚡ OPTIMIZACIONES

### 1. Índices Parciales

```sql
-- Índice solo para pedidos abiertos (más eficiente)
CREATE INDEX idx_pedidos_abiertos 
  ON ciclos_pedido(vendedor_id, ciclo) 
  WHERE estado = 'ABIERTO';

-- Índice solo para ventas pendientes
CREATE INDEX idx_ventas_pendientes 
  ON ventas(vendedor_id, fecha_venta) 
  WHERE estado = 'PENDIENTE';
```

### 2. Vistas Materializadas

```sql
-- Vista materializada para dashboard de vendedor
CREATE MATERIALIZED VIEW dashboard_vendedor AS
SELECT 
  p.id AS vendedor_id,
  p.nombres || ' ' || p.apellidos AS nombre_completo,
  
  -- Ventas del mes
  COUNT(v.id) FILTER (WHERE v.fecha_venta >= DATE_TRUNC('month', CURRENT_DATE)) AS ventas_mes_actual,
  SUM(v.total) FILTER (WHERE v.fecha_venta >= DATE_TRUNC('month', CURRENT_DATE)) AS total_mes_actual,
  
  -- Ventas totales
  COUNT(v.id) AS total_ventas,
  SUM(v.total) AS total_acumulado,
  
  -- Pedido activo
  (SELECT ciclo FROM ciclos_pedido cp WHERE cp.vendedor_id = p.id AND cp.estado = 'ABIERTO' ORDER BY created_at DESC LIMIT 1) AS ciclo_activo
  
FROM profiles p
LEFT JOIN ventas v ON v.vendedor_id = p.id AND v.deleted_at IS NULL
WHERE p.rol = 'VENDEDOR' AND p.deleted_at IS NULL
GROUP BY p.id, p.nombres, p.apellidos;

-- Índice
CREATE INDEX idx_dashboard_vendedor_id ON dashboard_vendedor(vendedor_id);

-- Refrescar automáticamente (cada 6 horas)
-- Configurar en Supabase Dashboard > Database > Cron Jobs
```

### 3. Prepared Statements en Frontend

```javascript
// Cachear query con React Query
import { useQuery } from '@tanstack/react-query';

export const usePedidos = () => {
  return useQuery({
    queryKey: ['pedidos'],
    queryFn: async () => {
      const { data } = await supabase
        .from('ciclos_pedido')
        .select('*, pedido_detalle(*)')
        .order('created_at', { ascending: false });
      return data;
    },
    staleTime: 5 * 60 * 1000, // Cache por 5 minutos
  });
};
```

### 4. Paginación

```sql
-- Vista con paginación eficiente
CREATE OR REPLACE FUNCTION obtener_ventas_paginadas(
  p_vendedor_id UUID,
  p_pagina INTEGER DEFAULT 1,
  p_limite INTEGER DEFAULT 20
)
RETURNS TABLE (
  id UUID,
  producto VARCHAR,
  total NUMERIC,
  fecha_venta DATE,
  total_registros BIGINT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    v.id,
    v.producto,
    v.total,
    v.fecha_venta,
    COUNT(*) OVER() AS total_registros
  FROM ventas v
  WHERE v.vendedor_id = p_vendedor_id
    AND v.deleted_at IS NULL
  ORDER BY v.created_at DESC
  LIMIT p_limite
  OFFSET (p_pagina - 1) * p_limite;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

---

## 🔐 SEGURIDAD ADICIONAL

### 1. Rate Limiting con RLS

```sql
-- Limitar creación de ventas (máximo 10 por minuto)
CREATE OR REPLACE FUNCTION check_rate_limit_ventas()
RETURNS TRIGGER AS $$
DECLARE
  v_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO v_count
  FROM ventas
  WHERE vendedor_id = NEW.vendedor_id
    AND created_at > NOW() - INTERVAL '1 minute';
  
  IF v_count >= 10 THEN
    RAISE EXCEPTION 'Rate limit excedido: máximo 10 ventas por minuto';
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER rate_limit_ventas
  BEFORE INSERT ON ventas
  FOR EACH ROW
  EXECUTE FUNCTION check_rate_limit_ventas();
```

### 2. Auditoría con Triggers

```sql
-- Tabla de auditoría
CREATE TABLE auditoria.log_cambios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tabla VARCHAR(100) NOT NULL,
  operacion VARCHAR(10) NOT NULL, -- INSERT, UPDATE, DELETE
  usuario_id UUID,
  registro_id UUID,
  datos_anteriores JSONB,
  datos_nuevos JSONB,
  timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- Función genérica de auditoría
CREATE OR REPLACE FUNCTION auditoria.log_trigger()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO auditoria.log_cambios (
    tabla,
    operacion,
    usuario_id,
    registro_id,
    datos_anteriores,
    datos_nuevos
  ) VALUES (
    TG_TABLE_NAME,
    TG_OP,
    auth.uid(),
    CASE 
      WHEN TG_OP = 'DELETE' THEN OLD.id
      ELSE NEW.id
    END,
    CASE 
      WHEN TG_OP IN ('UPDATE', 'DELETE') THEN row_to_json(OLD)
      ELSE NULL
    END,
    CASE 
      WHEN TG_OP IN ('INSERT', 'UPDATE') THEN row_to_json(NEW)
      ELSE NULL
    END
  );
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Aplicar a tablas críticas
CREATE TRIGGER audit_ventas
  AFTER INSERT OR UPDATE OR DELETE ON ventas
  FOR EACH ROW
  EXECUTE FUNCTION auditoria.log_trigger();

CREATE TRIGGER audit_pedidos
  AFTER INSERT OR UPDATE OR DELETE ON ciclos_pedido
  FOR EACH ROW
  EXECUTE FUNCTION auditoria.log_trigger();
```

---

## 📊 REPORTES SQL

### Reporte: Top Vendedores del Mes

```sql
CREATE OR REPLACE VIEW reporte_top_vendedores AS
SELECT 
  p.id,
  p.nombres || ' ' || p.apellidos AS vendedor,
  COUNT(v.id) AS total_ventas,
  SUM(v.total) AS monto_total,
  AVG(v.total) AS ticket_promedio,
  RANK() OVER (ORDER BY SUM(v.total) DESC) AS ranking
FROM profiles p
LEFT JOIN ventas v ON v.vendedor_id = p.id 
  AND v.fecha_venta >= DATE_TRUNC('month', CURRENT_DATE)
  AND v.estado != 'ANULADA'
WHERE p.rol = 'VENDEDOR' AND p.activo = TRUE
GROUP BY p.id, p.nombres, p.apellidos
ORDER BY monto_total DESC;
```

### Reporte: Productos Más Vendidos

```sql
CREATE OR REPLACE VIEW reporte_productos_top AS
SELECT 
  v.producto,
  SUM(v.cantidad) AS unidades_vendidas,
  COUNT(DISTINCT v.vendedor_id) AS vendedores_distintos,
  SUM(v.total) AS ventas_totales
FROM ventas v
WHERE v.deleted_at IS NULL
  AND v.estado != 'ANULADA'
GROUP BY v.producto
ORDER BY unidades_vendidas DESC
LIMIT 20;
```

---

## 🎯 CHECKLIST FASE 2

### Tablas Opcionales
- [ ] `productos_metadata` creada con RLS
- [ ] `comisiones` creada con función de cálculo
- [ ] `devoluciones` creada con trigger de stock
- [ ] `configuracion_sistema` con valores iniciales

### Features Avanzadas
- [ ] Realtime habilitado en tablas críticas
- [ ] Storage bucket configurado para fotos
- [ ] Edge Functions desplegadas (opcional)
- [ ] Índices optimizados creados

### Seguridad
- [ ] Rate limiting implementado
- [ ] Auditoría configurada
- [ ] RLS testeado en todas las tablas

### Reportes
- [ ] Vistas de reportes creadas
- [ ] Dashboard con estadísticas
- [ ] Exportación a Excel/CSV (frontend)

---

**🎓 Mejores Prácticas Aprendidas:**
1. ✅ Usar ENUMs para estados fijos
2. ✅ Índices parciales para queries frecuentes
3. ✅ Vistas materializadas para dashboards
4. ✅ RLS siempre habilitado (security by default)
5. ✅ Auditoría en tablas críticas
6. ✅ Soft delete con `deleted_at`
7. ✅ Timestamps automáticos con triggers
8. ✅ Constraints para integridad de datos
9. ✅ Funciones SECURITY DEFINER para lógica compleja
10. ✅ Realtime solo donde sea necesario

---

**Próximos Pasos:**
1. Implementar frontend con React Query
2. Configurar CI/CD para migraciones
3. Monitoreo con Supabase Dashboard
4. Backups automáticos configurados
