import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { PageSpinner } from "@/components/page-spinner";

export const Route = createFileRoute("/_authenticated/indicadores")({
  component: lazyRouteComponent(() =>
    import("@/views/indicadores-view").then((m) => ({ default: m.IndicadoresPage })),
  ),
  pendingComponent: PageSpinner,
  head: () => ({ meta: [{ title: "Indicadores — DriveOS" }] }),
});
