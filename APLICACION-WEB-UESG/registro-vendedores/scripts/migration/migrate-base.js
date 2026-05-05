// migrate-base.js - Utilidades base para migración
import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Cargar variables de entorno desde la raíz del proyecto
const envPath = path.resolve(__dirname, '../../.env.local');
dotenv.config({ path: envPath });

// Validar variables de entorno
const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
  console.error('❌ ERROR: Faltan variables de entorno');
  console.error('   VITE_SUPABASE_URL:', SUPABASE_URL ? '✅' : '❌');
  console.error('   SUPABASE_SERVICE_ROLE_KEY:', SUPABASE_SERVICE_KEY ? '✅' : '❌');
  console.error('\n💡 Verifica que .env.local esté en la raíz del proyecto con:');
  console.error('   VITE_SUPABASE_URL=https://xxx.supabase.co');
  console.error('   SUPABASE_SERVICE_ROLE_KEY=eyJhbGci...');
  process.exit(1);
}

// Cliente Supabase con Service Role (bypass RLS)
export const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

/**
 * Cargar el backup más reciente de localStorage
 */
export const loadBackup = () => {
  const backupDir = path.resolve(__dirname, '../../backups/localStorage');
  
  if (!fs.existsSync(backupDir)) {
    console.error(`❌ ERROR: Directorio de backups no existe: ${backupDir}`);
    console.error('💡 Primero ejecuta el script de backup en el navegador');
    process.exit(1);
  }
  
  const files = fs.readdirSync(backupDir)
    .filter(f => f.endsWith('.json'))
    .sort()
    .reverse();
  
  if (files.length === 0) {
    console.error(`❌ ERROR: No hay backups en: ${backupDir}`);
    console.error('💡 Primero ejecuta el script de backup en el navegador');
    process.exit(1);
  }
  
  const latestFile = files[0];
  const filePath = path.join(backupDir, latestFile);
  
  console.log(`📂 Cargando backup: ${latestFile}`);
  
  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  
  console.log(`✅ Backup cargado:`);
  console.log(`   - Timestamp: ${data.timestamp}`);
  console.log(`   - Total keys: ${data.totalKeys}`);
  console.log(`   - Vendedores: ${data.data.vendedores_sistema?.length || 0}`);
  console.log(`   - Pedidos: ${data.data.uesg_pedidos?.length || 0}`);
  console.log(`   - Ventas: ${data.data.ventas_data?.length || 0}`);
  console.log('');
  
  return data.data;
};

/**
 * Guardar mapeo de IDs (oldId → newId)
 */
export const saveMapping = (filename, data) => {
  const backupDir = path.resolve(__dirname, '../../backups');
  const filePath = path.join(backupDir, filename);
  
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  console.log(`💾 Mapeo guardado: ${filename}`);
};

/**
 * Cargar mapeo de IDs
 */
export const loadMapping = (filename) => {
  const backupDir = path.resolve(__dirname, '../../backups');
  const filePath = path.join(backupDir, filename);
  
  if (!fs.existsSync(filePath)) {
    console.error(`❌ ERROR: Mapeo no encontrado: ${filename}`);
    console.error('💡 Ejecuta primero el script de migración anterior');
    process.exit(1);
  }
  
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
};

/**
 * Generar password temporal para vendedores
 */
export const generatePassword = (cedula) => {
  return `Vend${cedula.slice(0, 4)}!`;
};

/**
 * Logging con colores
 */
export const log = {
  success: (msg) => console.log(`✅ ${msg}`),
  error: (msg) => console.error(`❌ ${msg}`),
  warn: (msg) => console.warn(`⚠️  ${msg}`),
  info: (msg) => console.log(`ℹ️  ${msg}`),
  progress: (msg) => console.log(`🔄 ${msg}`),
  header: (msg) => {
    console.log('\n' + '='.repeat(60));
    console.log(`📦 ${msg}`);
    console.log('='.repeat(60) + '\n');
  }
};

/**
 * Delay para evitar rate limits
 */
export const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Procesar en lotes
 */
export const processBatch = async (items, batchSize, processor) => {
  const results = [];
  const errors = [];
  
  for (let i = 0; i < items.length; i += batchSize) {
    const batch = items.slice(i, i + batchSize);
    
    console.log(`📦 Procesando lote ${Math.floor(i / batchSize) + 1} de ${Math.ceil(items.length / batchSize)}`);
    
    for (const item of batch) {
      try {
        const result = await processor(item);
        results.push(result);
        log.success(`Item procesado: ${result.id || 'N/A'}`);
      } catch (error) {
        log.error(`Error procesando item: ${error.message}`);
        errors.push({ item, error: error.message });
      }
    }
    
    // Delay entre lotes
    if (i + batchSize < items.length) {
      await delay(1000);
    }
  }
  
  return { results, errors };
};

export default {
  supabase,
  loadBackup,
  saveMapping,
  loadMapping,
  generatePassword,
  log,
  delay,
  processBatch
};
