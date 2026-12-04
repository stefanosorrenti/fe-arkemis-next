"use client";

import AppLoading from "@/app/components/app-loading";

import { useState } from "react";
import { api } from "@/app/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog, DialogTrigger, DialogContent, DialogHeader,
  DialogTitle, DialogDescription, DialogClose,
} from "@/components/ui/dialog";

export default function AppNewAppointmentModal({ onCreated }) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [educators, setEducators] = useState([]);
  const [educatorTotal, setEducatorTotal] = useState(0);
  const [educatorLoading, setEducatorLoading] = useState(false);
  const [educatorMessage, setEducatorMessage] = useState("");
  const [students, setStudents] = useState([]);
  const [studentTotal, setStudentTotal] = useState(0);
  const [studentLoading, setStudentLoading] = useState(false);
  const [studentMessage, setStudentMessage] = useState("");

  function loadEducators(offset) {
    const token = sessionStorage.getItem("access_token");
    setEducatorLoading(true);
    setEducatorMessage("");
    api.get("/educators", {
      headers: { Authorization: `Bearer ${token}` },
      params: { is_active: true, limit: 20, offset },
      timeout: 15000,
    })
      .then((response) => {
        setEducators((currentData) => offset === 0 ? response.data.items : [...currentData, ...response.data.items]);
        setEducatorTotal(response.data.total);
      })
      .catch(() => setEducatorMessage("Impossibile caricare gli educatori."))
      .finally(() => setEducatorLoading(false));
  }

  function loadStudents(offset) {
    const token = sessionStorage.getItem("access_token");
    setStudentLoading(true);
    setStudentMessage("");
    api.get("/students", {
      headers: { Authorization: `Bearer ${token}` },
      params: { state: "active", limit: 20, offset },
      timeout: 15000,
    })
      .then((response) => {
        setStudents((currentData) => offset === 0 ? response.data.items : [...currentData, ...response.data.items]);
        setStudentTotal(response.data.total);
      })
      .catch(() => setStudentMessage("Impossibile caricare i ragazzi."))
      .finally(() => setStudentLoading(false));
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (saving || educatorLoading || studentLoading || !educators.length || !students.length) return;

    const form = event.currentTarget;
    const formData = new FormData(form);
    const studentIds = formData.getAll("student_ids").map(Number);
    setSaveMessage("");
    if (studentIds.length < 1 || studentIds.length > 20) {
      setSaveMessage("Seleziona da 1 a 20 ragazzi.");
      return;
    }

    const token = sessionStorage.getItem("access_token");
    setSaving(true);
    api.post("/appointments", {
      educator_id: Number(formData.get("educator_id")),
      starts_at: new Date(formData.get("starts_at")).toISOString(),
      duration_minutes: Number(formData.get("duration_minutes")),
      student_ids: studentIds,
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
        setSaveMessage(typeof detail === "string" ? detail : "Salvataggio non confermato. Verifica l'elenco prima di riprovare.");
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
        setEducatorTotal(0);
        setStudents([]);
        setStudentTotal(0);
        loadEducators(0);
        loadStudents(0);
      }
    }}>
      <DialogTrigger render={<Button disabled={educatorLoading || studentLoading} />}>Nuovo appuntamento</DialogTrigger>
      <DialogContent showCloseButton={!saving} className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Nuovo appuntamento</DialogTitle>
          <DialogDescription>Seleziona educatore, orario e ragazzi partecipanti.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} aria-busy={saving}>
          <fieldset disabled={saving} className="space-y-5">
            <div className="space-y-2">
              <label htmlFor="appointment-educator">Educatore</label>
              <select id="appointment-educator" name="educator_id" defaultValue="" required
                disabled={educatorLoading || educators.length === 0}
                className="h-8 w-full rounded-lg border border-input bg-background px-2 text-sm disabled:opacity-50">
                <option value="">Seleziona un educatore</option>
                {educators.map((educator) => (
                  <option key={educator.id} value={educator.id}>{educator.first_name} {educator.last_name}</option>
                ))}
              </select>
              {educatorLoading && <AppLoading label="Caricamento educatori…" className="min-h-12" />}
              {educatorMessage && <p role="alert">{educatorMessage}</p>}
              {!educatorLoading && !educatorMessage && educators.length === 0 && <p>Nessun educatore attivo disponibile.</p>}
              {(educatorMessage || educators.length < educatorTotal) && (
                <Button type="button" variant="outline" disabled={educatorLoading} onClick={() => loadEducators(educators.length)}>
                  {educatorMessage ? "Riprova" : "Carica altri educatori"}
                </Button>
              )}
            </div>
            <div className="space-y-2">
              <label htmlFor="appointment-start">Data e ora</label>
              <Input id="appointment-start" name="starts_at" type="datetime-local" required />
            </div>
            <div className="space-y-2">
              <label htmlFor="appointment-duration">Durata in minuti</label>
              <Input id="appointment-duration" name="duration_minutes" type="number" min={15} max={480} step={1} required />
            </div>
            <fieldset className="space-y-2">
              <legend>Ragazzi partecipanti (da 1 a 20)</legend>
              <div className="max-h-40 space-y-2 overflow-y-auto rounded-lg border p-3">
                {students.map((student) => (
                  <label key={student.id} className="flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-muted/50">
                    <input type="checkbox" name="student_ids" value={student.id} />
                    {student.first_name} {student.last_name}
                  </label>
                ))}
              </div>
              {studentLoading && <AppLoading label="Caricamento ragazzi…" className="min-h-12" />}
              {studentMessage && <p role="alert">{studentMessage}</p>}
              {!studentLoading && !studentMessage && students.length === 0 && <p>Nessun ragazzo attivo disponibile.</p>}
              {(studentMessage || students.length < studentTotal) && (
                <Button type="button" variant="outline" disabled={studentLoading} onClick={() => loadStudents(students.length)}>
                  {studentMessage ? "Riprova" : "Carica altri ragazzi"}
                </Button>
              )}
            </fieldset>
            {saveMessage && <p role="alert">{saveMessage}</p>}
            <div className="flex justify-end gap-3 border-t pt-4">
              <DialogClose render={<Button type="button" variant="outline" />}>Annulla</DialogClose>
              <Button type="submit" disabled={saving || educatorLoading || studentLoading || !educators.length || !students.length}>
                {saving ? <AppLoading label="Salvataggio…" className="min-h-0 text-current [&_svg]:size-4" /> : "Salva"}
              </Button>
            </div>
          </fieldset>
        </form>
      </DialogContent>
    </Dialog>
  );
}
