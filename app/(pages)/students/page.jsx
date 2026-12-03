"use client";

import { useEffect, useState } from "react";
import { api } from "@/app/lib/api";
import AppTable from "@/app/components/app-table";
import AppNuovoStudenteModal from "@/app/components/app-new-student-modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [offset, setOffset] = useState(0);
  const [total, setTotal] = useState(0);
  const [query, setQuery] = useState("");
  const [state, setState] = useState("active");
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

  function handleSearch(event) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    setQuery(formData.get("search").trim());
    setOffset(0);
  }

  useEffect(() => {
    const token = sessionStorage.getItem("access_token");

    setLoading(true);
    setMessage("");

    api.get("/students", {
      headers: { Authorization: `Bearer ${token}` },
      params: {
        limit: 20,
        offset,
        q: query || undefined,
        state,
      },
      timeout: 15000,
    })
      .then((response) => {
        setStudents(response.data.items);
        setTotal(response.data.total);
      })
      .catch(() => setMessage("Impossibile caricare i ragazzi."))
      .finally(() => setLoading(false));
  }, [offset, query, state, reload]);

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-semibold tracking-tight">Studenti</h1>
        {role === "educator" && (
          <AppNuovoStudenteModal onCreated={() => setReload((currentData) => currentData + 1)} />
        )}
      </div>

      {roleMessage && <p role="alert">{roleMessage}</p>}

      <form onSubmit={handleSearch} className="my-4 flex items-center gap-2">
        <label htmlFor="search">Cerca ragazzo</label>

        <Input
          id="search"
          name="search"
          type="search"
          placeholder="Nome o cognome"
          maxLength={100}
          className="max-w-sm"
        />

        <Button type="submit" disabled={loading}>
          Cerca
        </Button>

        <label htmlFor="student-state">Stato</label>
        <select
          id="student-state"
          value={state}
          disabled={loading}
          onChange={(event) => {
            setState(event.target.value);
            setOffset(0);
          }}
          className="h-8 rounded-lg border border-input bg-background px-2 text-sm focus-visible:outline-2 focus-visible:outline-ring"
        >
          <option value="active">Attivi</option>
          <option value="archived">Archiviati</option>
          <option value="all">Tutti</option>
        </select>
      </form>

      {loading ? (
        <p role="status">Caricamento…</p>
      ) : message ? (
        <p role="alert">{message}</p>
      ) : students.length === 0 ? (
        <p>Nessun ragazzo trovato con questi criteri.</p>
      ) : (
        <AppTable
          students={students}
          role={role}
          onUpdated={() => setReload((currentData) => currentData + 1)}
        />
      )}

      <div className="mt-4 flex items-center gap-4">
        <Button
          variant="outline"
          disabled={loading || offset === 0}
          onClick={() => setOffset(offset - 20)}
        >
          Precedente
        </Button>

        <span>Pagina {offset / 20 + 1} · Totale: {total}</span>

        <Button
          variant="outline"
          disabled={loading || Boolean(message) || offset + 20 >= total}
          onClick={() => setOffset(offset + 20)}
        >
          Successiva
        </Button>
      </div>
    </>
  );
}
