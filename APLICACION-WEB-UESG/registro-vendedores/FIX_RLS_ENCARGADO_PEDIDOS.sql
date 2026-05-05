-- FIX RLS: Permitir que ENCARGADO acceda a ventas y pedidos
-- Soluciona el error 403 al intentar ver/crear pedidos

-- ==================== TABLA VENTAS ====================

-- Eliminar políticas antiguas si existen
DROP POLICY IF EXISTS "Encargado puede ver todas las ventas" ON ventas;
DROP POLICY IF EXISTS "Encargado puede crear ventas" ON ventas;
DROP POLICY IF EXISTS "Encargado puede actualizar ventas" ON ventas;
DROP POLICY IF EXISTS "Encargado puede eliminar ventas" ON ventas;

-- ENCARGADO puede ver TODAS las ventas
CREATE POLICY "Encargado puede ver todas las ventas" ON ventas
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.rol IN ('ENCARGADO', 'ADMIN')
    )
  );

-- ENCARGADO puede crear ventas
CREATE POLICY "Encargado puede crear ventas" ON ventas
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.rol IN ('ENCARGADO', 'ADMIN', 'VENDEDOR')
    )
  );

-- ENCARGADO puede actualizar ventas
CREATE POLICY "Encargado puede actualizar ventas" ON ventas
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.rol IN ('ENCARGADO', 'ADMIN')
    )
  );

-- ENCARGADO puede eliminar ventas
CREATE POLICY "Encargado puede eliminar ventas" ON ventas
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.rol IN ('ENCARGADO', 'ADMIN')
    )
  );

-- ==================== TABLA PEDIDOS ====================

-- Eliminar políticas antiguas si existen
DROP POLICY IF EXISTS "Encargado puede ver todos los pedidos" ON pedidos;
DROP POLICY IF EXISTS "Encargado puede crear pedidos" ON pedidos;
DROP POLICY IF EXISTS "Encargado puede actualizar pedidos" ON pedidos;
DROP POLICY IF EXISTS "Encargado puede eliminar pedidos" ON pedidos;

-- ENCARGADO puede ver TODOS los pedidos
CREATE POLICY "Encargado puede ver todos los pedidos" ON pedidos
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.rol IN ('ENCARGADO', 'ADMIN')
    )
  );

-- ENCARGADO puede crear pedidos
CREATE POLICY "Encargado puede crear pedidos" ON pedidos
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.rol IN ('ENCARGADO', 'ADMIN', 'VENDEDOR')
    )
  );

-- ENCARGADO puede actualizar pedidos
CREATE POLICY "Encargado puede actualizar pedidos" ON pedidos
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.rol IN ('ENCARGADO', 'ADMIN')
    )
  );

-- ENCARGADO puede eliminar pedidos
CREATE POLICY "Encargado puede eliminar pedidos" ON pedidos
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.rol IN ('ENCARGADO', 'ADMIN')
    )
  );

-- ==================== HABILITAR RLS ====================

ALTER TABLE ventas ENABLE ROW LEVEL SECURITY;
ALTER TABLE pedidos ENABLE ROW LEVEL SECURITY;

-- ==================== VERIFICAR ====================

-- Ver políticas de ventas
SELECT 
  schemaname, 
  tablename, 
  policyname, 
  permissive, 
  roles, 
  cmd
FROM pg_policies 
WHERE tablename IN ('ventas', 'pedidos')
ORDER BY tablename, cmd;
