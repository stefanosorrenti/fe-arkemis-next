"use client";

import { useState } from "react";
import { api } from "@/app/lib/api";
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

export default function AppNewStudentModal({ onCreated }) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [educators, setEducators] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  function loadEducators(offset) {
    const token = sessionStorage.getItem("access_token");
    setLoading(true);
    setMessage("");

    api.get("/educators", {
      headers: { Authorization: `Bearer ${token}` },
      params: { is_active: true, limit: 20, offset },
      timeout: 15000,
    })
      .then((response) => {
        setEducators((currentData) =>
          offset === 0 ? response.data.items : [...currentData, ...response.data.items]
        );
        setTotal(response.data.total);
      })
      .catch(() => setMessage("Impossibile caricare gli educatori."))
      .finally(() => setLoading(false));
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (saving || loading || educators.length === 0) return;

    const form = event.currentTarget;
    const formData = new FormData(form);
    const token = sessionStorage.getItem("access_token");
    setSaving(true);
    setSaveMessage("");

    api.post("/students", {
      first_name: formData.get("first_name").trim(),
      last_name: formData.get("last_name").trim(),
      study_track: formData.get("study_track").trim(),
      school_class: formData.get("school_class").trim(),
      educator_id: Number(formData.get("educator_id")),
    }, {
      headers: { Authorization: `Bearer ${token}` },
      timeout: 15000,
    })
      .then(() => {
        form.reset();
        setOpen(false);
        onCreated();
      })
      .catch((error) => {
        const detail = error.response?.data?.detail;
        setSaveMessage(
          typeof detail === "string"
            ? detail
            : "Salvataggio non confermato. Verifica l'elenco prima di riprovare."
        );
      })
      .finally(() => setSaving(false));
  }

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => {
      if (saving) return;
      setOpen(nextOpen);
      if (nextOpen) {
        setSaveMessage("");
        setEducators([]);
        setTotal(0);
        loadEducators(0);
      }
    }}>
      <DialogTrigger render={<Button disabled={loading} />}>Nuovo ragazzo</DialogTrigger>
      <DialogContent showCloseButton={!saving}>
        <DialogHeader>
          <DialogTitle>Nuovo ragazzo</DialogTitle>
          <DialogDescription>Inserisci i dati del ragazzo.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} aria-busy={saving}>
          <fieldset disabled={saving} className="space-y-4">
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
                disabled={loading || educators.length === 0}
                required
                className="h-8 w-full rounded-lg border border-input bg-background px-2 text-sm disabled:opacity-50"
              >
                <option value="">Seleziona un educatore</option>
                {educators.map((educator) => (
                  <option key={educator.id} value={educator.id}>
                    {educator.first_name} {educator.last_name}
                  </option>
                ))}
              </select>
              {loading && <p role="status">Caricamento educatori…</p>}
              {message && <p role="alert">{message}</p>}
              {!loading && !message && educators.length === 0 && (
                <p>Nessun educatore attivo disponibile.</p>
              )}
              {(message || educators.length < total) && (
                <Button
                  type="button"
                  variant="outline"
                  disabled={loading}
                  onClick={() => loadEducators(educators.length)}
                >
                  {message ? "Riprova" : "Carica altri"}
                </Button>
              )}
            </div>

            {saveMessage && <p role="alert">{saveMessage}</p>}

            <div className="flex justify-end gap-2">
              <DialogClose render={<Button type="button" variant="outline" />}>
                Annulla
              </DialogClose>
              <Button type="submit" disabled={saving || loading || educators.length === 0}>
                {saving ? "Salvataggio…" : "Salva"}
              </Button>
            </div>
          </fieldset>
        </form>
      </DialogContent>
    </Dialog>
  );
}
