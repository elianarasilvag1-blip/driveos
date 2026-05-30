import { createLazyFileRoute } from "@tanstack/react-router";
import { ConnectAIShell } from "@/components/connect-ai/connect-ai-shell";

export const Route = createLazyFileRoute("/_authenticated/connectai")({
  component: ConnectAIPage,
});

function ConnectAIPage() {
  return <ConnectAIShell />;
}
