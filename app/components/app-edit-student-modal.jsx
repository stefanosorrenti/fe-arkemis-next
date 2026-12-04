"use client";

import AppLoading from "@/app/components/app-loading";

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

export default function AppEditStudentModal({ student, onUpdated }) {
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
    if (saving || loading) return;

    const formData = new FormData(event.currentTarget);
    const data = {
      first_name: formData.get("first_name").trim(),
      last_name: formData.get("last_name").trim(),
      study_track: formData.get("study_track").trim(),
      school_class: formData.get("school_class").trim(),
      educator_id: Number(formData.get("educator_id")),
    };

    const token = sessionStorage.getItem("access_token");
    setSaving(true);
    setSaveMessage("");

    api.patch(`/students/${student.id}`, data, {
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
        setSaveMessage(typeof detail === "string"
          ? detail
          : "Salvataggio non confermato. Verifica l'elenco prima di riprovare.");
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
      <DialogTrigger render={<Button variant="outline" disabled={loading} />}>Modifica</DialogTrigger>
      <DialogContent showCloseButton={!saving}>
        <DialogHeader>
          <DialogTitle>Modifica ragazzo</DialogTitle>
          <DialogDescription>Aggiorna i dati del ragazzo selezionato.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} aria-busy={saving}>
          <fieldset disabled={saving} className="space-y-5">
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
              disabled={loading}
              required
              className="h-8 w-full rounded-lg border border-input bg-background px-2 text-sm disabled:opacity-50"
            >
              <option value={student.educator.id}>
                {student.educator.first_name} {student.educator.last_name}
              </option>
              {educators
                .filter((educator) => educator.id !== student.educator.id)
                .map((educator) => (
                  <option key={educator.id} value={educator.id}>
                    {educator.first_name} {educator.last_name}
                  </option>
                ))}
            </select>
            {loading && <AppLoading label="Caricamento educatori…" className="min-h-12" />}
            {message && <p role="alert">{message}</p>}
            {!loading && !message && total === 0 && (
              <p>Nessun educatore attivo disponibile. Rimane quello già assegnato.</p>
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

          <div className="flex justify-end gap-3 border-t pt-4">
            <DialogClose render={<Button type="button" variant="outline" />}>
              Annulla
            </DialogClose>
            <Button type="submit" disabled={saving || loading}>
              {saving ? <AppLoading label="Salvataggio…" className="min-h-0 text-current [&_svg]:size-4" /> : "Salva modifiche"}
            </Button>
          </div>
          </fieldset>
        </form>
      </DialogContent>
    </Dialog>
  );
}
