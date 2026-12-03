"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import AppStudenteModal from "@/app/components/app-studente-modal";
import AppEditStudentModal from "@/app/components/app-edit-student-modal";
import AppArchiveStudentModal from "@/app/components/app-archive-student-modal";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";

export default function AppTable({ students, role, onUpdated }) {
  const [selectedStudent, setSelectedStudent] = useState(null);

  return (
    <>
      <div className="overflow-hidden rounded-xl border bg-card shadow-sm"><Table className="text-[15px] [&_th]:h-12 [&_th]:px-4 [&_td]:px-4 [&_td]:py-4">
        <TableHeader className="bg-muted/50">
          <TableRow>
            <TableHead>Nome e cognome</TableHead>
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
              <TableCell>
                {student.educator.first_name} {student.educator.last_name}
              </TableCell>
              <TableCell>{student.is_archived ? "Archiviato" : "Attivo"}</TableCell>
              <TableCell>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setSelectedStudent(student)}>
                    Dettaglio
                  </Button>
                  {role === "educator" && <AppEditStudentModal student={student} onUpdated={onUpdated} />}
                  {role === "educator" && (
                    <AppArchiveStudentModal student={student} onUpdated={onUpdated} />
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table></div>
      <AppStudenteModal
        student={selectedStudent}
        onClose={() => setSelectedStudent(null)}
      />
    </>
  );
}
