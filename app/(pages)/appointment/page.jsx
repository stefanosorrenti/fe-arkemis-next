"use client";

import { useEffect, useState } from "react";
import { api } from "@/app/lib/api";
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
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const token = sessionStorage.getItem("access_token");

    api.get("/appointments", {
      headers: { Authorization: `Bearer ${token}` },
      params: { limit: 20, offset: 0 },
      timeout: 15000,
    })
      .then((response) => {
        setAppointments(response.data.items);
        setTotal(response.data.total);
      })
      .catch(() => setMessage("Impossibile caricare gli appuntamenti."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <h1>APPUNTAMENTI</h1>

      <div className="mt-4">
        {loading ? (
          <p role="status">Caricamento…</p>
        ) : message ? (
          <p role="alert">{message}</p>
        ) : appointments.length === 0 ? (
          <p>Nessun appuntamento trovato.</p>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Data e ora</TableHead>
                  <TableHead>Educatore</TableHead>
                  <TableHead>Partecipanti</TableHead>
                  <TableHead>Stato</TableHead>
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
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <p className="mt-4">Mostrati {appointments.length} di {total} appuntamenti.</p>
          </>
        )}
      </div>
    </>
  );
}
