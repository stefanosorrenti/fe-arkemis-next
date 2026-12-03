"use client";

import { useEffect, useState } from "react";
import { api } from "@/app/lib/api";
import AppActivityModal from "@/app/components/app-activity-modal";
import AppDeleteActivityModal from "@/app/components/app-delete-activity-modal";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";

export default function ActivityPage() {
  const [activities, setActivities] = useState([]);
  const [selectedActivity, setSelectedActivity] = useState(null);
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

    api.get("/activities", {
      headers: { Authorization: `Bearer ${token}` },
      params: { limit: 20, offset },
      timeout: 15000,
    })
      .then((response) => {
        setActivities(response.data.items);
        setTotal(response.data.total);
      })
      .catch(() => setMessage("Impossibile caricare le attività."))
      .finally(() => setLoading(false));
  }, [offset, reload]);

  function handleDeleted() {
    setSelectedActivity(null);
    setLoading(true);
    if (activities.length === 1 && offset > 0) {
      setOffset((currentData) => currentData - 20);
    } else {
      setReload((currentData) => currentData + 1);
    }
  }

  return (
    <>
      <div className="mb-6 space-y-2 border-b pb-6">
        <h1 className="text-3xl font-semibold tracking-tight">Attività</h1>
        <p className="text-sm text-muted-foreground">Le attività svolte durante gli incontri.</p>
      </div>
      {roleMessage && <p role="alert">{roleMessage}</p>}

      <div className="mt-4">
        {loading ? (
          <p role="status">Caricamento…</p>
        ) : message ? (
          <p role="alert">{message}</p>
        ) : activities.length === 0 ? (
          <p>Nessuna attività trovata.</p>
        ) : (
          <div className="overflow-hidden rounded-xl border bg-card shadow-sm"><Table className="text-[15px] [&_th]:h-12 [&_th]:px-4 [&_td]:px-4 [&_td]:py-4">
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead>Data incontro</TableHead>
                <TableHead>Educatore</TableHead>
                <TableHead>Materia</TableHead>
                <TableHead>Tipologia</TableHead>
                <TableHead>Ragazzi</TableHead>
                <TableHead>Descrizione</TableHead>
                <TableHead>Azioni</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {activities.map((activity) => (
                <TableRow key={activity.id}>
                  <TableCell>
                    {new Date(activity.appointment_starts_at).toLocaleString("it-IT", {
                      timeZone: "Europe/Rome",
                      dateStyle: "short",
                      timeStyle: "short",
                    })}
                  </TableCell>
                  <TableCell>
                    {activity.educator.first_name} {activity.educator.last_name}
                  </TableCell>
                  <TableCell>{activity.subject.name}</TableCell>
                  <TableCell>{activity.activity_type.name}</TableCell>
                  <TableCell className="whitespace-normal">
                    {activity.students
                      .map((student) => `${student.first_name} ${student.last_name}`)
                      .join(", ")}
                  </TableCell>
                  <TableCell className="max-w-xs whitespace-normal break-words">
                    {activity.description.length > 120
                      ? `${activity.description.slice(0, 120)}…`
                      : activity.description}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button variant="outline" onClick={() => setSelectedActivity(activity)}>
                        Dettaglio
                      </Button>
                      {role === "educator" && (
                        <AppDeleteActivityModal activity={activity} onDeleted={handleDeleted} />
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table></div>
        )}
      </div>

      <AppActivityModal activity={selectedActivity} onClose={() => setSelectedActivity(null)} />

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
