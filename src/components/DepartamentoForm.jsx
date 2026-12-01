import { useState } from "react";
import { Checkbox, Field, Input, Textarea } from "@/components/ui/Field";
import { FormModal } from "./FormModal";

// Formulário controlado: cada campo é um estado; "erros" guarda a validação por campo.
export function DepartamentoForm({ inicial, carregando, onSalvar, onFechar }) {
  const [valores, setValores] = useState({
    nome: inicial?.nome ?? "",
    descricao: inicial?.descricao ?? "",
    ativo: inicial?.ativo ?? true
  });
  const [erros, setErros] = useState({});

  const alterar = (campo) => (e) =>
    setValores((v) => ({ ...v, [campo]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  function enviar(e) {
    e.preventDefault();
    const novosErros = {};
    if (valores.nome.trim().length < 2) novosErros.nome = "Informe o nome (mínimo 2 letras).";
    setErros(novosErros);
    if (Object.keys(novosErros).length) return;
    onSalvar({ ...inicial, ...valores, nome: valores.nome.trim() });
  }

  return (
    <FormModal
      aberto
      titulo={inicial ? "Editar departamento" : "Novo departamento"}
      onFechar={onFechar}
      onEnviar={enviar}
      carregando={carregando}
    >
      <Field rotulo="Nome" obrigatorio erro={erros.nome}>
        <Input value={valores.nome} onChange={alterar("nome")} autoFocus />
      </Field>
      <Field rotulo="Descrição">
        <Textarea value={valores.descricao} onChange={alterar("descricao")} className="min-h-20" />
      </Field>
      <Checkbox rotulo="Ativo" descricao="Departamentos inativos não aparecem ao cadastrar funcionários." checked={valores.ativo} onChange={alterar("ativo")} />
    </FormModal>
  );
}
