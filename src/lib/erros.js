// Transforma erros do Supabase/Postgres em mensagens claras para a pessoa.
export function mensagemErro(erro) {
  if (!erro) return "Erro desconhecido.";
  const { code, message = "" } = erro;

  if (code === "42501" || /row-level security/i.test(message)) return "Você não tem permissão para realizar esta ação.";
  if (code === "23505") return "Já existe um registro com esses dados (valor repetido).";
  if (code === "23503") return "Este item está em uso por outros registros. Desative-o em vez de excluir.";
  if (code === "23514") return "Algum valor informado não é válido (confira horários e textos).";
  if (code === "PGRST116") return "Registro não encontrado ou sem permissão para acessá-lo.";
  if (code === "P0001") return message; // mensagens escritas por nós nas funções do banco
  if (/invalid login credentials/i.test(message)) return "E-mail ou senha incorretos.";
  if (/already registered/i.test(message)) return "Este e-mail já está cadastrado.";
  if (/email not confirmed/i.test(message)) return "Confirme seu e-mail antes de entrar.";
  if (/failed to fetch|network/i.test(message)) return "Sem conexão com o servidor. Verifique sua internet.";
  return message || "Não foi possível concluir a operação.";
}
