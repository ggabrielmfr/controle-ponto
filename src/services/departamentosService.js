import { supabase } from "@/lib/supabase";
import { dados } from "./_resposta";

export async function listarDepartamentos() {
  return dados(await supabase.from("departamentos").select("*").order("nome"));
}

// Sem id → cria; com id → altera. (Quem pode? Só admin — garantido pelo RLS.)
export async function salvarDepartamento({ id_departamento, nome, descricao, ativo }) {
  const campos = { nome, descricao: descricao || null, ativo };
  const q = id_departamento
    ? supabase.from("departamentos").update(campos).eq("id_departamento", id_departamento)
    : supabase.from("departamentos").insert(campos);
  return dados(await q.select().single());
}

export async function excluirDepartamento(id) {
  return dados(await supabase.from("departamentos").delete().eq("id_departamento", id));
}
