-- Corregir tabla ciclos_pedido y crear ciclo de Febrero 2026
-- Los ciclos son compartidos por todos los vendedores, vendedor_id debe ser opcional

-- PASO 1: Hacer que vendedor_id sea opcional (nullable)
ALTER TABLE ciclos_pedido 
ALTER COLUMN vendedor_id DROP NOT NULL;

-- PASO 2: Crear el ciclo de febrero sin vendedor_id
INSERT INTO ciclos_pedido (codigo, fecha_inicio, estado)
VALUES ('2026-02', '2026-02-05', 'ACTIVO');

-- PASO 3: Verificar que el ciclo se creó correctamente
SELECT id, codigo, fecha_inicio, estado, vendedor_id
FROM ciclos_pedido
WHERE codigo = '2026-02';

-- PASO 4: Actualizar el pedido existente para usar el nuevo ciclo
UPDATE pedidos 
SET ciclo_id = (SELECT id FROM ciclos_pedido WHERE codigo = '2026-02')
WHERE id = '37e924de-2ae0-4b3d-8d12-41b68404cc7e';
