"use client";

import AppLoading from "@/app/components/app-loading";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/app/lib/api";
import AppNewAppointmentModal from "@/app/components/app-new-appointment-modal";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";

const appointmentStatuses = {
  scheduled: "Programmato",
  completed: "Completato",
  cancelled: "Annullato",
  no_show: "Tutti assenti",
};

export default function AppointmentPage() {
  const [appointments, setAppointments] = useState([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [role, setRole] = useState(null);
  const [roleMessage, setRoleMessage] = useState("");
  const [reload, setReload] = useState(0);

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

    api.get("/appointments", {
      headers: { Authorization: `Bearer ${token}` },
      params: { limit: 20, offset },
      timeout: 15000,
    })
      .then((response) => {
        setAppointments(response.data.items);
        setTotal(response.data.total);
      })
      .catch(() => setMessage("Impossibile caricare gli appuntamenti."))
      .finally(() => setLoading(false));
  }, [offset, reload]);

  return (
    <>
      <div className="mb-6 flex items-center justify-between gap-6 border-b pb-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight">Appuntamenti</h1>
          <p className="text-sm text-muted-foreground">Incontri, partecipanti e stato degli appuntamenti.</p>
        </div>
        {role === "educator" && (
          <AppNewAppointmentModal onCreated={() => setReload((currentData) => currentData + 1)} />
        )}
      </div>
      {roleMessage && <p role="alert">{roleMessage}</p>}

      <div className="mt-4">
        {loading ? (
          <AppLoading label="Caricamento…" />
        ) : message ? (
          <p role="alert">{message}</p>
        ) : appointments.length === 0 ? (
          <p>Nessun appuntamento trovato.</p>
        ) : (
          <>
            <div className="overflow-hidden rounded-xl border bg-card shadow-sm"><Table className="text-[15px] [&_th]:h-12 [&_th]:px-4 [&_td]:px-4 [&_td]:py-4">
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead>Data e ora</TableHead>
                  <TableHead>Educatore</TableHead>
                  <TableHead>Partecipanti</TableHead>
                  <TableHead>Stato</TableHead>
                  <TableHead>Azioni</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {appointments.map((appointment) => (
                  <TableRow key={appointment.id}>
                    <TableCell>
                      {new Date(appointment.starts_at).toLocaleString("it-IT", {
                        timeZone: "Europe/Rome",
                        dateStyle: "short",
                        timeStyle: "short",
                      })}
                    </TableCell>
                    <TableCell>
                      {appointment.educator.first_name} {appointment.educator.last_name}
                    </TableCell>
                    <TableCell className="whitespace-normal">
                      {appointment.participants
                        .map((participant) => `${participant.first_name} ${participant.last_name}`)
                        .join(", ")}
                    </TableCell>
                    <TableCell>{appointmentStatuses[appointment.status]}</TableCell>
                    <TableCell>
                      <Button variant="outline" render={<Link href={`/appointment/${appointment.id}`} />}>
                        Dettaglio
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table></div>
          </>
        )}
      </div>

      <div className="mt-6 flex items-center justify-end gap-4 border-t pt-5 text-sm text-muted-foreground">
        <Button
          variant="outline"
          disabled={loading || offset === 0}
          onClick={() => setOffset((currentData) => currentData - 20)}
        >
          Precedente
        </Button>

        <span>Pagina {offset / 20 + 1} · Totale: {total}</span>

        <Button
          variant="outline"
          disabled={loading || Boolean(message) || offset + 20 >= total}
          onClick={() => setOffset((currentData) => currentData + 20)}
        >
          Successiva
        </Button>
      </div>
    </>
  );
}
