// Script para crear ciclos mensuales globales en Supabase
// Uso: node crearCicloMensualGlobal.js <AÑO> <MES>

import { createClient } from '@supabase/supabase-js';
import process from 'process';

// Configura tus credenciales de Supabase aquí
const SUPABASE_URL = 'https://warvfkoecbcedxrttbra.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndhcnZma29lY2JjZWR4cnR0YnJhIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2ODg1NzY4NywiZXhwIjoyMDg0NDMzNjg3fQ.iSo-UXfiPiV9bSFWj-GNrRPUASW5arTU06s5rHYOXV8';
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function crearCicloMensualGlobal(anio, mes) {
  // Formato de ciclo: YYYY-MM
  const cicloCodigo = `${anio}-${String(mes).padStart(2, '0')}`;
  const fechaInicio = `${anio}-${String(mes).padStart(2, '0')}-01`;
  // Calcular último día del mes
  const fechaFin = new Date(anio, mes, 0).toISOString().slice(0, 10);

  // Verificar si ya existe
  const { data: ciclosExistentes } = await supabase
    .from('ciclos_pedido')
    .select('id')
    .eq('codigo', cicloCodigo);
  if (ciclosExistentes && ciclosExistentes.length > 0) {
    console.log(`Ya existe un ciclo con código ${cicloCodigo}`);
    return;
  }

  // Crear ciclo global (sin vendedor_id)
  const { error } = await supabase.from('ciclos_pedido').insert([
    {
      codigo: cicloCodigo,
      fecha_inicio: fechaInicio,
      fecha_fin: fechaFin,
      estado: 'ACTIVO',
      vendedor_id: null,
      created_at: new Date().toISOString(),
    },
  ]);
  if (error) {
    console.error('Error al crear ciclo:', error.message);
  } else {
    console.log(`Ciclo global ${cicloCodigo} creado correctamente.`);
  }
}

// Leer argumentos
const [anio, mes] = process.argv.slice(2);
if (!anio || !mes) {
  console.log('Uso: node crearCicloMensualGlobal.js <AÑO> <MES>');
  process.exit(1);
}

crearCicloMensualGlobal(anio, mes);