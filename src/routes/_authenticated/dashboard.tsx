import { createFileRoute } from "@tanstack/react-router";
import { CommandCenterDashboard } from "@/components/dashboard/command-center/command-center-dashboard";

export const Route = createFileRoute("/_authenticated/dashboard")({
  component: DashboardPage,
  head: () => ({ meta: [{ title: "Dashboard — DriveOS" }] }),
});

function DashboardPage() {
  const { companyCtx } = Route.useRouteContext();
  return (
    <CommandCenterDashboard
      userName={companyCtx.userName ?? "Administrador"}
      companyName={companyCtx.companyName}
    />
  );
}
