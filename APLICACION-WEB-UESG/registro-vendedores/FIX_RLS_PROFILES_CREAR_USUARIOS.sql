-- FIX RLS: Permitir que el trigger y signUp inserten en profiles
-- Este script soluciona el error al crear usuarios desde el frontend

-- 1. Eliminar políticas conflictivas antiguas
DROP POLICY IF EXISTS "Permitir inserción desde trigger" ON profiles;
DROP POLICY IF EXISTS "Permitir inserción automática" ON profiles;

-- 2. Crear política que permite inserción durante signUp
-- El trigger se ejecuta con SECURITY DEFINER, pero necesitamos permitir upsert desde el frontend
CREATE POLICY "Permitir inserción durante signUp" ON profiles
  FOR INSERT 
  WITH CHECK (true);

-- 3. Política para permitir upsert (actualización durante creación)
DROP POLICY IF EXISTS "Permitir upsert durante creación" ON profiles;
CREATE POLICY "Permitir upsert durante creación" ON profiles
  FOR UPDATE
  USING (true)
  WITH CHECK (true);

-- 4. Verificar que RLS está habilitado
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- 5. Verificar políticas existentes
SELECT 
  schemaname, 
  tablename, 
  policyname, 
  permissive, 
  roles, 
  cmd
FROM pg_policies 
WHERE tablename = 'profiles';

COMMENT ON POLICY "Permitir inserción durante signUp" ON profiles IS 
'Permite que signUp y el trigger inserten nuevos perfiles sin restricciones';

COMMENT ON POLICY "Permitir upsert durante creación" ON profiles IS 
'Permite actualizar perfiles durante el proceso de creación (upsert)';
