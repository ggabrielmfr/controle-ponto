import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";

/**
 * Modal + <form> + botões Cancelar/Salvar. Os formulários do projeto só definem os campos (children).
 * O "id" liga o botão Salvar (no rodapé, fora do <form>) ao formulário.
 */
export function FormModal({ aberto, titulo, descricao, onFechar, onEnviar, carregando, rotuloEnviar = "Salvar", tamanho = "md", children }) {
  return (
    <Modal
      aberto={aberto}
      onFechar={onFechar}
      titulo={titulo}
      descricao={descricao}
      tamanho={tamanho}
      rodape={
        <>
          <Button variante="secundaria" onClick={onFechar}>
            Cancelar
          </Button>
          <Button type="submit" form="form-modal" carregando={carregando}>
            {rotuloEnviar}
          </Button>
        </>
      }
    >
      <form id="form-modal" onSubmit={onEnviar} noValidate className="flex flex-col gap-4">
        {children}
      </form>
    </Modal>
  );
}
