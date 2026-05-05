import { serve } from "std/server";
import { createClient } from "supabase";

serve(async (req) => {
  const { email, password, rol, nombres, apellidos, cedula, telefono } = await req.json();
  if (!email || !password || !rol) {
    return new Response(JSON.stringify({ error: "Datos incompletos" }), { status: 400 });
  }

  const supabaseAdmin = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );

  // Crea usuario en Auth
  const { data: user, error } = await supabaseAdmin.auth.admin.createUser({
    email,
    password,
    user_metadata: { rol, nombres, apellidos, cedula, telefono }
  });
  if (error) {
    return new Response(JSON.stringify({ error: error.message }), { status: 400 });
  }

  // Inserta/actualiza en profiles
  await supabaseAdmin.from("profiles").upsert({
    id: user.user.id,
    email,
    rol,
    nombres,
    apellidos,
    cedula,
    telefono,
    activo: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  });

  return new Response(JSON.stringify({ user: user.user }), { status: 200 });
});
