import { supabase } from "@/lib/supabase";
import { dados } from "./_resposta";

// Traz o departamento junto (join feito pelo PostgREST: departamentos(nome)).
export async function listarFuncionarios() {
  return dados(await supabase.from("funcionarios").select("*, departamentos(nome)").order("nome"));
}

// Funcionário vinculado ao usuário logado (o RLS já limita a 1 linha para o usuário comum).
export async function buscarMeuFuncionario(userId) {
  return dados(
    await supabase.from("funcionarios").select("*, departamentos(nome)").eq("user_id", userId).maybeSingle()
  );
}

export async function salvarFuncionario({ id_funcionario, nome, cargo, id_departamento, user_id, ativo }) {
  const campos = { nome, cargo, id_departamento: Number(id_departamento), user_id: user_id || null, ativo };
  const q = id_funcionario
    ? supabase.from("funcionarios").update(campos).eq("id_funcionario", id_funcionario)
    : supabase.from("funcionarios").insert(campos);
  return dados(await q.select().single());
}

export async function excluirFuncionario(id) {
  return dados(await supabase.from("funcionarios").delete().eq("id_funcionario", id));
}
