-- FIX: Actualizar campo estado de vendedores existentes
-- Esto hace que los vendedores ya creados aparezcan en el frontend
-- IMPORTANTE: estado es tipo TEXT, no boolean

-- Actualizar todos los vendedores que tienen estado NULL o vacío
UPDATE profiles
SET estado = 'true'
WHERE rol = 'VENDEDOR' 
  AND (estado IS NULL OR estado = '' OR estado = 'false');

-- Verificar el resultado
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
WHERE rol = 'VENDEDOR'
ORDER BY created_at DESC;
