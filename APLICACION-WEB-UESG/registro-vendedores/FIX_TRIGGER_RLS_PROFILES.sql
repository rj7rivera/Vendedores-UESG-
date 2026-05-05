-- =============================
-- 1. REVISAR Y RECREAR TRIGGER DE PERFIL
-- =============================
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS handle_new_user();

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, rol, activo)
  VALUES (
    NEW.id,
    NEW.email,
    'VENDEDOR',
    true
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();

-- =============================
-- 2. POLÍTICAS RLS PARA PROFILES
-- =============================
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
