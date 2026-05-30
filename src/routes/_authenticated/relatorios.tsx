import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { PageSpinner } from "@/components/page-spinner";

export const Route = createFileRoute("/_authenticated/relatorios")({
  component: lazyRouteComponent(() =>
    import("@/views/relatorios-view").then((m) => ({ default: m.RelatoriosPage })),
  ),
  pendingComponent: PageSpinner,
  head: () => ({ meta: [{ title: "Relatórios — DriveOS" }] }),
});
