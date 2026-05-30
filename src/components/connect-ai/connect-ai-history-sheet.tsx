import { MessageSquare, Trash2 } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  formatConversationDate,
  type StoredConversation,
} from "@/lib/connect-ai/history-storage";
import { cn } from "@/lib/utils";

type ConnectAiHistorySheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  conversations: StoredConversation[];
  activeConversationId: string | null;
  onSelect: (conversation: StoredConversation) => void;
  onDelete: (conversationId: string) => void;
};

export function ConnectAiHistorySheet({
  open,
  onOpenChange,
  conversations,
  activeConversationId,
  onSelect,
  onDelete,
}: ConnectAiHistorySheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="flex w-full flex-col border-[#dbe2ea] bg-[#f5f7fa] p-0 sm:max-w-md dark:border-white/10 dark:bg-[#0f1115]"
      >
        <SheetHeader className="border-b border-[#dbe2ea] px-5 py-4 text-left dark:border-white/10">
          <SheetTitle className="text-[#111827] dark:text-white">Histórico</SheetTitle>
          <SheetDescription className="text-[#6b7280] dark:text-white/50">
            Suas conversas anteriores com a DriveOS IA neste navegador.
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-3 py-3">
          {conversations.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 px-4 py-16 text-center">
              <MessageSquare className="h-10 w-10 text-lime-500/50" />
              <p className="text-sm text-[#6b7280] dark:text-white/50">
                Nenhuma conversa salva ainda. Envie uma mensagem para começar o histórico.
              </p>
            </div>
          ) : (
            <ul className="space-y-1.5">
              {conversations.map((conversation) => {
                const isActive = conversation.id === activeConversationId;

                return (
                  <li key={conversation.id}>
                    <div
                      className={cn(
                        "group flex items-start gap-2 rounded-xl border px-3 py-2.5 transition-colors",
                        isActive
                          ? "border-lime-500/40 bg-lime-500/10"
                          : "border-transparent bg-white/70 hover:border-[#dbe2ea] hover:bg-white dark:bg-white/[0.04] dark:hover:border-white/10 dark:hover:bg-white/[0.06]",
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => onSelect(conversation)}
                        className="min-w-0 flex-1 text-left"
                      >
                        <p className="truncate text-sm font-medium text-[#111827] dark:text-white">
                          {conversation.title}
                        </p>
                        <p className="mt-0.5 text-xs text-[#9ca3af] dark:text-white/40">
                          {formatConversationDate(conversation.updatedAt)} ·{" "}
                          {conversation.messages.length} mensagens
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDelete(conversation.id);
                        }}
                        className="shrink-0 rounded-lg p-2 text-[#9ca3af] opacity-0 transition-opacity hover:bg-red-500/10 hover:text-red-600 group-hover:opacity-100 dark:hover:text-red-400"
                        aria-label="Excluir conversa"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
