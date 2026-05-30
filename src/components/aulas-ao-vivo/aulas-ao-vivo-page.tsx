import { lazy, Suspense, useMemo, useState } from "react";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { getRouteApi } from "@tanstack/react-router";
import { TopHeader } from "./top-header";
import { VehicleSidebar } from "./vehicle-sidebar";
import { LessonDetailPanel } from "./lesson-detail-panel";
import { StatusFilterBar } from "./status-filter-bar";
import { MOCK_LESSON_DETAILS, MOCK_VEHICLES } from "./mock-data";
import type { FilterStatus } from "./types";
import "./aulas-tracking.css";

const authedRoute = getRouteApi("/_authenticated");

const MapView = lazy(() => import("./map-view").then((m) => ({ default: m.MapView })));

function userInitials(name: string | undefined): string {
  if (!name?.trim()) return "EL";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
}

export function AulasAoVivoPage() {
  const { companyCtx } = authedRoute.useRouteContext();
  const [selectedVehicle, setSelectedVehicle] = useState<string | null>("1");
  const [statusFilter, setStatusFilter] = useState<FilterStatus>("all");
  const [showSidebar, setShowSidebar] = useState(true);
  const [showDetailPanel, setShowDetailPanel] = useState(true);

  const filteredVehicles = useMemo(() => {
    if (statusFilter === "all") return MOCK_VEHICLES;
    return MOCK_VEHICLES.filter((v) => v.status === statusFilter);
  }, [statusFilter]);

  const statusCounts = useMemo(
    () => ({
      all: MOCK_VEHICLES.length,
      active: MOCK_VEHICLES.filter((v) => v.status === "active").length,
      paused: MOCK_VEHICLES.filter((v) => v.status === "paused").length,
      emergency: MOCK_VEHICLES.filter((v) => v.status === "emergency").length,
    }),
    [],
  );

  const selectedLessonDetails = selectedVehicle ? MOCK_LESSON_DETAILS : null;

  return (
    <div className="aulas-tracking flex min-h-0 flex-1 flex-col overflow-hidden">
      <TopHeader
        onMenuClick={() => setShowSidebar((v) => !v)}
        companyName={companyCtx.companyName || "AutoEscola Pro"}
        userName={companyCtx.userName || "Elianara"}
        userInitials={userInitials(companyCtx.userName)}
      />

      <div className="h-14 bg-card border-b border-border flex items-center justify-between px-4 shrink-0">
        <StatusFilterBar
          selected={statusFilter}
          onChange={setStatusFilter}
          counts={statusCounts}
        />

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowSidebar((v) => !v)}
            className="hidden lg:flex items-center gap-2 px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            {showSidebar ? (
              <>
                <PanelLeftClose className="w-4 h-4" />
                <span>Ocultar lista</span>
              </>
            ) : (
              <>
                <PanelLeftOpen className="w-4 h-4" />
                <span>Mostrar lista</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 overflow-hidden">
        {showSidebar && (
          <div className="hidden lg:block w-80 shrink-0 border-r border-border overflow-hidden">
            <VehicleSidebar
              vehicles={filteredVehicles}
              selectedVehicle={selectedVehicle}
              onSelectVehicle={setSelectedVehicle}
            />
          </div>
        )}

        <div className="flex-1 relative min-h-0 min-w-0">
          <Suspense
            fallback={
              <div className="w-full h-full bg-background flex items-center justify-center">
                <div className="flex flex-col items-center gap-3">
                  <div className="w-10 h-10 border-2 border-foreground border-t-transparent rounded-full animate-spin" />
                  <span className="text-sm text-muted-foreground">Carregando mapa...</span>
                </div>
              </div>
            }
          >
            <MapView
              vehicles={filteredVehicles}
              selectedVehicle={selectedVehicle}
              onSelectVehicle={setSelectedVehicle}
            />
          </Suspense>
        </div>

        {showDetailPanel && selectedVehicle && (
          <div className="w-96 shrink-0 border-l border-border overflow-hidden hidden xl:block">
            <LessonDetailPanel
              lesson={selectedLessonDetails}
              onClose={() => setShowDetailPanel(false)}
            />
          </div>
        )}
      </div>

      {selectedVehicle && (
        <div className="xl:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border rounded-t-2xl shadow-lg dark:shadow-none max-h-[60vh] overflow-y-auto z-50">
          <div className="sticky top-0 bg-card pt-3 pb-2">
            <div className="w-12 h-1 bg-border rounded-full mx-auto" />
          </div>
          <div className="px-4 pb-4">
            <LessonDetailPanel
              lesson={selectedLessonDetails}
              onClose={() => setSelectedVehicle(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
