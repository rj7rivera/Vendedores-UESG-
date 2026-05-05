// 03-migrate-users.js - Migración de usuarios admin
import { supabase, log, saveMapping } from './migrate-base.js';

const migrateUsers = async () => {
  log.header('MIGRACIÓN DE USUARIOS');
  
  console.log('📝 Este script crea el usuario ADMIN principal\n');
  
  // Configuración del admin
  const adminConfig = {
    email: 'admin@uesg.com',
    password: 'Admin123!', // ⚠️ CAMBIAR EN PRODUCCIÓN
    nombres: 'Administrador',
    apellidos: 'Sistema',
    cedula: '9999999999'
  };
  
  try {
    log.progress('Creando usuario admin en Supabase Auth...');
    
    // 1. Crear usuario en Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: adminConfig.email,
      password: adminConfig.password,
      email_confirm: true,
      user_metadata: {
        role: 'ADMIN'
      }
    });
    
    if (authError) {
      // Si el usuario ya existe, intentar obtenerlo
      if (authError.message.includes('already registered')) {
        log.warn('Usuario admin ya existe, intentando obtener...');
        
        const { data: users, error: listError } = await supabase.auth.admin.listUsers();
        
        if (listError) throw listError;
        
        const existingAdmin = users.users.find(u => u.email === adminConfig.email);
        
        if (!existingAdmin) {
          throw new Error('No se pudo encontrar el usuario admin existente');
        }
        
        log.info(`Usuario admin encontrado: ${existingAdmin.id}`);
        
        // Verificar si ya tiene perfil
        const { data: existingProfile, error: profileCheckError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', existingAdmin.id)
          .maybeSingle();
        
        if (profileCheckError) throw profileCheckError;
        
        if (existingProfile) {
          log.success('Usuario admin y perfil ya existen');
          console.log(`   - ID: ${existingAdmin.id}`);
          console.log(`   - Email: ${existingAdmin.email}`);
          console.log(`   - Rol: ${existingProfile.rol}`);
          
          // Guardar mapeo
          saveMapping('admin-mapping.json', {
            id: existingAdmin.id,
            email: existingAdmin.email,
            created_at: existingAdmin.created_at
          });
          
          return existingAdmin.id;
        }
        
        // Si no tiene perfil, crearlo
        const { error: createProfileError } = await supabase
          .from('profiles')
          .insert({
            id: existingAdmin.id,
            rol: 'ADMIN',
            nombres: adminConfig.nombres,
            apellidos: adminConfig.apellidos,
            cedula: adminConfig.cedula,
            email: adminConfig.email,
            activo: true
          });
        
        if (createProfileError) throw createProfileError;
        
        log.success('Perfil admin creado para usuario existente');
        
        saveMapping('admin-mapping.json', {
          id: existingAdmin.id,
          email: existingAdmin.email,
          created_at: existingAdmin.created_at
        });
        
        return existingAdmin.id;
      }
      
      throw authError;
    }
    
    log.success(`Usuario admin creado: ${authData.user.id}`);
    console.log(`   - Email: ${authData.user.email}`);
    console.log(`   - Password temporal: ${adminConfig.password}`);
    console.log(`   ⚠️  IMPORTANTE: Cambiar password en producción\n`);
    
    // 2. Crear perfil del admin
    log.progress('Creando perfil del admin...');
    
    const { error: profileError } = await supabase
      .from('profiles')
      .insert({
        id: authData.user.id,
        rol: 'ADMIN',
        nombres: adminConfig.nombres,
        apellidos: adminConfig.apellidos,
        cedula: adminConfig.cedula,
        email: adminConfig.email,
        activo: true
      });
    
    if (profileError) throw profileError;
    
    log.success('Perfil admin creado');
    
    // 3. Guardar mapeo
    saveMapping('admin-mapping.json', {
      id: authData.user.id,
      email: authData.user.email,
      created_at: authData.user.created_at
    });
    
    console.log('\n✅ MIGRACIÓN DE USUARIOS COMPLETADA\n');
    console.log('📋 Credenciales de acceso:');
    console.log(`   Email: ${adminConfig.email}`);
    console.log(`   Password: ${adminConfig.password}`);
    console.log(`   ID: ${authData.user.id}`);
    console.log('\n⚠️  RECORDATORIO: Cambiar password en producción\n');
    
    return authData.user.id;
    
  } catch (error) {
    log.error('Error en migración de usuarios');
    console.error(error);
    process.exit(1);
  }
};

// Ejecutar si se llama directamente
if (import.meta.url === `file://${process.argv[1]}`) {
  migrateUsers()
    .then(() => process.exit(0))
    .catch(err => {
      console.error(err);
      process.exit(1);
    });
}

export default migrateUsers;
