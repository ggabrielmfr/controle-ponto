import { supabase } from "@/lib/supabase";
import { dados } from "./_resposta";

// Junta justificativa → registro → funcionário. O RLS decide o que cada perfil enxerga:
// admin vê todas; usuário vê só as dele.
export async function listarJustificativas(status) {
  let q = supabase
    .from("justificativas")
    .select("*, registros_pontos(data, hora_entrada, hora_saida, id_funcionario, funcionarios(nome))")
    .order("id_justificativa", { ascending: false });
  if (status) q = q.eq("status", status);
  return dados(await q);
}

export async function criarJustificativa({ id_registro_ponto, descricao }) {
  return dados(await supabase.from("justificativas").insert({ id_registro_ponto, descricao: descricao.trim() }).select().single());
}

// Só admin consegue (RLS). O trigger do banco atualiza o status do registro se aprovada.
export async function avaliarJustificativa({ id_justificativa, status, parecer }) {
  return dados(
    await supabase
      .from("justificativas")
      .update({ status, parecer: parecer?.trim() || null })
      .eq("id_justificativa", id_justificativa)
      .select()
      .single()
  );
}

export async function excluirJustificativa(id) {
  return dados(await supabase.from("justificativas").delete().eq("id_justificativa", id));
}
