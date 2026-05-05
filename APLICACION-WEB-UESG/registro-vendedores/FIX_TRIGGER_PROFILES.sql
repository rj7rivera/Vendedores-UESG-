-- ================================================================
-- ACTUALIZAR TRIGGER DE CREACIÓN DE PERFILES
-- ================================================================
-- Este script actualiza el trigger para incluir los campos nuevos
-- ================================================================

-- 1. Eliminar trigger y función antiguos
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS handle_new_user();

-- 2. Crear nueva función con campos completos
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, rol, nombres, apellidos, cedula, activo)
  VALUES (
    NEW.id,
    NEW.email,
    'VENDEDOR',  -- Por defecto todos son vendedores
    COALESCE(NEW.raw_user_meta_data->>'nombres', 'Usuario'),
    COALESCE(NEW.raw_user_meta_data->>'apellidos', 'Nuevo'),
    COALESCE(NEW.raw_user_meta_data->>'cedula', SUBSTRING(NEW.id::text, 1, 15)),
    true
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Crear trigger
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();

-- 4. Verificar que existe
SELECT 
  trigger_name, 
  event_manipulation, 
  event_object_table
FROM information_schema.triggers
WHERE trigger_name = 'on_auth_user_created';
