import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";

// Confirmação antes de uma ação destrutiva. "carregando" trava o botão enquanto a mutação roda.
export function ConfirmDialog({ aberto, titulo, texto, rotuloConfirmar = "Excluir", carregando, onConfirmar, onFechar }) {
  return (
    <Modal
      aberto={aberto}
      onFechar={onFechar}
      titulo={titulo}
      tamanho="sm"
      rodape={
        <>
          <Button variante="secundaria" onClick={onFechar}>
            Cancelar
          </Button>
          <Button variante="perigo" carregando={carregando} onClick={onConfirmar}>
            {rotuloConfirmar}
          </Button>
        </>
      }
    >
      <p className="text-[15px]">{texto}</p>
    </Modal>
  );
}
