import { useState } from "react";
import { Alert } from "@/components/ui/States";
import { Checkbox, Field, Input, Select } from "@/components/ui/Field";
import { useDepartamentos } from "@/hooks/useDepartamentos";
import { useFuncionarios, usePerfis } from "@/hooks/useFuncionarios";
import { FormModal } from "./FormModal";

export function FuncionarioForm({ inicial, carregando, onSalvar, onFechar }) {
  const departamentos = useDepartamentos();
  const funcionarios = useFuncionarios();
  const perfis = usePerfis();

  const [valores, setValores] = useState({
    nome: inicial?.nome ?? "",
    cargo: inicial?.cargo ?? "",
    id_departamento: inicial?.id_departamento ?? "",
    user_id: inicial?.user_id ?? "",
    ativo: inicial?.ativo ?? true
  });
  const [erros, setErros] = useState({});

  const alterar = (campo) => (e) =>
    setValores((v) => ({ ...v, [campo]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  // Departamentos ativos (+ o atual do funcionário, mesmo que depois desativado).
  const opcoesDepto = (departamentos.data ?? []).filter((d) => d.ativo || d.id_departamento === inicial?.id_departamento);

  // Logins que ainda não pertencem a nenhum funcionário (+ o login atual deste funcionário).
  const emUso = new Set((funcionarios.data ?? []).map((f) => f.user_id).filter(Boolean));
  const opcoesLogin = (perfis.data ?? []).filter((p) => !emUso.has(p.user_id) || p.user_id === inicial?.user_id);

  const carregandoListas = departamentos.isPending || perfis.isPending || funcionarios.isPending;
  const erroListas = departamentos.error || perfis.error || funcionarios.error;

  function enviar(e) {
    e.preventDefault();
    const novosErros = {};
    if (valores.nome.trim().length < 3) novosErros.nome = "Informe o nome completo.";
    if (!valores.cargo.trim()) novosErros.cargo = "Informe o cargo.";
    if (!valores.id_departamento) novosErros.id_departamento = "Escolha um departamento.";
    setErros(novosErros);
    if (Object.keys(novosErros).length) return;
    onSalvar({ ...inicial, ...valores, nome: valores.nome.trim(), cargo: valores.cargo.trim() });
  }

  return (
    <FormModal
      aberto
      titulo={inicial ? "Editar funcionário" : "Novo funcionário"}
      onFechar={onFechar}
      onEnviar={enviar}
      carregando={carregando}
    >
      {erroListas && <Alert tom="perigo">Não foi possível carregar departamentos/usuários. Feche e tente de novo.</Alert>}
      <Field rotulo="Nome" obrigatorio erro={erros.nome}>
        <Input value={valores.nome} onChange={alterar("nome")} autoFocus />
      </Field>
      <Field rotulo="Cargo" obrigatorio erro={erros.cargo}>
        <Input value={valores.cargo} onChange={alterar("cargo")} />
      </Field>
      <Field rotulo="Departamento" obrigatorio erro={erros.id_departamento}>
        <Select value={valores.id_departamento} onChange={alterar("id_departamento")} disabled={carregandoListas}>
          <option value="">{carregandoListas ? "Carregando..." : "Selecione..."}</option>
          {opcoesDepto.map((d) => (
            <option key={d.id_departamento} value={d.id_departamento}>
              {d.nome}
            </option>
          ))}
        </Select>
      </Field>
      <Field rotulo="Usuário (login)" dica="Quem se cadastrou no sistema e ainda não está vinculado. Sem vínculo, o funcionário não consegue bater ponto.">
        <Select value={valores.user_id} onChange={alterar("user_id")} disabled={carregandoListas}>
          <option value="">Sem vínculo</option>
          {opcoesLogin.map((p) => (
            <option key={p.user_id} value={p.user_id}>
              {p.nome} ({p.email})
            </option>
          ))}
        </Select>
      </Field>
      <Checkbox rotulo="Ativo" descricao="Funcionários inativos não conseguem registrar ponto." checked={valores.ativo} onChange={alterar("ativo")} />
    </FormModal>
  );
}
