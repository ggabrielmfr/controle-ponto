import { useState } from "react";
import { Field, Textarea } from "@/components/ui/Field";
import { formatarData, formatarHora } from "@/lib/format";
import { FormModal } from "./FormModal";

// Usuário: justifica um registro SEU (o RLS impede registro de outra pessoa).
export function JustificativaForm({ registro, carregando, onSalvar, onFechar }) {
  const [descricao, setDescricao] = useState("");
  const [erro, setErro] = useState("");

  function enviar(e) {
    e.preventDefault();
    if (descricao.trim().length < 10) return setErro("Explique o motivo com pelo menos 10 caracteres.");
    setErro("");
    onSalvar({ id_registro_ponto: registro.id_registro_ponto, descricao });
  }

  return (
    <FormModal
      aberto
      titulo="Justificar registro"
      descricao={`${formatarData(registro.data)} · entrada ${formatarHora(registro.hora_entrada)} · saída ${formatarHora(registro.hora_saida)}`}
      onFechar={onFechar}
      onEnviar={enviar}
      carregando={carregando}
      rotuloEnviar="Enviar justificativa"
    >
      <Field rotulo="Motivo" obrigatorio erro={erro} dica="Ex.: esqueci de registrar a saída, consulta médica, falha no sistema.">
        <Textarea value={descricao} onChange={(e) => setDescricao(e.target.value)} maxLength={500} autoFocus />
      </Field>
    </FormModal>
  );
}
