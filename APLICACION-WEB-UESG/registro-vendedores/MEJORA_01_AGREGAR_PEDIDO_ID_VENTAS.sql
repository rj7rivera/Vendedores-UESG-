-- MEJORA 1: Agregar pedido_id a la tabla ventas
-- Esto permite vincular cada venta directamente con el pedido asignado al vendedor

-- PASO 1: Agregar columna pedido_id a la tabla ventas
ALTER TABLE ventas 
ADD COLUMN IF NOT EXISTS pedido_id UUID REFERENCES pedidos(id);

-- PASO 2: Crear índice para mejorar consultas
CREATE INDEX IF NOT EXISTS idx_ventas_pedido_id ON ventas(pedido_id);

-- PASO 3: Actualizar ventas existentes para vincularlas con sus pedidos
-- Esto busca el pedido del vendedor y lo asigna a las ventas que no tienen pedido_id
UPDATE ventas v
SET pedido_id = (
  SELECT p.id
  FROM pedidos p
  WHERE p.vendedor_id = v.vendedor_id
    AND p.estado IN ('CONFIRMADO', 'BORRADOR')
  LIMIT 1
)
WHERE v.pedido_id IS NULL
  AND v.vendedor_id IS NOT NULL;

-- PASO 4: Verificar resultado
SELECT 
  v.id as venta_id,
  v.vendedor_id,
  v.pedido_id,
  v.cliente_nombre,
  v.total,
  v.fecha
FROM ventas v
ORDER BY v.fecha DESC
LIMIT 10;
