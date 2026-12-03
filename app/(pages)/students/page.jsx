"use client";

import { useEffect, useState } from "react";
import { api } from "@/app/lib/api";
import AppTable from "@/app/components/app-table";

export default function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const token = sessionStorage.getItem("access_token");

    api.get("/students", {
      headers: { Authorization: `Bearer ${token}` },
      timeout: 15000,
    })
      .then((response) => setStudents(response.data.items))
      .catch(() => setMessage("Impossibile caricare i ragazzi."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <h1>STUDENTI</h1>

      {loading ? (
        <p role="status">Caricamento…</p>
      ) : message ? (
        <p role="alert">{message}</p>
      ) : students.length === 0 ? (
        <p>Nessun ragazzo attivo trovato.</p>
      ) : (
        <AppTable students={students} />
      )}
    </>
  );
}
