"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import AppStudenteModal from "@/app/components/app-studente-modal";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";

export default function AppTable({ students }) {
  const [selectedStudent, setSelectedStudent] = useState(null);

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nome e cognome</TableHead>
            <TableHead>Indirizzo di studi</TableHead>
            <TableHead>Classe</TableHead>
            <TableHead>Educatore</TableHead>
            <TableHead>Stato</TableHead>
            <TableHead>Azioni</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {students.map((student) => (
            <TableRow key={student.id}>
              <TableCell>
                {student.first_name} {student.last_name}
              </TableCell>
              <TableCell>{student.study_track}</TableCell>
              <TableCell>{student.school_class}</TableCell>
              <TableCell>
                {student.educator.first_name} {student.educator.last_name}
              </TableCell>
              <TableCell>{student.is_archived ? "Archiviato" : "Attivo"}</TableCell>
              <TableCell>
                <Button variant="outline" onClick={() => setSelectedStudent(student)}>
                  Dettaglio
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <AppStudenteModal
        student={selectedStudent}
        onClose={() => setSelectedStudent(null)}
      />
    </>
  );
}
