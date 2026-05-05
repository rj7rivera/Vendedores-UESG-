-- FIX: Verificar y arreglar usuario alejandromagno@gmail.com
-- Este usuario está en Auth pero puede no tener perfil en profiles

-- PASO 1: Ver si el usuario tiene perfil
SELECT 
  id,
  email,
  nombres,
  apellidos,
  rol,
  estado,
  activo,
  created_at
FROM profiles
WHERE email = 'alejandromagno@gmail.com';

-- PASO 2: Si NO aparece nada arriba, crear su perfil
-- Cambia el UID por el que ves en Authentication → Users
INSERT INTO profiles (
  id,
  email,
  nombres,
  apellidos,
  rol,
  estado,
  activo,
  created_at,
  updated_at
)
VALUES (
  'f601ff66-648b-423e-bd1b-fdb7330d5fbe', -- ← Reemplaza con el UID correcto del usuario
  'alejandromagno@gmail.com',
  'Alejandro',
  'Magno',
  'VENDEDOR',
  'true',
  true,
  NOW(),
  NOW()
)
ON CONFLICT (id) DO UPDATE SET
  nombres = EXCLUDED.nombres,
  apellidos = EXCLUDED.apellidos,
  rol = EXCLUDED.rol,
  estado = EXCLUDED.estado,
  activo = EXCLUDED.activo,
  updated_at = NOW();

-- PASO 3: Verificar que se creó correctamente
SELECT 
  id,
  email,
  nombres,
  apellidos,
  rol,
  estado,
  activo
FROM profiles
WHERE email = 'alejandromagno@gmail.com';
