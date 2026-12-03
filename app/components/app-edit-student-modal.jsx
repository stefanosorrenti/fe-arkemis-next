"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog";

export default function AppEditStudentModal({ student }) {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>Modifica</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Modifica ragazzo</DialogTitle>
          <DialogDescription>Aggiorna i dati del ragazzo selezionato.</DialogDescription>
        </DialogHeader>

        <form className="space-y-4" onSubmit={(event) => event.preventDefault()}>
          <div className="space-y-2">
            <label htmlFor={`edit-first-name-${student.id}`}>Nome</label>
            <Input
              id={`edit-first-name-${student.id}`}
              name="first_name"
              defaultValue={student.first_name}
              maxLength={100}
              required
            />
          </div>

          <div className="space-y-2">
            <label htmlFor={`edit-last-name-${student.id}`}>Cognome</label>
            <Input
              id={`edit-last-name-${student.id}`}
              name="last_name"
              defaultValue={student.last_name}
              maxLength={100}
              required
            />
          </div>

          <div className="space-y-2">
            <label htmlFor={`edit-study-track-${student.id}`}>Indirizzo di studi</label>
            <Input
              id={`edit-study-track-${student.id}`}
              name="study_track"
              defaultValue={student.study_track}
              maxLength={150}
              required
            />
          </div>

          <div className="space-y-2">
            <label htmlFor={`edit-school-class-${student.id}`}>Classe</label>
            <Input
              id={`edit-school-class-${student.id}`}
              name="school_class"
              defaultValue={student.school_class}
              maxLength={30}
              required
            />
          </div>

          <div className="space-y-2">
            <label htmlFor={`edit-educator-${student.id}`}>Educatore</label>
            <select
              id={`edit-educator-${student.id}`}
              name="educator_id"
              defaultValue={student.educator.id}
              disabled
              className="h-8 w-full rounded-lg border border-input bg-background px-2 text-sm disabled:opacity-50"
            >
              <option value={student.educator.id}>
                {student.educator.first_name} {student.educator.last_name}
              </option>
            </select>
          </div>

          <div className="flex justify-end gap-2">
            <DialogClose render={<Button type="button" variant="outline" />}>
              Annulla
            </DialogClose>
            {/* Da abilitare dopo il collegamento delle API. */}
            <Button type="submit" disabled>Salva modifiche</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
