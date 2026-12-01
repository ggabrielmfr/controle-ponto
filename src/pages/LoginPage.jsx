import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { LogIn } from "lucide-react";
import { AuthLayout } from "@/layouts/AuthLayout";
import { Field, Input } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/States";
import { useAuth } from "@/contexts/AuthContext";
import { mensagemErro } from "@/lib/erros";

export function LoginPage() {
  const { usuario, carregando, entrar } = useAuth();
  const navegar = useNavigate();
  const local = useLocation();
  const [valores, setValores] = useState({ email: "", senha: "" });
  const [erros, setErros] = useState({});
  const login = useMutation({ mutationFn: entrar });

  // Já logado? Vai direto para o sistema.
  if (!carregando && usuario) return <Navigate to="/" replace />;

  const alterar = (campo) => (e) => setValores((v) => ({ ...v, [campo]: e.target.value }));

  function enviar(e) {
    e.preventDefault();
    const novosErros = {};
    if (!/^\S+@\S+\.\S+$/.test(valores.email)) novosErros.email = "Informe um e-mail válido.";
    if (!valores.senha) novosErros.senha = "Informe a senha.";
    setErros(novosErros);
    if (Object.keys(novosErros).length) return;
    login.mutate(valores, {
      // Volta para a página que a pessoa tentou abrir antes do login.
      onSuccess: () => navegar(local.state?.de?.pathname ?? "/", { replace: true })
    });
  }

  return (
    <AuthLayout titulo="Entrar" descricao="Use seu e-mail e senha para acessar o controle de ponto.">
      <form onSubmit={enviar} noValidate className="flex flex-col gap-4">
        {login.isError && <Alert tom="perigo">{mensagemErro(login.error)}</Alert>}

        <Field rotulo="E-mail" erro={erros.email}>
          <Input type="email" value={valores.email} onChange={alterar("email")} autoComplete="username" inputMode="email" placeholder="nome@exemplo.com" autoFocus />
        </Field>
        <Field rotulo="Senha" erro={erros.senha}>
          <Input type="password" value={valores.senha} onChange={alterar("senha")} autoComplete="current-password" />
        </Field>

        <Button type="submit" carregando={login.isPending} className="mt-2 w-full">
          {!login.isPending && <LogIn className="size-4" aria-hidden />}
          Entrar
        </Button>

        <p className="text-center text-sm text-texto-suave">
          Primeiro acesso?{" "}
          <Link to="/cadastro" className="font-medium text-primaria hover:underline">
            Criar conta
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
