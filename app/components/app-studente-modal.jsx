"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

export default function AppStudenteModal({ student, onClose }) {
  return (
    <Dialog
      open={Boolean(student)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Dettaglio ragazzo</DialogTitle>
          <DialogDescription>Dati del ragazzo selezionato.</DialogDescription>
        </DialogHeader>

        {student && (
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <dt>Nome</dt>
            <dd>{student.first_name}</dd>

            <dt>Cognome</dt>
            <dd>{student.last_name}</dd>

            <dt>Indirizzo di studi</dt>
            <dd>{student.study_track}</dd>

            <dt>Classe</dt>
            <dd>{student.school_class}</dd>

            <dt>Educatore</dt>
            <dd>
              {student.educator.first_name} {student.educator.last_name}
            </dd>

            <dt>Stato</dt>
            <dd>{student.is_archived ? "Archiviato" : "Attivo"}</dd>
          </dl>
        )}
      </DialogContent>
    </Dialog>
  );
}
