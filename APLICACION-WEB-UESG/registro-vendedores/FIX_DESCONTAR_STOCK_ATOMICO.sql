-- =====================================================
-- FUNCIÓN ATÓMICA PARA DESCONTAR STOCK DE PEDIDO
-- =====================================================
-- Esta función garantiza que el descuento de stock sea
-- atómico y evita condiciones de carrera (race conditions)
-- cuando múltiples ventas ocurren simultáneamente.

-- PASO 1: Crear función para descontar stock de forma atómica
CREATE OR REPLACE FUNCTION descontar_stock_pedido_detalle(
  p_pedido_detalle_id UUID,
  p_cantidad_vendida INTEGER
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_cantidad_actual INTEGER;
  v_cantidad_vendida_actual INTEGER;
  v_nueva_cantidad INTEGER;
  v_nueva_cantidad_vendida INTEGER;
  v_codigo_producto VARCHAR;
BEGIN
  -- Validar entrada
  IF p_cantidad_vendida IS NULL OR p_cantidad_vendida <= 0 THEN
    RETURN json_build_object(
      'success', false,
      'error', 'La cantidad a descontar debe ser mayor a 0'
    );
  END IF;

  -- Obtener datos actuales con bloqueo (FOR UPDATE evita race conditions)
  SELECT 
    cantidad, 
    cantidad_vendida, 
    codigo_producto
  INTO 
    v_cantidad_actual, 
    v_cantidad_vendida_actual, 
    v_codigo_producto
  FROM pedido_detalle
  WHERE id = p_pedido_detalle_id
    AND deleted_at IS NULL
  FOR UPDATE; -- 🔒 LOCK: Bloquea el registro para evitar concurrencia

  -- Verificar si existe el registro
  IF NOT FOUND THEN
    RETURN json_build_object(
      'success', false,
      'error', 'No se encontró el producto en el pedido'
    );
  END IF;

  -- Validar que haya stock disponible
  IF v_cantidad_actual <= 0 THEN
    RETURN json_build_object(
      'success', false,
      'error', 'No hay stock disponible para este producto',
      'stock_disponible', v_cantidad_actual
    );
  END IF;

  -- Validar que no se exceda el stock
  IF p_cantidad_vendida > v_cantidad_actual THEN
    RETURN json_build_object(
      'success', false,
      'error', format('Stock insuficiente. Disponible: %s, solicitado: %s', 
                      v_cantidad_actual, p_cantidad_vendida),
      'stock_disponible', v_cantidad_actual,
      'cantidad_solicitada', p_cantidad_vendida
    );
  END IF;

  -- Calcular nuevos valores
  v_nueva_cantidad := v_cantidad_actual - p_cantidad_vendida;
  v_nueva_cantidad_vendida := COALESCE(v_cantidad_vendida_actual, 0) + p_cantidad_vendida;

  -- Actualizar stock
  UPDATE pedido_detalle
  SET 
    cantidad = v_nueva_cantidad,
    cantidad_vendida = v_nueva_cantidad_vendida,
    updated_at = NOW()
  WHERE id = p_pedido_detalle_id;

  -- Retornar éxito
  RETURN json_build_object(
    'success', true,
    'pedido_detalle_id', p_pedido_detalle_id,
    'codigo_producto', v_codigo_producto,
    'cantidad_descontada', p_cantidad_vendida,
    'stock_anterior', v_cantidad_actual + p_cantidad_vendida, -- Cantidad original antes de vender
    'stock_nuevo', v_nueva_cantidad,
    'total_vendido', v_nueva_cantidad_vendida
  );

EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object(
      'success', false,
      'error', format('Error al descontar stock: %s', SQLERRM)
    );
END;
$$;

-- PASO 2: Comentar la función
COMMENT ON FUNCTION descontar_stock_pedido_detalle(UUID, INTEGER) IS 
'Descuenta stock de pedido_detalle de forma atómica. 
Evita condiciones de carrera usando FOR UPDATE.
Valida stock disponible antes de descontar.
Retorna JSON con resultado de la operación.';

-- PASO 3: Verificar que la función se creó correctamente
SELECT 
  p.proname AS nombre_funcion,
  pg_get_function_arguments(p.oid) AS argumentos,
  pg_get_function_result(p.oid) AS retorno,
  d.description AS descripcion
FROM pg_proc p
LEFT JOIN pg_description d ON p.oid = d.objoid
WHERE p.proname = 'descontar_stock_pedido_detalle';

-- PASO 4 (OPCIONAL): Prueba de la función
-- Descomentar para probar (ajustar el UUID con uno real de tu base)
/*
SELECT descontar_stock_pedido_detalle(
  'aqui-va-un-uuid-real-de-pedido-detalle',
  2
);
*/

-- =====================================================
-- NOTAS DE IMPLEMENTACIÓN
-- =====================================================
--
-- ✅ ATOMICIDAD: La función usa transacciones implícitas
--    Todo el código se ejecuta en una sola transacción
--
-- ✅ CONCURRENCIA: FOR UPDATE bloquea el registro durante
--    la transacción, evitando que dos ventas simultáneas
--    sobreescriban el mismo stock
--
-- ✅ VALIDACIONES: Verifica stock disponible antes de
--    actualizar, previniendo valores negativos
--
-- ✅ RETORNO: JSON con información completa del resultado
--    para mejor manejo de errores en el cliente
--
-- 🔒 SECURITY DEFINER: La función se ejecuta con permisos
--    del creador, permitiendo que vendedores sin permisos
--    directos de UPDATE puedan usarla de forma controlada
--
-- =====================================================
