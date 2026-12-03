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
      <Table>
        <TableHeader>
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
                  {role === "educator" && !student.is_archived && (
                    <AppArchiveStudentModal student={student} onUpdated={onUpdated} />
                  )}
                </div>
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
