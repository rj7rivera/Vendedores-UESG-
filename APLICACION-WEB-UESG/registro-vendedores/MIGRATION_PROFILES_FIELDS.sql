-- ================================================================
-- MIGRACIÓN: Actualizar estructura de tabla PROFILES
-- ================================================================
-- Este script actualiza la tabla profiles para incluir todos
-- los campos necesarios para vendedores
-- ================================================================

-- 1. Agregar columnas faltantes
ALTER TABLE profiles 
  ADD COLUMN IF NOT EXISTS nombres VARCHAR(100),
  ADD COLUMN IF NOT EXISTS apellidos VARCHAR(100),
  ADD COLUMN IF NOT EXISTS cedula VARCHAR(20),
  ADD COLUMN IF NOT EXISTS telefono VARCHAR(20),
  ADD COLUMN IF NOT EXISTS direccion TEXT,
  ADD COLUMN IF NOT EXISTS comision_base NUMERIC(5,2) DEFAULT 0.00;

-- 2. Primero actualizar registros existentes con valores por defecto
-- (antes de hacer los campos obligatorios)
UPDATE profiles
SET 
  nombres = COALESCE(nombres, 'Vendedor'),
  apellidos = COALESCE(apellidos, 'Sin Apellido'),
  cedula = COALESCE(cedula, SUBSTRING(id::text, 1, 15)),
  comision_base = COALESCE(comision_base, 0.00)
WHERE nombres IS NULL OR apellidos IS NULL OR cedula IS NULL OR comision_base IS NULL;

-- 3. Hacer campos obligatorios
ALTER TABLE profiles 
  ALTER COLUMN nombres SET NOT NULL,
  ALTER COLUMN apellidos SET NOT NULL,
  ALTER COLUMN cedula SET NOT NULL;

-- 4. Agregar constraint único a cedula
ALTER TABLE profiles
  ADD CONSTRAINT profiles_cedula_unique UNIQUE (cedula);

-- 5. Agregar constraint para comision_base
ALTER TABLE profiles
  ADD CONSTRAINT profiles_comision_check CHECK (comision_base >= 0 AND comision_base <= 100);

-- 6. Crear índices
CREATE INDEX IF NOT EXISTS idx_profiles_cedula ON profiles(cedula);

-- 7. Verificar estructura
SELECT 
  column_name, 
  data_type, 
  is_nullable,
  column_default
FROM information_schema.columns
WHERE table_name = 'profiles'
ORDER BY ordinal_position;
