import { useState } from "react";
import { Field, Input, Select } from "@/components/ui/Field";
import { useFuncionarios } from "@/hooks/useFuncionarios";
import { hojeISO } from "@/lib/format";
import { FormModal } from "./FormModal";

// Admin: cria ou corrige um registro de ponto (ex.: funcionário esqueceu de bater a saída).
export function RegistroForm({ inicial, carregando, onSalvar, onFechar }) {
  const funcionarios = useFuncionarios();
  const [valores, setValores] = useState({
    id_funcionario: inicial?.id_funcionario ?? "",
    data: inicial?.data ?? hojeISO(),
    hora_entrada: inicial?.hora_entrada?.slice(0, 5) ?? "",
    hora_saida: inicial?.hora_saida?.slice(0, 5) ?? "",
    status: inicial?.status ?? "completo"
  });
  const [erros, setErros] = useState({});

  const alterar = (campo) => (e) => setValores((v) => ({ ...v, [campo]: e.target.value }));

  function enviar(e) {
    e.preventDefault();
    const novosErros = {};
    if (!valores.id_funcionario) novosErros.id_funcionario = "Escolha o funcionário.";
    if (!valores.data) novosErros.data = "Informe a data.";
    if (!valores.hora_entrada) novosErros.hora_entrada = "Informe a hora de entrada.";
    if (valores.hora_saida && valores.hora_saida < valores.hora_entrada) novosErros.hora_saida = "A saída não pode ser antes da entrada.";
    setErros(novosErros);
    if (Object.keys(novosErros).length) return;
    onSalvar({ ...inicial, ...valores, status: valores.hora_saida && valores.status === "aberto" ? "completo" : valores.status });
  }

  return (
    <FormModal
      aberto
      titulo={inicial ? "Editar registro de ponto" : "Novo registro de ponto"}
      onFechar={onFechar}
      onEnviar={enviar}
      carregando={carregando}
    >
      <Field rotulo="Funcionário" obrigatorio erro={erros.id_funcionario}>
        <Select value={valores.id_funcionario} onChange={alterar("id_funcionario")} disabled={Boolean(inicial)}>
          <option value="">{funcionarios.isPending ? "Carregando..." : "Selecione..."}</option>
          {(funcionarios.data ?? []).map((f) => (
            <option key={f.id_funcionario} value={f.id_funcionario}>
              {f.nome}
            </option>
          ))}
        </Select>
      </Field>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field rotulo="Data" obrigatorio erro={erros.data}>
          <Input type="date" value={valores.data} onChange={alterar("data")} />
        </Field>
        <Field rotulo="Entrada" obrigatorio erro={erros.hora_entrada}>
          <Input type="time" value={valores.hora_entrada} onChange={alterar("hora_entrada")} />
        </Field>
        <Field rotulo="Saída" erro={erros.hora_saida}>
          <Input type="time" value={valores.hora_saida} onChange={alterar("hora_saida")} />
        </Field>
      </div>
      <Field rotulo="Status">
        <Select value={valores.status} onChange={alterar("status")}>
          <option value="aberto">Em andamento</option>
          <option value="completo">Completo</option>
          <option value="justificado">Justificado</option>
        </Select>
      </Field>
    </FormModal>
  );
}
