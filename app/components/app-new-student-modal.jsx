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

export default function AppNewStudentModal() {
  return (
    <Dialog>
      <DialogTrigger render={<Button />}>Nuovo ragazzo</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Nuovo ragazzo</DialogTitle>
          <DialogDescription>Inserisci i dati del ragazzo.</DialogDescription>
        </DialogHeader>

        <form className="space-y-4" onSubmit={(event) => event.preventDefault()}>
          <div className="space-y-2">
            <label htmlFor="new-first-name">Nome</label>
            <Input id="new-first-name" name="first_name" maxLength={100} required />
          </div>

          <div className="space-y-2">
            <label htmlFor="new-last-name">Cognome</label>
            <Input id="new-last-name" name="last_name" maxLength={100} required />
          </div>

          <div className="space-y-2">
            <label htmlFor="new-study-track">Indirizzo di studi</label>
            <Input id="new-study-track" name="study_track" maxLength={150} required />
          </div>

          <div className="space-y-2">
            <label htmlFor="new-school-class">Classe</label>
            <Input id="new-school-class" name="school_class" maxLength={30} required />
          </div>

          <div className="space-y-2">
            <label htmlFor="new-educator">Educatore</label>
            <select
              id="new-educator"
              name="educator_id"
              defaultValue=""
              disabled
              required
              className="h-8 w-full rounded-lg border border-input bg-background px-2 text-sm disabled:opacity-50"
            >
              <option value="">Seleziona un educatore</option>
            </select>
          </div>

          <div className="flex justify-end gap-2">
            <DialogClose render={<Button type="button" variant="outline" />}>
              Annulla
            </DialogClose>
            {/* Da abilitare dopo il collegamento delle API. */}
            <Button type="submit" disabled>Salva</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
