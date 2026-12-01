import { supabase } from "@/lib/supabase";
import { dados } from "./_resposta";

const COM_FUNCIONARIO = "*, funcionarios(nome, cargo)";

// Histórico do próprio funcionário (últimos 60 dias de registro). RLS garante que só vem o que é dele.
export async function listarMeusPontos(idFuncionario) {
  return dados(
    await supabase
      .from("registros_pontos")
      .select("*, justificativas(id_justificativa, status)")
      .eq("id_funcionario", idFuncionario)
      .order("data", { ascending: false })
      .limit(60)
  );
}

// ATENÇÃO: não enviamos data/hora/status. O trigger do banco usa a hora do servidor.
export async function registrarEntrada(idFuncionario) {
  return dados(await supabase.from("registros_pontos").insert({ id_funcionario: idFuncionario }).select().single());
}

// O trigger preenche a saída com a hora do servidor; só dizemos QUAL registro fechar.
export async function registrarSaida(idRegistro) {
  return dados(
    await supabase
      .from("registros_pontos")
      .update({ hora_saida: "00:00" }) // valor ignorado: o trigger sobrescreve com a hora real
      .eq("id_registro_ponto", idRegistro)
      .select()
      .single()
  );
}

// ---- Admin ----

// Lista paginada com filtros. count: "exact" devolve o total para a paginação.
export async function listarRegistros({ pagina = 1, porPagina = 15, de, ate, idFuncionario, status }) {
  let q = supabase
    .from("registros_pontos")
    .select(COM_FUNCIONARIO, { count: "exact" })
    .order("data", { ascending: false })
    .order("hora_entrada", { ascending: false })
    .range((pagina - 1) * porPagina, pagina * porPagina - 1);
  if (de) q = q.gte("data", de);
  if (ate) q = q.lte("data", ate);
  if (idFuncionario) q = q.eq("id_funcionario", Number(idFuncionario));
  if (status) q = q.eq("status", status);
  const { data, error, count } = await q;
  if (error) throw error;
  return { itens: data, total: count ?? 0 };
}

export async function salvarRegistro({ id_registro_ponto, id_funcionario, data, hora_entrada, hora_saida, status }) {
  const campos = { id_funcionario: Number(id_funcionario), data, hora_entrada, hora_saida: hora_saida || null, status };
  const q = id_registro_ponto
    ? supabase.from("registros_pontos").update(campos).eq("id_registro_ponto", id_registro_ponto)
    : supabase.from("registros_pontos").insert(campos);
  return dados(await q.select().single());
}

export async function excluirRegistro(id) {
  return dados(await supabase.from("registros_pontos").delete().eq("id_registro_ponto", id));
}

// Números do painel. "head: true" não traz linhas, só a contagem.
async function contar(tabela, filtro) {
  let q = supabase.from(tabela).select("*", { count: "exact", head: true });
  if (filtro) q = filtro(q);
  const { count, error } = await q;
  if (error) throw error;
  return count ?? 0;
}

export async function buscarResumo(hoje) {
  const [funcionariosAtivos, presentesHoje, emAndamento, justificativasPendentes] = await Promise.all([
    contar("funcionarios", (q) => q.eq("ativo", true)),
    contar("registros_pontos", (q) => q.eq("data", hoje)),
    contar("registros_pontos", (q) => q.eq("data", hoje).eq("status", "aberto")),
    contar("justificativas", (q) => q.eq("status", "pendente"))
  ]);
  return { funcionariosAtivos, presentesHoje, emAndamento, justificativasPendentes };
}

export async function listarRegistrosDeHoje(hoje) {
  return dados(
    await supabase.from("registros_pontos").select(COM_FUNCIONARIO).eq("data", hoje).order("hora_entrada")
  );
}
