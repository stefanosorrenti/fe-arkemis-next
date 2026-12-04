"use client";

import AppLoading from "@/app/components/app-loading";

import { useState } from "react";
import { api } from "@/app/lib/api";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogTrigger, DialogContent, DialogHeader,
  DialogTitle, DialogDescription, DialogClose,
} from "@/components/ui/dialog";

export default function AppNewActivityModal({ appointment, onCreated }) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [subjects, setSubjects] = useState([]);
  const [subjectTotal, setSubjectTotal] = useState(0);
  const [subjectLoading, setSubjectLoading] = useState(false);
  const [subjectMessage, setSubjectMessage] = useState("");
  const [activityTypes, setActivityTypes] = useState([]);
  const [typeTotal, setTypeTotal] = useState(0);
  const [typeLoading, setTypeLoading] = useState(false);
  const [typeMessage, setTypeMessage] = useState("");
  const presentStudents = appointment.participants.filter((participant) => participant.attendance === "present");

  function loadSubjects(offset) {
    const token = sessionStorage.getItem("access_token");
    setSubjectLoading(true);
    setSubjectMessage("");
    api.get("/subjects", {
      headers: { Authorization: `Bearer ${token}` },
      params: { state: "active", limit: 20, offset },
      timeout: 15000,
    })
      .then((response) => {
        setSubjects((currentData) => offset === 0 ? response.data.items : [...currentData, ...response.data.items]);
        setSubjectTotal(response.data.total);
      })
      .catch(() => setSubjectMessage("Impossibile caricare le materie."))
      .finally(() => setSubjectLoading(false));
  }

  function loadActivityTypes(offset) {
    const token = sessionStorage.getItem("access_token");
    setTypeLoading(true);
    setTypeMessage("");
    api.get("/activity-types", {
      headers: { Authorization: `Bearer ${token}` },
      params: { state: "active", limit: 20, offset },
      timeout: 15000,
    })
      .then((response) => {
        setActivityTypes((currentData) => offset === 0 ? response.data.items : [...currentData, ...response.data.items]);
        setTypeTotal(response.data.total);
      })
      .catch(() => setTypeMessage("Impossibile caricare le tipologie."))
      .finally(() => setTypeLoading(false));
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (saving || subjectLoading || typeLoading || !subjects.length || !activityTypes.length) return;
    if (appointment.status !== "completed" || !appointment.session_id) return;

    const form = event.currentTarget;
    const formData = new FormData(form);
    const description = formData.get("description").trim();
    const studentIds = formData.getAll("student_ids").map(Number);
    setSaveMessage("");

    if (!description || description.length > 5000) {
      setSaveMessage("Inserisci una descrizione da 1 a 5000 caratteri.");
      return;
    }
    if (studentIds.length < 1 || studentIds.length > 20) {
      setSaveMessage("Seleziona da 1 a 20 ragazzi tra i presenti.");
      return;
    }

    const token = sessionStorage.getItem("access_token");
    setSaving(true);
    api.post(`/sessions/${appointment.session_id}/activities`, {
      subject_id: Number(formData.get("subject_id")),
      activity_type_id: Number(formData.get("activity_type_id")),
      description,
      student_ids: studentIds,
    }, {
      headers: {
        Authorization: `Bearer ${token}`,
        "X-Expected-Appointment-Version": appointment.version,
      },
      timeout: 15000,
    })
      .then(() => {
        form.reset();
        setOpen(false);
        onCreated();
      })
      .catch((error) => {
        const detail = error.response?.data?.detail;
        setSaveMessage(typeof detail === "string"
          ? detail
          : "Salvataggio non confermato. Verifica le attività prima di riprovare.");
      })
      .finally(() => setSaving(false));
  }

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => {
      if (saving) return;
      setOpen(nextOpen);
      if (nextOpen) {
        setSaveMessage("");
        setSubjects([]);
        setSubjectTotal(0);
        setActivityTypes([]);
        setTypeTotal(0);
        loadSubjects(0);
        loadActivityTypes(0);
      }
    }}>
      <DialogTrigger render={<Button disabled={subjectLoading || typeLoading} />}>Aggiungi attività</DialogTrigger>
      <DialogContent showCloseButton={!saving} className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Aggiungi attività</DialogTitle>
          <DialogDescription>Descrivi l'attività svolta e seleziona i ragazzi tra i presenti all'incontro.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} aria-busy={saving}>
          <fieldset disabled={saving} className="space-y-5">
            <div className="space-y-2">
              <label htmlFor="activity-subject">Materia</label>
              <select id="activity-subject" name="subject_id" defaultValue="" required
                disabled={subjectLoading || subjects.length === 0}
                className="h-8 w-full rounded-lg border border-input bg-background px-2 text-sm disabled:opacity-50">
                <option value="">Seleziona una materia</option>
                {subjects.map((subject) => <option key={subject.id} value={subject.id}>{subject.name}</option>)}
              </select>
              {subjectLoading && <AppLoading label="Caricamento materie…" className="min-h-12" />}
              {subjectMessage && <p role="alert">{subjectMessage}</p>}
              {!subjectLoading && !subjectMessage && subjects.length === 0 && <p>Nessuna materia attiva disponibile.</p>}
              {(subjectMessage || subjects.length < subjectTotal) && (
                <Button type="button" variant="outline" disabled={subjectLoading} onClick={() => loadSubjects(subjects.length)}>
                  {subjectMessage ? "Riprova" : "Carica altre materie"}
                </Button>
              )}
            </div>
            <div className="space-y-2">
              <label htmlFor="activity-type">Tipologia</label>
              <select id="activity-type" name="activity_type_id" defaultValue="" required
                disabled={typeLoading || activityTypes.length === 0}
                className="h-8 w-full rounded-lg border border-input bg-background px-2 text-sm disabled:opacity-50">
                <option value="">Seleziona una tipologia</option>
                {activityTypes.map((type) => <option key={type.id} value={type.id}>{type.name}</option>)}
              </select>
              {typeLoading && <AppLoading label="Caricamento tipologie…" className="min-h-12" />}
              {typeMessage && <p role="alert">{typeMessage}</p>}
              {!typeLoading && !typeMessage && activityTypes.length === 0 && <p>Nessuna tipologia attiva disponibile.</p>}
              {(typeMessage || activityTypes.length < typeTotal) && (
                <Button type="button" variant="outline" disabled={typeLoading} onClick={() => loadActivityTypes(activityTypes.length)}>
                  {typeMessage ? "Riprova" : "Carica altre tipologie"}
                </Button>
              )}
            </div>
            <div className="space-y-2">
              <label htmlFor="activity-description">Descrizione</label>
              <textarea id="activity-description" name="description" rows={4} maxLength={5000} required
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-ring" />
            </div>
            <fieldset className="space-y-2">
              <legend>Ragazzi presenti (seleziona da 1 a 20)</legend>
              <div className="max-h-40 space-y-2 overflow-y-auto rounded-lg border p-3">
                {presentStudents.map((student) => (
                  <label key={student.student_id} className="flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-muted/50">
                    <input type="checkbox" name="student_ids" value={student.student_id} />
                    {student.first_name} {student.last_name}
                  </label>
                ))}
              </div>
              {presentStudents.length === 0 && <p>Nessun ragazzo presente.</p>}
            </fieldset>
            {saveMessage && <p role="alert">{saveMessage}</p>}
            <div className="flex justify-end gap-3 border-t pt-4">
              <DialogClose render={<Button type="button" variant="outline" />}>Annulla</DialogClose>
              <Button type="submit" disabled={saving || subjectLoading || typeLoading || !subjects.length || !activityTypes.length || !presentStudents.length}>
                {saving ? <AppLoading label="Salvataggio…" className="min-h-0 text-current [&_svg]:size-4" /> : "Salva"}
              </Button>
            </div>
          </fieldset>
        </form>
      </DialogContent>
    </Dialog>
  );
}
