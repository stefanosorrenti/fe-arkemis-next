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

export default function AppCancelAppointmentModal({ appointment, onUpdated, disabled }) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  function handleCancel() {
    if (saving || disabled || appointment.status !== "scheduled") return;

    const token = sessionStorage.getItem("access_token");
    setSaving(true);
    setMessage("");

    api.put(`/appointments/${appointment.id}/cancellation`, undefined, {
      headers: {
        Authorization: `Bearer ${token}`,
        "X-Expected-Version": appointment.version,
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
          : "Annullamento non confermato. Ricarica il dettaglio prima di riprovare.");
      })
      .finally(() => setSaving(false));
  }

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => {
      if (saving) return;
      setOpen(nextOpen);
      if (nextOpen) setMessage("");
    }}>
      <DialogTrigger render={<Button variant="outline" disabled={disabled} />}>
        Annulla appuntamento
      </DialogTrigger>
      <DialogContent showCloseButton={!saving} aria-busy={saving}>
        <DialogHeader>
          <DialogTitle>Annulla appuntamento</DialogTitle>
          <DialogDescription>
            Vuoi annullare l'appuntamento del {new Date(appointment.starts_at).toLocaleString("it-IT", {
              timeZone: "Europe/Rome", dateStyle: "short", timeStyle: "short",
            })}? L'appuntamento rimarrà nell'elenco con stato Annullato e non sarà possibile registrarne le presenze.
          </DialogDescription>
        </DialogHeader>

        {message && <p role="alert">{message}</p>}

        <div className="flex justify-end gap-3 border-t pt-4">
          <DialogClose render={<Button variant="outline" disabled={saving} />}>
            Indietro
          </DialogClose>
          <Button onClick={handleCancel} disabled={saving || disabled}>
            {saving ? <AppLoading label="Annullamento…" className="min-h-0 text-current [&_svg]:size-4" /> : "Conferma annullamento"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
