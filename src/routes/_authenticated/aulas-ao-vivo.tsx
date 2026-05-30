import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/aulas-ao-vivo")({
  head: () => ({ meta: [{ title: "Aulas Ao Vivo — DriveOS" }] }),
});
