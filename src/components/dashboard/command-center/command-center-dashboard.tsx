import { DashboardTitleBar } from "./dashboard-title-bar";
import { CategoryFilterBar } from "./category-filter-bar";
import { AssistantGreetingPanel } from "./assistant-greeting-panel";
import { OperationsHubCard } from "./operations-hub-card";
import { IntegrationNavRow } from "./integration-nav-row";
import { WhiteAccentCards } from "./white-accent-cards";
import { SubscriptionToggleCards } from "./subscription-toggle-cards";
import { EvolutionChartWidget } from "./evolution-chart-widget";
import { LiveClassesHeroWidget } from "./widgets";
import { JourneyPipelineCard, SystemAlertsCard } from "./journey-alerts-cards";
import { ChunkySafetyPill } from "./chunky-widgets";
import "./command-center.css";

type CommandCenterDashboardProps = {
  userName?: string;
  companyName?: string;
};

export function CommandCenterDashboard({
  userName = "Administrador",
}: CommandCenterDashboardProps) {
  return (
    <div className="dashboard-command-center min-h-full">
      <div className="space-y-6 p-4 sm:p-6 lg:p-8">
        <DashboardTitleBar />
        <CategoryFilterBar />
        <ChunkySafetyPill className="max-w-lg" />

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="space-y-6 xl:col-span-8">
            <OperationsHubCard />
            <IntegrationNavRow />
            <EvolutionChartWidget />
            <div className="grid gap-6 lg:grid-cols-2">
              <JourneyPipelineCard />
              <SystemAlertsCard />
            </div>
            <LiveClassesHeroWidget />
          </div>

          <div className="ds-bottom-sheet space-y-4 xl:col-span-4">
            <AssistantGreetingPanel userName={userName} />
            <SubscriptionToggleCards />
            <WhiteAccentCards />
          </div>
        </div>
      </div>
    </div>
  );
}
