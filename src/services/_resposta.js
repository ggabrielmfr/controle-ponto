// Os métodos do supabase-js devolvem { data, error } em vez de lançar exceção.
// O TanStack Query precisa de exceção para saber que deu erro; este helper faz a ponte.
export function dados({ data, error }) {
  if (error) throw error;
  return data;
}
