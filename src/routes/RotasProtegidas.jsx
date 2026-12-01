import { Navigate, Outlet, useLocation } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { Alert } from "@/components/ui/States";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/contexts/AuthContext";
import { HOME_POR_PERFIL } from "@/lib/perfis";

function TelaCarregando() {
  return (
    <div className="flex min-h-dvh items-center justify-center gap-2 text-texto-suave">
      <Loader2 className="size-5 animate-spin" aria-hidden />
      Carregando...
    </div>
  );
}

/**
 * 1ª camada: só passa quem está logado. Sem login → /login (e volta para onde estava depois).
 * Também garante que o PERFIL já foi carregado antes de qualquer página protegida aparecer.
 */
export function RotaProtegida() {
  const { usuario, perfil, carregando, erroPerfil, recarregarPerfil, sair } = useAuth();
  const local = useLocation();

  if (carregando) return <TelaCarregando />;
  if (!usuario) return <Navigate to="/login" replace state={{ de: local }} />;

  if (erroPerfil || !perfil) {
    return (
      <div className="mx-auto mt-20 max-w-md px-4">
        <Alert tom="perigo" titulo="Não foi possível carregar seu perfil">
          Tente novamente ou saia e entre outra vez.
        </Alert>
        <div className="mt-4 flex gap-2">
          <Button onClick={() => recarregarPerfil()}>Tentar de novo</Button>
          <Button variante="secundaria" onClick={sair}>
            Sair
          </Button>
        </div>
      </div>
    );
  }
  return <Outlet />;
}

/**
 * 2ª camada: só passa quem tem um dos perfis permitidos. Outro perfil → vai para a sua própria página inicial.
 * Isto é só interface. Mesmo que alguém burle a rota, o RLS no banco continua negando os dados.
 */
export function RotaPerfil({ perfis }) {
  const { perfil } = useAuth();
  return perfis.includes(perfil.perfil) ? <Outlet /> : <Navigate to={HOME_POR_PERFIL[perfil.perfil]} replace />;
}

// "/" → manda cada perfil para a sua página inicial.
export function PaginaInicial() {
  const { perfil } = useAuth();
  return <Navigate to={HOME_POR_PERFIL[perfil.perfil]} replace />;
}
