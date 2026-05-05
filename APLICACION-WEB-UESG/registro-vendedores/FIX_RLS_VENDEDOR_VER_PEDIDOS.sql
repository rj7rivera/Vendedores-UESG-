-- FIX RLS: Permitir que VENDEDOR vea SUS PROPIOS pedidos
-- El vendedor debe poder ver el pedido que le asignó el encargado

-- ==================== POLÍTICAS PARA VENDEDOR ====================

-- VENDEDOR puede ver SUS PROPIOS pedidos
DROP POLICY IF EXISTS "vendedor solo sus pedidos" ON pedidos;
CREATE POLICY "vendedor solo sus pedidos" ON pedidos
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.rol = 'VENDEDOR'
      AND pedidos.vendedor_id = profiles.id
    )
  );

-- VENDEDOR puede ver SUS PROPIAS ventas
DROP POLICY IF EXISTS "vendedor solo ve su perfil" ON ventas;
CREATE POLICY "vendedor solo ve su perfil" ON ventas
  FOR SELECT
  USING (
    vendedor_id = auth.uid()
  );

-- VENDEDOR puede crear sus propias ventas
DROP POLICY IF EXISTS "vendedor crea sus ventas" ON ventas;
CREATE POLICY "vendedor crea sus ventas" ON ventas
  FOR INSERT
  WITH CHECK (
    vendedor_id = auth.uid()
  );
