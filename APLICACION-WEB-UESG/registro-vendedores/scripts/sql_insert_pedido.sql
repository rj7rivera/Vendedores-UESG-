-- Inserta un pedido manualmente en la tabla pedidos
INSERT INTO pedidos (
  vendedor_id,
  ciclo_id,
  estado,
  created_at,
  updated_at,
  total
) VALUES (
  'e87855a1-9ee0-465c-a8fb-af2dd4b83cdf', -- Reemplaza por el id del vendedor
  '3d04481e-f562-467e-b484-928a7d359e7f', -- Reemplaza por el id del ciclo
  'BORRADOR',
  NOW(),
  NOW(),
  0
);
