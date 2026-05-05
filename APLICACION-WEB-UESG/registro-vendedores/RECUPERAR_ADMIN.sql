-- ================================================================
-- RECUPERAR USUARIO ADMIN
-- ================================================================
-- Este script recrea el perfil del administrador
-- ================================================================

-- 1. Primero verificar si existe el usuario en auth.users
SELECT id, email, created_at 
FROM auth.users 
WHERE email = 'ryan1095.jimenez@gmail.com';

-- 2. Si el usuario existe, copiar su ID y ejecutar este INSERT
-- REEMPLAZA 'TU-USER-ID-AQUI' con el ID que obtuviste arriba

INSERT INTO profiles (id, email, rol, nombres, apellidos, cedula, telefono, activo)
VALUES (
  'TU-USER-ID-AQUI'::uuid,  -- ⚠️ REEMPLAZAR con el ID real
  'ryan1095.jimenez@gmail.com',
  'ADMIN',
  'Ryan',
  'Jimenez',
  '0000000000',  -- Puedes cambiar esto por tu cédula real
  '',            -- Teléfono opcional
  true
)
ON CONFLICT (id) DO UPDATE SET
  email = EXCLUDED.email,
  rol = EXCLUDED.rol,
  nombres = EXCLUDED.nombres,
  apellidos = EXCLUDED.apellidos,
  cedula = EXCLUDED.cedula,
  activo = EXCLUDED.activo;

-- 3. Verificar que se creó correctamente
SELECT id, email, rol, nombres, apellidos, activo 
FROM profiles 
WHERE email = 'ryan1095.jimenez@gmail.com';
