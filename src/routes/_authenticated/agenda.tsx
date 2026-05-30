import { createFileRoute } from "@tanstack/react-router";
import { AgendaPage } from "@/components/agenda/agenda-page";

export const Route = createFileRoute("/_authenticated/agenda")({
  component: AgendaPage,
  head: () => ({ meta: [{ title: "Agenda — DriveOS" }] }),
});
