import { createFileRoute, Outlet, redirect, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { SidebarProvider, useSidebar } from "@/components/ui/sidebar";
import { Zap } from "lucide-react";
import { AppSidebar } from "@/components/app-sidebar";
import { TrialBadge } from "@/components/trial-badge";
import { cn } from "@/lib/utils";
import { PageSpinner } from "@/components/page-spinner";
import { loadCompanyContext, type CompanyContext } from "@/lib/company-context";
import { queryKeys } from "@/lib/query-client";

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: async ({ context }) => {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) throw redirect({ to: "/" });

    const companyCtx = await context.queryClient.ensureQueryData({
      queryKey: queryKeys.company,
      queryFn: loadCompanyContext,
      staleTime: 5 * 60_000,
    });

    return { companyCtx };
  },
  component: AuthedLayout,
  pendingComponent: PageSpinner,
});

function AuthedLayout() {
  const { companyCtx } = Route.useRouteContext();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isConnectAi = pathname.startsWith("/connectai");
  const isDashboard = pathname === "/dashboard";
  const isAgenda = pathname === "/agenda";
  const isAulasAoVivo = pathname.startsWith("/aulas-ao-vivo");
  const hideAuthedHeader = isConnectAi || isAulasAoVivo || isDashboard || isAgenda;

  useEffect(() => {
    setSidebarOpen(!isConnectAi);
  }, [isConnectAi]);

  return (
    <SidebarProvider open={sidebarOpen} onOpenChange={setSidebarOpen}>
      <div className="flex min-h-screen w-full bg-background">
        <AppSidebar
          companyName={companyCtx.companyName}
          userName={companyCtx.userName}
          userRole={companyCtx.role}
        />
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          {!hideAuthedHeader && (
            <AuthedHeader
              companyName={companyCtx.companyName}
              plan={companyCtx.plan}
              trialEndsAt={companyCtx.trialEndsAt}
            />
          )}
          <main
            className={cn(
              "flex-1",
              isDashboard && "bg-[#0A0A0A]",
              isAgenda && "flex min-h-0 flex-col bg-background",
              (isConnectAi || isAulasAoVivo) && "flex min-h-0 flex-col overflow-hidden",
              isConnectAi && "bg-[#050505]",
            )}
          >
            <Outlet />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function AuthedHeader({
  companyName,
  plan,
  trialEndsAt,
}: {
  companyName: string;
  plan: string;
  trialEndsAt: string;
}) {
  const { setOpenMobile } = useSidebar();

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-4 border-b border-border bg-background/70 px-4 backdrop-blur-xl">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setOpenMobile(true)}
          className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-primary md:hidden"
          aria-label="Abrir menu"
        >
          <Zap className="h-4 w-4 text-primary-foreground" strokeWidth={2.5} />
        </button>
        <span className="text-[12px] text-muted-foreground hidden sm:inline">{companyName}</span>
      </div>
      <div className="flex items-center gap-2">
        <TrialBadge plan={plan} trialEndsAt={trialEndsAt} />
      </div>
    </header>
  );
}

export type { CompanyContext };
