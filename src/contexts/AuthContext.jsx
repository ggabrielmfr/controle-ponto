import { createContext, useContext, useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { buscarPerfil, entrar as entrarService, sair as sairService } from "@/services/authService";
import { PERFIS } from "@/lib/perfis";

// Quem está logado. Uso: const { usuario, perfil, ehAdmin, entrar, sair } = useAuth();
//  - sessão  → vem do Supabase Auth (guardada pelo próprio SDK)
//  - perfil  → linha da tabela "perfis" (nome e papel admin/usuario), buscada com TanStack Query
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [sessao, setSessao] = useState(null);
  const [carregandoSessao, setCarregandoSessao] = useState(true);

  useEffect(() => {
    // 1) sessão que já existia ao abrir o site; 2) avisos de login/logout/renovação de token.
    supabase.auth.getSession().then(({ data }) => {
      setSessao(data.session);
      setCarregandoSessao(false);
    });
    const { data } = supabase.auth.onAuthStateChange((_evento, novaSessao) => setSessao(novaSessao));
    return () => data.subscription.unsubscribe();
  }, []);

  const usuario = sessao?.user ?? null;

  const consultaPerfil = useQuery({
    queryKey: ["perfil", usuario?.id],
    queryFn: () => buscarPerfil(usuario.id),
    enabled: Boolean(usuario),
    staleTime: 5 * 60_000
  });

  async function entrar(credenciais) {
    await entrarService(credenciais);
  }

  async function sair() {
    await sairService();
    queryClient.clear(); // não deixa dados de um usuário aparecerem para o próximo
  }

  const perfil = consultaPerfil.data ?? null;

  const valor = {
    usuario,
    perfil,
    // "carregando" = ainda não sabemos quem é nem qual o papel (evita redirecionar cedo demais)
    carregando: carregandoSessao || (Boolean(usuario) && consultaPerfil.isPending),
    erroPerfil: consultaPerfil.error,
    recarregarPerfil: consultaPerfil.refetch,
    ehAdmin: perfil?.perfil === PERFIS.ADMIN,
    entrar,
    sair
  };

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const contexto = useContext(AuthContext);
  if (!contexto) throw new Error("useAuth precisa estar dentro de <AuthProvider>.");
  return contexto;
}
