"use client";

import AppLoading from "@/app/components/app-loading";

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
      <div className="mb-8 flex items-center justify-between gap-6 border-b pb-6">
        <h1 className="text-3xl font-semibold tracking-tight">Dettaglio appuntamento</h1>
        <Button variant="outline" render={<Link href="/appointment" />}>Torna agli appuntamenti</Button>
      </div>
      {roleMessage && <p role="alert">{roleMessage}</p>}
      {loading ? (
        <AppLoading label="Caricamento…" />
      ) : message ? (
        <p className="mt-4" role="alert">{message}</p>
      ) : appointment && (
        <>
          <dl className="mb-6 grid grid-cols-2 gap-6 rounded-xl border bg-card p-6 shadow-sm xl:grid-cols-4">
            <div className="space-y-2">
            <dt className="text-sm font-medium text-muted-foreground">Data e ora</dt>
            <dd className="text-lg font-semibold">{new Date(appointment.starts_at).toLocaleString("it-IT", {
              timeZone: "Europe/Rome", dateStyle: "short", timeStyle: "short",
            })}</dd>
            </div>
            <div className="space-y-2">
            <dt className="text-sm font-medium text-muted-foreground">Durata</dt>
            <dd className="text-lg font-semibold">{appointment.duration_minutes} minuti</dd>
            </div>
            <div className="space-y-2">
            <dt className="text-sm font-medium text-muted-foreground">Educatore</dt>
            <dd className="text-lg font-semibold">{appointment.educator.first_name} {appointment.educator.last_name}</dd>
            </div>
            <div className="space-y-2">
            <dt className="text-sm font-medium text-muted-foreground">Stato</dt>
            <dd className="inline-flex rounded-full border bg-muted px-3 py-1 text-sm font-medium">{appointmentStatuses[appointment.status]}</dd>
            </div>
          </dl>
          {role === "educator" && appointment.status === "scheduled" && (
            <div className="mb-8 flex justify-end">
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
            <div className="mb-8 flex justify-end">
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
          <section className="overflow-hidden rounded-xl border bg-card shadow-sm" aria-labelledby="participants-title">
          <div className="flex items-center gap-3 border-b px-6 py-5">
            <h2 id="participants-title" className="text-xl font-semibold tracking-tight">Partecipanti</h2>
            <span className="rounded-full bg-muted px-2.5 py-0.5 text-sm font-medium">{appointment.participants.length}</span>
          </div>
          <form onSubmit={handleSubmit} aria-busy={saving}>
            <fieldset disabled={saving}>
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    <TableHead className="px-6 py-3">Nome e cognome</TableHead>
                    <TableHead className="px-6 py-3">Presenza</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {appointment.participants.map((participant) => (
                    <TableRow key={participant.student_id}>
                      <TableCell className="px-6 py-4 font-medium">{participant.first_name} {participant.last_name}</TableCell>
                      <TableCell className="px-6 py-4">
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
                <div className="space-y-4 border-t bg-muted/30 p-6">
                  <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">Le presenze si salvano una sola volta e non possono essere modificate. Seleziona presente o assente per tutti i partecipanti.</p>
                  {saveMessage && <p role="alert">{saveMessage}</p>}
                  <Button type="submit" disabled={saving}>
                    {saving ? <AppLoading label="Salvataggio…" className="min-h-0 text-current [&_svg]:size-4" /> : "Salva presenze"}
                  </Button>
                </div>
              )}
            </fieldset>
          </form>
          </section>
        </>
      )}
    </>
  );
}
