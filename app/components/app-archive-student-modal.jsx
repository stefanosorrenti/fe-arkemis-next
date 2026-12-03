"use client";

import { useState } from "react";
import { api } from "@/app/lib/api";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog";

export default function AppArchiveStudentModal({ student, onUpdated }) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  function handleArchive() {
    if (saving) return;

    const token = sessionStorage.getItem("access_token");
    setSaving(true);
    setMessage("");

    api.patch(`/students/${student.id}`, { is_archived: true }, {
      headers: {
        Authorization: `Bearer ${token}`,
        "X-Expected-Version": student.version,
      },
      timeout: 15000,
    })
      .then(() => {
        setOpen(false);
        onUpdated();
      })
      .catch((error) => {
        const detail = error.response?.data?.detail;
        setMessage(typeof detail === "string"
          ? detail
          : "Archiviazione non confermata. Verifica l'elenco prima di riprovare.");
      })
      .finally(() => setSaving(false));
  }

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => {
      if (saving) return;
      setOpen(nextOpen);
      if (nextOpen) setMessage("");
    }}>
      <DialogTrigger render={<Button variant="outline" />}>Archivia</DialogTrigger>
      <DialogContent showCloseButton={!saving} aria-busy={saving}>
        <DialogHeader>
          <DialogTitle>Archivia ragazzo</DialogTitle>
          <DialogDescription>
            Vuoi archiviare {student.first_name} {student.last_name}? Il ragazzo
            sarà rimosso dall’elenco degli attivi, ma resterà tra gli archiviati.
          </DialogDescription>
        </DialogHeader>

        {message && <p role="alert">{message}</p>}

        <div className="flex justify-end gap-2">
          <DialogClose render={<Button variant="outline" disabled={saving} />}>
            Annulla
          </DialogClose>
          <Button onClick={handleArchive} disabled={saving}>
            {saving ? "Archiviazione…" : "Archivia"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
