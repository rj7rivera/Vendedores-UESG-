-- SCRIPT CONSOLIDADO: Trigger, función y RLS para perfiles
-- Elimina y recrea trigger y función, y aplica políticas RLS seguras

-- 1. Eliminar trigger y función antiguos
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS handle_new_user();

-- 2. Crear función completa para insertar perfil con todos los campos relevantes
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, rol, nombres, apellidos, cedula, activo, created_at, updated_at)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'rol', 'VENDEDOR'),
    COALESCE(NEW.raw_user_meta_data->>'nombres', 'Usuario'),
    COALESCE(NEW.raw_user_meta_data->>'apellidos', 'Nuevo'),
    COALESCE(NEW.raw_user_meta_data->>'cedula', SUBSTRING(NEW.id::text, 1, 15)),
    true,
    now(),
    now()
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Crear trigger
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();

-- 4. Políticas RLS recomendadas
-- Permitir que el usuario autenticado pueda actualizar su propio perfil
DROP POLICY IF EXISTS "Usuarios pueden actualizar su perfil" ON profiles;
CREATE POLICY "Usuarios pueden actualizar su perfil" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- Permitir que el admin pueda ver y actualizar todos los perfiles
DROP POLICY IF EXISTS "Admin puede ver y actualizar todos" ON profiles;
CREATE POLICY "Admin puede ver y actualizar todos" ON profiles
  FOR ALL USING (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.rol = 'ADMIN'));

-- Habilitar RLS si no está activo
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
