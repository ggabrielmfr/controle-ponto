import { createClient } from "@supabase/supabase-js";

// Único lugar que cria o cliente do Supabase. URL e chave vêm do .env (VITE_...).
// A chave "anon" é pública de propósito: a proteção dos dados está no RLS do banco.
const url = import.meta.env.VITE_SUPABASE_URL;
const chave = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!url || !chave) {
  throw new Error("Faltam VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY. Copie .env.example para .env e preencha.");
}

export const supabase = createClient(url, chave);
