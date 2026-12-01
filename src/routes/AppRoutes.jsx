import { Link, Route, Routes } from "react-router-dom";
import { AppLayout } from "@/layouts/AppLayout";
import { PaginaInicial, RotaPerfil, RotaProtegida } from "./RotasProtegidas";
import { PERFIS } from "@/lib/perfis";
import { LoginPage } from "@/pages/LoginPage";
import { CadastroPage } from "@/pages/CadastroPage";
import { MeuPontoPage } from "@/pages/MeuPontoPage";
import { PainelPage } from "@/pages/PainelPage";
import { RegistrosPage } from "@/pages/RegistrosPage";
import { FuncionariosPage } from "@/pages/FuncionariosPage";
import { DepartamentosPage } from "@/pages/DepartamentosPage";
import { JustificativasPage } from "@/pages/JustificativasPage";
import { EmptyState } from "@/components/ui/States";
import { classesBotao } from "@/components/ui/Button";

function NaoEncontrada() {
  return (
    <EmptyState
      titulo="Página não encontrada"
      descricao="O endereço digitado não existe."
      acao={
        <Link to="/" className={classesBotao({ variante: "secundaria" })}>
          Voltar ao início
        </Link>
      }
    />
  );
}

/**
 * Mapa de rotas:
 *   /login, /cadastro   públicas
 *   (logado)            RotaProtegida → AppLayout
 *     /meu-ponto            só usuario
 *     /painel, /registros, /funcionarios, /departamentos    só admin
 *     /justificativas       os dois (cada um vê o que o RLS permite)
 */
export function AppRoutes() {
  return (
    <Routes>
      <Route path="login" element={<LoginPage />} />
      <Route path="cadastro" element={<CadastroPage />} />
      <Route element={<RotaProtegida />}>
        <Route element={<AppLayout />}>
          <Route index element={<PaginaInicial />} />
          <Route element={<RotaPerfil perfis={[PERFIS.USUARIO]} />}>
            <Route path="meu-ponto" element={<MeuPontoPage />} />
          </Route>
          <Route element={<RotaPerfil perfis={[PERFIS.ADMIN]} />}>
            <Route path="painel" element={<PainelPage />} />
            <Route path="registros" element={<RegistrosPage />} />
            <Route path="funcionarios" element={<FuncionariosPage />} />
            <Route path="departamentos" element={<DepartamentosPage />} />
          </Route>
          <Route path="justificativas" element={<JustificativasPage />} />
          <Route path="*" element={<NaoEncontrada />} />
        </Route>
      </Route>
    </Routes>
  );
}
