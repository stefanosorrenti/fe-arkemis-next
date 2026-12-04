"use client";

import AppLoading from "@/app/components/app-loading";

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
  const action = student.is_archived ? "Riattiva" : "Archivia";

  function handleArchive() {
    if (saving) return;

    const token = sessionStorage.getItem("access_token");
    setSaving(true);
    setMessage("");

    api.patch(`/students/${student.id}`, { is_archived: !student.is_archived }, {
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
          : "Operazione non confermata. Verifica l'elenco prima di riprovare.");
      })
      .finally(() => setSaving(false));
  }

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => {
      if (saving) return;
      setOpen(nextOpen);
      if (nextOpen) setMessage("");
    }}>
      <DialogTrigger render={<Button variant="outline" />}>{action}</DialogTrigger>
      <DialogContent showCloseButton={!saving} aria-busy={saving}>
        <DialogHeader>
          <DialogTitle>{action} ragazzo</DialogTitle>
          <DialogDescription>
            Vuoi {student.is_archived ? "riattivare" : "archiviare"} {student.first_name} {student.last_name}?{" "}
            {student.is_archived
              ? "Il ragazzo tornerà nell’elenco degli attivi."
              : "Il ragazzo sarà rimosso dall’elenco degli attivi, ma resterà tra gli archiviati."}
          </DialogDescription>
        </DialogHeader>

        {message && <p role="alert">{message}</p>}

        <div className="flex justify-end gap-3 border-t pt-4">
          <DialogClose render={<Button variant="outline" disabled={saving} />}>
            Annulla
          </DialogClose>
          <Button onClick={handleArchive} disabled={saving}>
            {saving ? <AppLoading label="Salvataggio…" className="min-h-0 text-current [&_svg]:size-4" /> : action}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
