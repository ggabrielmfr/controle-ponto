import { useState } from "react";
import { Field, Textarea } from "@/components/ui/Field";
import { formatarData } from "@/lib/format";
import { FormModal } from "./FormModal";

// Admin: aprova ou rejeita. Para rejeitar, o parecer é obrigatório.
export function AvaliacaoForm({ justificativa, decisao, carregando, onSalvar, onFechar }) {
  const [parecer, setParecer] = useState("");
  const [erro, setErro] = useState("");
  const aprovando = decisao === "aprovada";
  const r = justificativa.registros_pontos;

  function enviar(e) {
    e.preventDefault();
    if (!aprovando && parecer.trim().length < 5) return setErro("Explique o motivo da rejeição.");
    onSalvar({ id_justificativa: justificativa.id_justificativa, status: decisao, parecer });
  }

  return (
    <FormModal
      aberto
      titulo={aprovando ? "Aprovar justificativa" : "Rejeitar justificativa"}
      descricao={`${r?.funcionarios?.nome ?? "Funcionário"} · ${formatarData(r?.data)}`}
      onFechar={onFechar}
      onEnviar={enviar}
      carregando={carregando}
      rotuloEnviar={aprovando ? "Aprovar" : "Rejeitar"}
    >
      <blockquote className="rounded-lg bg-superficie-2 px-4 py-3 text-[15px]">{justificativa.descricao}</blockquote>
      <Field rotulo="Parecer" obrigatorio={!aprovando} erro={erro} dica={aprovando ? "Opcional." : undefined}>
        <Textarea value={parecer} onChange={(e) => setParecer(e.target.value)} className="min-h-20" maxLength={300} />
      </Field>
    </FormModal>
  );
}
