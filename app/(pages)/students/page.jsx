"use client";

import { useEffect, useState } from "react";
import { api } from "@/app/lib/api";
import AppTable from "@/app/components/app-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [offset, setOffset] = useState(0);
  const [total, setTotal] = useState(0);
  const [query, setQuery] = useState("");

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
      },
      timeout: 15000,
    })
      .then((response) => {
        setStudents(response.data.items);
        setTotal(response.data.total);
      })
      .catch(() => setMessage("Impossibile caricare i ragazzi."))
      .finally(() => setLoading(false));
  }, [offset, query]);

  return (
    <>
      <h1>STUDENTI</h1>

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
      </form>

      {loading ? (
        <p role="status">Caricamento…</p>
      ) : message ? (
        <p role="alert">{message}</p>
      ) : students.length === 0 ? (
        <p>Nessun ragazzo attivo trovato con questi criteri.</p>
      ) : (
        <AppTable students={students} />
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
