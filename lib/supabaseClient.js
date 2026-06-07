import { createClient } from "@supabase/supabase-js";

// Conexão com o Supabase. As chaves vêm do arquivo .env.local
// (nunca escreva as chaves direto aqui).
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);
