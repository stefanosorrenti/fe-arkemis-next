"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { api } from "@/app/lib/api";
import AppCancelAppointmentModal from "@/app/components/app-cancel-appointment-modal";
import AppNewActivityModal from "@/app/components/app-new-activity-modal";
import { Button } from "@/components/ui/button";
import {
  Table, TableHeader, TableBody, TableRow, TableHead, TableCell,
} from "@/components/ui/table";

const appointmentStatuses = {
  scheduled: "Programmato",
  completed: "Completato",
  cancelled: "Annullato",
  no_show: "Tutti assenti",
};

export default function AppointmentDetailPage() {
  const { id } = useParams();
  const [appointment, setAppointment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [role, setRole] = useState(null);
  const [roleMessage, setRoleMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [reload, setReload] = useState(0);

  const canRecordAttendance = role === "educator" &&
    appointment?.status === "scheduled" &&
    new Date(appointment.ends_at).getTime() <= Date.now();

  useEffect(() => {
    const token = sessionStorage.getItem("access_token");

    api.get("/auth/me", {
      headers: { Authorization: `Bearer ${token}` },
      timeout: 15000,
    })
      .then((response) => setRole(response.data.role))
      .catch(() => setRoleMessage("Impossibile verificare il ruolo. Ricarica la pagina per riprovare."));
  }, []);

  useEffect(() => {
    const token = sessionStorage.getItem("access_token");
    setLoading(true);
    setMessage("");

    api.get(`/appointments/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
      timeout: 15000,
    })
      .then((response) => setAppointment(response.data))
      .catch((error) => {
        const detail = error.response?.data?.detail;
        setMessage(typeof detail === "string" ? detail : "Impossibile caricare l'appuntamento.");
      })
      .finally(() => setLoading(false));
  }, [id, reload]);

  function handleSubmit(event) {
    event.preventDefault();
    if (saving || loading || !canRecordAttendance) return;

    const formData = new FormData(event.currentTarget);
    const attendances = appointment.participants.map((participant) => ({
      student_id: participant.student_id,
      status: formData.get(`attendance-${participant.student_id}`),
    }));

    if (attendances.some((attendance) => attendance.status !== "present" && attendance.status !== "absent")) {
      setSaveMessage("Seleziona presente o assente per tutti i partecipanti.");
      return;
    }

    const token = sessionStorage.getItem("access_token");
    setSaving(true);
    setSaveMessage("");

    api.put(`/appointments/${appointment.id}/outcome`, { attendances }, {
      headers: {
        Authorization: `Bearer ${token}`,
        "X-Expected-Version": appointment.version,
      },
      timeout: 15000,
    })
      .then(() => {
        setLoading(true);
        setReload((currentData) => currentData + 1);
      })
      .catch((error) => {
        const detail = error.response?.data?.detail;
        setSaveMessage(typeof detail === "string"
          ? detail
          : "Salvataggio non confermato. Ricarica il dettaglio prima di riprovare.");
      })
      .finally(() => setSaving(false));
  }

  return (
    <>
      <div className="flex items-center justify-between">
        <h1>DETTAGLIO APPUNTAMENTO</h1>
        <Button variant="outline" render={<Link href="/appointment" />}>Torna agli appuntamenti</Button>
      </div>
      {roleMessage && <p role="alert">{roleMessage}</p>}
      {loading ? (
        <p className="mt-4" role="status">Caricamento…</p>
      ) : message ? (
        <p className="mt-4" role="alert">{message}</p>
      ) : appointment && (
        <>
          <dl className="my-4 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
            <dt className="font-medium">Data e ora</dt>
            <dd>{new Date(appointment.starts_at).toLocaleString("it-IT", {
              timeZone: "Europe/Rome", dateStyle: "short", timeStyle: "short",
            })}</dd>
            <dt className="font-medium">Durata</dt>
            <dd>{appointment.duration_minutes} minuti</dd>
            <dt className="font-medium">Educatore</dt>
            <dd>{appointment.educator.first_name} {appointment.educator.last_name}</dd>
            <dt className="font-medium">Stato</dt>
            <dd>{appointmentStatuses[appointment.status]}</dd>
          </dl>
          {role === "educator" && appointment.status === "scheduled" && (
            <div className="mb-4">
              <AppCancelAppointmentModal
                key={appointment.id}
                appointment={appointment}
                disabled={saving}
                onUpdated={() => {
                  setLoading(true);
                  setReload((currentData) => currentData + 1);
                }}
              />
            </div>
          )}
          {role === "educator" && appointment.status === "completed" && appointment.session_id && (
            <div className="mb-4">
              <AppNewActivityModal
                key={appointment.id}
                appointment={appointment}
                onCreated={() => {
                  setLoading(true);
                  setReload((currentData) => currentData + 1);
                }}
              />
            </div>
          )}
          <h2 className="mb-2 font-medium">Partecipanti</h2>
          <form onSubmit={handleSubmit} aria-busy={saving}>
            <fieldset disabled={saving}>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nome e cognome</TableHead>
                    <TableHead>Presenza</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {appointment.participants.map((participant) => (
                    <TableRow key={participant.student_id}>
                      <TableCell>{participant.first_name} {participant.last_name}</TableCell>
                      <TableCell>
                        {canRecordAttendance ? (
                          <select
                            key={`${appointment.id}-${participant.student_id}`}
                            name={`attendance-${participant.student_id}`}
                            aria-label={`Presenza di ${participant.first_name} ${participant.last_name}`}
                            defaultValue=""
                            required
                            className="h-8 rounded-lg border border-input bg-background px-2 text-sm"
                          >
                            <option value="" disabled>Seleziona presenza</option>
                            <option value="present">Presente</option>
                            <option value="absent">Assente</option>
                          </select>
                        ) : (
                          participant.attendance === "present" ? "Presente" :
                            participant.attendance === "absent" ? "Assente" : "Non registrata"
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {canRecordAttendance && (
                <div className="mt-4 space-y-3">
                  <p>Le presenze si salvano una sola volta e non possono essere modificate. Seleziona presente o assente per tutti i partecipanti.</p>
                  {saveMessage && <p role="alert">{saveMessage}</p>}
                  <Button type="submit" disabled={saving}>
                    {saving ? "Salvataggio…" : "Salva presenze"}
                  </Button>
                </div>
              )}
            </fieldset>
          </form>
        </>
      )}
    </>
  );
}
