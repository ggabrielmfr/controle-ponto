import { supabase } from "@/lib/supabase";
import { dados } from "./_resposta";

export async function entrar({ email, senha }) {
  const r = await supabase.auth.signInWithPassword({ email, password: senha });
  return dados(r);
}

// O "nome" vai nos metadados; o trigger do banco copia para a tabela perfis (papel sempre 'usuario').
export async function cadastrar({ nome, email, senha }) {
  const r = await supabase.auth.signUp({ email, password: senha, options: { data: { nome } } });
  return dados(r); // r.session é null quando o projeto exige confirmação de e-mail
}

export async function sair() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function buscarPerfil(userId) {
  const r = await supabase.from("perfis").select("*").eq("user_id", userId).single();
  return dados(r);
}

export async function listarPerfis() {
  return dados(await supabase.from("perfis").select("*").order("nome"));
}
