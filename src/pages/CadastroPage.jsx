import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { UserPlus } from "lucide-react";
import { AuthLayout } from "@/layouts/AuthLayout";
import { Field, Input } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/States";
import { useAuth } from "@/contexts/AuthContext";
import { cadastrar } from "@/services/authService";
import { mensagemErro } from "@/lib/erros";

// Quem se cadastra recebe o perfil "usuario" (o trigger do banco define isso — o cliente não escolhe).
export function CadastroPage() {
  const { usuario, carregando } = useAuth();
  const navegar = useNavigate();
  const [valores, setValores] = useState({ nome: "", email: "", senha: "", confirmar: "" });
  const [erros, setErros] = useState({});
  const cadastro = useMutation({ mutationFn: cadastrar });

  if (!carregando && usuario) return <Navigate to="/" replace />;

  const alterar = (campo) => (e) => setValores((v) => ({ ...v, [campo]: e.target.value }));

  function enviar(e) {
    e.preventDefault();
    const novosErros = {};
    if (valores.nome.trim().length < 3) novosErros.nome = "Informe seu nome completo.";
    if (!/^\S+@\S+\.\S+$/.test(valores.email)) novosErros.email = "Informe um e-mail válido.";
    if (valores.senha.length < 6) novosErros.senha = "A senha precisa de pelo menos 6 caracteres.";
    if (valores.confirmar !== valores.senha) novosErros.confirmar = "As senhas não conferem.";
    setErros(novosErros);
    if (Object.keys(novosErros).length) return;
    cadastro.mutate(
      { nome: valores.nome.trim(), email: valores.email, senha: valores.senha },
      { onSuccess: (r) => r.session && navegar("/", { replace: true }) } // sem sessão = precisa confirmar e-mail
    );
  }

  // Projeto com "Confirm email" ligado: a conta existe, mas só entra depois de confirmar.
  if (cadastro.isSuccess && !cadastro.data.session) {
    return (
      <AuthLayout titulo="Conta criada!">
        <Alert tom="sucesso" titulo="Quase lá">
          Enviamos um link de confirmação para {valores.email}. Confirme o e-mail e depois entre no sistema.
        </Alert>
        <Link to="/login" className="mt-6 block text-center text-sm font-medium text-primaria hover:underline">
          Ir para o login
        </Link>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout titulo="Criar conta" descricao="Depois do cadastro, o administrador vincula você ao seu cadastro de funcionário.">
      <form onSubmit={enviar} noValidate className="flex flex-col gap-4">
        {cadastro.isError && <Alert tom="perigo">{mensagemErro(cadastro.error)}</Alert>}

        <Field rotulo="Nome completo" erro={erros.nome}>
          <Input value={valores.nome} onChange={alterar("nome")} autoComplete="name" autoFocus />
        </Field>
        <Field rotulo="E-mail" erro={erros.email}>
          <Input type="email" value={valores.email} onChange={alterar("email")} autoComplete="username" inputMode="email" />
        </Field>
        <Field rotulo="Senha" erro={erros.senha}>
          <Input type="password" value={valores.senha} onChange={alterar("senha")} autoComplete="new-password" />
        </Field>
        <Field rotulo="Confirmar senha" erro={erros.confirmar}>
          <Input type="password" value={valores.confirmar} onChange={alterar("confirmar")} autoComplete="new-password" />
        </Field>

        <Button type="submit" carregando={cadastro.isPending} className="mt-2 w-full">
          {!cadastro.isPending && <UserPlus className="size-4" aria-hidden />}
          Criar conta
        </Button>

        <p className="text-center text-sm text-texto-suave">
          Já tem conta?{" "}
          <Link to="/login" className="font-medium text-primaria hover:underline">
            Entrar
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
