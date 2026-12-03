"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

export default function AppActivityModal({ activity, onClose }) {
  return (
    <Dialog
      open={Boolean(activity)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Dettaglio attività</DialogTitle>
          <DialogDescription>Dati dell'attività selezionata.</DialogDescription>
        </DialogHeader>

        {activity && (
          <>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-4 rounded-lg border bg-muted/20 p-4 text-sm leading-relaxed [&>dt]:text-muted-foreground [&>dd]:min-w-0 [&>dd]:wrap-break-word [&>dd]:font-medium">
              <dt>Data incontro</dt>
              <dd>{new Date(activity.appointment_starts_at).toLocaleString("it-IT", {
                timeZone: "Europe/Rome", dateStyle: "short", timeStyle: "short",
              })}</dd>

              <dt>Educatore</dt>
              <dd className="min-w-0 wrap-break-word">{activity.educator.first_name} {activity.educator.last_name}</dd>

              <dt>Materia</dt>
              <dd className="min-w-0 wrap-break-word">{activity.subject.name}</dd>

              <dt>Tipologia</dt>
              <dd className="min-w-0 wrap-break-word">{activity.activity_type.name}</dd>

              <dt>Ragazzi</dt>
              <dd className="min-w-0 wrap-break-word">
                {activity.students.map((student) => `${student.first_name} ${student.last_name}`).join(", ")}
              </dd>

              <dt className="col-span-2">Descrizione</dt>
              <dd className="col-span-2 min-w-0 whitespace-pre-wrap wrap-break-word">{activity.description}</dd>
            </dl>

            <Button variant="outline" render={<Link href={`/appointment/${activity.session_id}`} />}>
              Vai all'appuntamento
            </Button>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
