import { createLazyFileRoute } from "@tanstack/react-router";
import { AulasAoVivoPage } from "@/components/aulas-ao-vivo/aulas-ao-vivo-page";

export const Route = createLazyFileRoute("/_authenticated/aulas-ao-vivo")({
  component: AulasAoVivoPage,
});
