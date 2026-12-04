"use client";

import AppLoading from "@/app/components/app-loading";

import { useState } from "react";
import { api } from "@/app/lib/api";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogTrigger, DialogContent, DialogHeader,
  DialogTitle, DialogDescription, DialogClose,
} from "@/components/ui/dialog";

export default function AppDeleteActivityModal({ activity, onDeleted }) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  function handleDelete() {
    if (saving) return;

    const token = sessionStorage.getItem("access_token");
    setSaving(true);
    setMessage("");

    api.delete(`/activities/${activity.id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "X-Expected-Version": activity.version,
        "X-Expected-Appointment-Version": activity.appointment_version,
      },
      timeout: 15000,
    })
      .then(() => {
        setOpen(false);
        onDeleted();
      })
      .catch((error) => {
        const detail = error.response?.data?.detail;
        setMessage(typeof detail === "string"
          ? detail
          : "Eliminazione non confermata. Ricarica l'elenco prima di riprovare.");
      })
      .finally(() => setSaving(false));
  }

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => {
      if (saving) return;
      setOpen(nextOpen);
      if (nextOpen) setMessage("");
    }}>
      <DialogTrigger render={<Button variant="outline" />}>Elimina</DialogTrigger>
      <DialogContent showCloseButton={!saving} aria-busy={saving}>
        <DialogHeader>
          <DialogTitle>Elimina attività</DialogTitle>
          <DialogDescription>
            Vuoi eliminare l'attività di {activity.subject.name} ({activity.activity_type.name})
            dell'incontro del {new Date(activity.appointment_starts_at).toLocaleString("it-IT", {
              timeZone: "Europe/Rome", dateStyle: "short", timeStyle: "short",
            })}? L'eliminazione è definitiva. Appuntamento, presenze e sessione rimangono invariati.
          </DialogDescription>
        </DialogHeader>
        {message && <p role="alert">{message}</p>}
        <div className="flex justify-end gap-3 border-t pt-4">
          <DialogClose render={<Button variant="outline" disabled={saving} />}>Annulla</DialogClose>
          <Button onClick={handleDelete} disabled={saving}>
            {saving ? <AppLoading label="Eliminazione…" className="min-h-0 text-current [&_svg]:size-4" /> : "Conferma eliminazione"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
