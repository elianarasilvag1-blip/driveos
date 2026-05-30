import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type FileUIPart, type UIMessage } from "ai";
import {
  ArrowUp,
  UserPlus,
  ClipboardCheck,
  Calendar,
  Car,
  GraduationCap,
  Users,
  History,
  Mic,
  Plus,
  Paperclip,
  PenSquare,
  Loader2,
  ChevronDown,
  ImageIcon,
  X,
  FileText,
} from "lucide-react";
import { ConnectAiHistorySheet } from "@/components/connect-ai/connect-ai-history-sheet";
import { ConnectAiMessage } from "@/components/connect-ai/connect-ai-message";
import {
  CONNECT_AI_MAX_FILES,
  processFilesForConnectAi,
} from "@/lib/connect-ai/attachments";
import { CONNECT_AI_CHAT_ID } from "@/lib/connect-ai/chat-instance";
import {
  deleteConversation,
  loadConversations,
  saveConversation,
  type StoredConversation,
} from "@/lib/connect-ai/history-storage";
import { supabase } from "@/integrations/supabase/client";
import { useSpeechToText } from "@/hooks/use-speech-to-text";
import { useSidebar } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

const SUGGESTIONS = [
  { icon: UserPlus, label: "Cadastrar aluno" },
  { icon: ClipboardCheck, label: "Alunos para exame" },
  { icon: Calendar, label: "Agendar aulas" },
  { icon: Car, label: "Veículos disponíveis" },
  { icon: GraduationCap, label: "Aprovados recentes" },
  { icon: Users, label: "Lista de alunos" },
];

const shellBtn = cn(
  "flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium backdrop-blur-xl transition-all duration-300",
  "border-[#dbe2ea] bg-white/80 text-[#6b7280] shadow-sm",
  "hover:border-lime-500/40 hover:bg-white hover:text-[#111827] hover:shadow-[0_0_20px_rgba(132,204,22,0.18)]",
  "dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-white/70 dark:shadow-none",
  "dark:hover:border-lime-500/30 dark:hover:bg-white/[0.06] dark:hover:text-white",
);

export function ConnectAIShell() {
  const newConversationId = useCallback(() => {
    // crypto.randomUUID não existe em alguns browsers antigos
    return typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `conv_${Date.now()}_${Math.random().toString(16).slice(2)}`;
  }, []);

  const [userName, setUserName] = useState("");
  const [greeting, setGreeting] = useState("");
  const [displayedText, setDisplayedText] = useState("");
  const [isTyping, setIsTyping] = useState(true);
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [pendingFiles, setPendingFiles] = useState<FileUIPart[]>([]);
  const [attachNotice, setAttachNotice] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const imageInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [token, setToken] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [conversationId, setConversationId] = useState(() => newConversationId());
  const [historyOpen, setHistoryOpen] = useState(false);
  const [conversations, setConversations] = useState<StoredConversation[]>([]);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const conversationIdRef = useRef(conversationId);
  const isSendingRef = useRef(false);
  const { setOpenMobile, isMobile } = useSidebar();

  useEffect(() => {
    conversationIdRef.current = conversationId;
  }, [conversationId]);

  const resolveAuthHeaders = useCallback(async (): Promise<Record<string, string>> => {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    const accessToken = session?.access_token;
    if (!accessToken) {
      setToken(null);
      return {};
    }

    setToken(accessToken);
    return { Authorization: `Bearer ${accessToken}` };
  }, []);

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/connectai",
        headers: resolveAuthHeaders,
      }),
    [resolveAuthHeaders],
  );

  const refreshHistory = useCallback(() => {
    if (!userId) {
      setConversations([]);
      return;
    }
    setConversations(loadConversations(userId));
  }, [userId]);

  // ID estável: não usar conversationId aqui (evita recriar Chat e requests ao trocar histórico).
  const { messages, sendMessage, status, error, setMessages } = useChat({
    id: CONNECT_AI_CHAT_ID,
    transport,
    resume: false,
    experimental_throttle: 80,
    sendAutomaticallyWhen: () => false,
    onFinish: ({ messages: finalMessages, isError }) => {
      if (isError || !userId || finalMessages.length === 0) return;
      saveConversation(userId, conversationIdRef.current, finalMessages);
      refreshHistory();
    },
  });

  const persistCurrentConversation = useCallback(() => {
    if (!userId || messages.length === 0) return;
    saveConversation(userId, conversationIdRef.current, messages);
    refreshHistory();
  }, [userId, messages, refreshHistory]);

  const isLoading = status === "submitted" || status === "streaming";
  const hasMessages = messages.length > 0;

  const getInputText = useCallback(() => input, [input]);

  const {
    isListening,
    isSpeechSupported,
    error: speechError,
    toggleListening,
    stopListening,
    clearError: clearSpeechError,
  } = useSpeechToText({
    getBaseText: getInputText,
    onTextChange: setInput,
  });

  useEffect(() => {
    if (isLoading && isListening) {
      stopListening();
    }
  }, [isLoading, isListening, stopListening]);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (cancelled) return;

      setToken(session?.access_token ?? null);
      setUserId(session?.user?.id ?? null);
      setAuthReady(true);

      if (!session?.user) return;

      if (!cancelled) {
        setConversations(loadConversations(session.user.id));
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("id", session.user.id)
        .single();

      if (!cancelled) {
        setUserName(profile?.full_name?.split(" ")[0] ?? "usuário");
      }
    })();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setToken(session?.access_token ?? null);
      setUserId(session?.user?.id ?? null);
      if (session?.user?.id) {
        setConversations(loadConversations(session.user.id));
      } else {
        setConversations([]);
      }
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    const h = new Date().getHours();
    if (h < 12) setGreeting("Bom dia");
    else if (h < 18) setGreeting("Boa tarde");
    else setGreeting("Boa noite");
  }, []);

  useEffect(() => {
    if (!greeting || !userName) return;
    const fullText = `${greeting}, ${userName}`;
    let i = 0;
    setDisplayedText("");
    setIsTyping(true);
    const id = setInterval(() => {
      if (i < fullText.length) {
        setDisplayedText(fullText.slice(0, i + 1));
        i++;
      } else {
        setIsTyping(false);
        clearInterval(id);
      }
    }, 80);
    return () => clearInterval(id);
  }, [greeting, userName]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleFilePick = async (files: FileList | null) => {
    if (!files?.length) return;
    setShowAttachMenu(false);

    const { parts, errors } = await processFilesForConnectAi(files, pendingFiles.length);

    if (parts.length > 0) {
      setPendingFiles((prev) => [...prev, ...parts].slice(0, CONNECT_AI_MAX_FILES));
    }

    if (errors.length > 0) {
      setAttachNotice(errors.join(" "));
    } else {
      setAttachNotice(null);
    }

    if (imageInputRef.current) imageInputRef.current.value = "";
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removePendingFile = (index: number) => {
    setPendingFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const submitText = async (text: string) => {
    const trimmed = text.trim();
    if ((!trimmed && pendingFiles.length === 0) || isLoading || isSendingRef.current) {
      return;
    }

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.access_token) {
      setToken(null);
      return;
    }

    setToken(session.access_token);
    if (isListening) stopListening();
    setInput("");
    setAttachNotice(null);

    const filesToSend = [...pendingFiles];
    setPendingFiles([]);

    isSendingRef.current = true;
    try {
      await sendMessage({
        text:
          trimmed ||
          (filesToSend.length === 1
            ? "Analise o anexo e responda em português com base no conteúdo."
            : "Analise os anexos e responda em português com base no conteúdo."),
        files: filesToSend.length > 0 ? filesToSend : undefined,
      });
    } finally {
      isSendingRef.current = false;
    }
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void submitText(input);
  };

  const novaConversa = () => {
    persistCurrentConversation();
    setConversationId(newConversationId());
    setMessages([]);
    setInput("");
    setPendingFiles([]);
    setAttachNotice(null);
    setShowAttachMenu(false);
    if (isListening) stopListening();
  };

  const openHistory = () => {
    refreshHistory();
    setHistoryOpen(true);
  };

  const loadConversation = (conversation: StoredConversation) => {
    if (isLoading || isSendingRef.current) return;
    conversationIdRef.current = conversation.id;
    setConversationId(conversation.id);
    setMessages(conversation.messages);
    setInput("");
    setPendingFiles([]);
    setAttachNotice(null);
    setShowAttachMenu(false);
    setHistoryOpen(false);
    if (isListening) stopListening();
  };

  const handleDeleteConversation = (id: string) => {
    if (!userId) return;
    deleteConversation(userId, id);
    refreshHistory();
    if (id === conversationId) {
      novaConversa();
    }
  };

  const canSend = authReady && !!token && (!!input.trim() || pendingFiles.length > 0);

  const searchBar = (
    <form onSubmit={onSubmit} className="w-full max-w-2xl">
      <input
        ref={imageInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif,image/heic,image/heif"
        multiple
        className="hidden"
        onChange={(e) => void handleFilePick(e.target.files)}
      />
      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf,.pdf,text/plain,.txt,text/csv,.csv,text/markdown,.md"
        multiple
        className="hidden"
        onChange={(e) => void handleFilePick(e.target.files)}
      />

      {(attachNotice || speechError) && (
        <p className="mb-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-center text-xs text-amber-800 dark:text-amber-200">
          {speechError ?? attachNotice}
        </p>
      )}

      {isListening && (
        <p className="mb-2 flex items-center justify-center gap-2 text-center text-xs text-lime-600 dark:text-lime-400">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime-500 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-lime-500" />
          </span>
          Ouvindo… fale agora. Toque no microfone para parar e depois em Enviar.
        </p>
      )}

      {pendingFiles.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-2">
          {pendingFiles.map((file, index) => (
            <div
              key={`${file.filename}-${index}`}
              className="relative flex items-center gap-2 rounded-xl border border-[#dbe2ea] bg-white/90 px-2 py-1.5 text-xs dark:border-white/10 dark:bg-white/5"
            >
              {file.mediaType.startsWith("image/") ? (
                <img
                  src={file.url}
                  alt=""
                  className="h-10 w-10 rounded-lg object-cover"
                />
              ) : (
                <FileText className="h-4 w-4 text-[#6b7280] dark:text-white/50" />
              )}
              <span className="max-w-[120px] truncate text-[#111827] dark:text-white/80">
                {file.filename ?? "Arquivo"}
              </span>
              <button
                type="button"
                onClick={() => removePendingFile(index)}
                className="rounded-lg p-0.5 text-[#6b7280] hover:bg-[#f0f3f7] dark:hover:bg-white/10"
                aria-label="Remover anexo"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="relative group">
        <div className="absolute -inset-0.5 rounded-2xl bg-gradient-to-r from-lime-500/20 via-lime-500/20 to-lime-500/20 opacity-0 blur transition-all duration-500 group-hover:opacity-100 group-focus-within:opacity-100" />

        <div className="relative overflow-visible rounded-2xl border border-[#dbe2ea] bg-white/85 shadow-[0_4px_28px_oklch(0.2_0.02_250/0.07)] backdrop-blur-xl transition-[border-color,box-shadow] duration-500 group-hover:border-lime-500/35 group-focus-within:border-lime-500/40 group-hover:shadow-[0_4px_28px_oklch(0.2_0.02_250/0.07),0_0_28px_rgba(132,204,22,0.2)] group-focus-within:shadow-[0_4px_28px_oklch(0.2_0.02_250/0.07),0_0_32px_rgba(132,204,22,0.24)] dark:border-white/[0.08] dark:bg-white/[0.03] dark:shadow-none dark:group-hover:border-lime-500/30 dark:group-focus-within:border-lime-500/35 dark:group-hover:shadow-[0_0_28px_rgba(132,204,22,0.15)] dark:group-focus-within:shadow-[0_0_32px_rgba(132,204,22,0.2)]">
          <div className="flex items-center">
            <div className="relative pl-3">
              <button
                type="button"
                onClick={() => setShowAttachMenu((v) => !v)}
                className="rounded-xl p-2.5 text-[#6b7280] transition-all duration-300 hover:bg-[#f0f3f7] hover:text-[#111827] dark:text-white/40 dark:hover:bg-white/[0.06] dark:hover:text-white"
                aria-label="Anexar"
              >
                <Plus className="h-5 w-5" />
              </button>

              {showAttachMenu && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setShowAttachMenu(false)}
                    aria-hidden
                  />
                  <div className="absolute bottom-full left-0 z-50 mb-2 w-52 rounded-xl border border-[#dbe2ea] bg-white p-1 shadow-xl dark:border-white/[0.08] dark:bg-[#1a1a1a]">
                    <button
                      type="button"
                      onClick={() => imageInputRef.current?.click()}
                      className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-[#6b7280] transition-colors hover:bg-[#f0f3f7] hover:text-[#111827] dark:text-white/70 dark:hover:bg-white/[0.06] dark:hover:text-white"
                    >
                      <ImageIcon className="h-4 w-4" />
                      Enviar foto
                    </button>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-[#6b7280] transition-colors hover:bg-[#f0f3f7] hover:text-[#111827] dark:text-white/70 dark:hover:bg-white/[0.06] dark:hover:text-white"
                    >
                      <Paperclip className="h-4 w-4" />
                      Enviar arquivo (PDF, TXT)
                    </button>
                  </div>
                </>
              )}
            </div>

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                isListening ? "Falando… o texto aparece aqui" : "Pergunte qualquer coisa..."
              }
              disabled={!authReady || !token}
              className="flex-1 bg-transparent px-4 py-5 text-lg text-[#111827] placeholder:text-[#9ca3af] focus:outline-none dark:text-white dark:placeholder:text-white/30"
            />

            <button
              type="button"
              onClick={() => {
                clearSpeechError();
                toggleListening();
              }}
              disabled={!authReady || !token || isLoading || !isSpeechSupported}
              title={
                !isSpeechSupported
                  ? "Voz não suportada neste navegador"
                  : isListening
                    ? "Parar gravação"
                    : "Falar (converter voz em texto)"
              }
              className={cn(
                "mr-2 rounded-xl p-2.5 transition-all duration-300",
                isListening
                  ? "bg-lime-500 text-black shadow-lg shadow-lime-500/30 hover:bg-lime-400"
                  : "text-[#6b7280] hover:bg-[#f0f3f7] hover:text-[#111827] dark:text-white/40 dark:hover:bg-white/[0.06] dark:hover:text-white",
                "disabled:cursor-not-allowed disabled:opacity-40",
              )}
              aria-label={isListening ? "Parar microfone" : "Ativar microfone"}
              aria-pressed={isListening}
            >
              <Mic className={cn("h-5 w-5", isListening && "animate-pulse")} />
            </button>

            <button
              type="submit"
              disabled={isLoading || !canSend}
              className="mr-3 flex items-center gap-2 rounded-xl bg-lime-500 px-5 py-2.5 font-medium text-black transition-all duration-300 hover:bg-lime-400 hover:shadow-lg hover:shadow-lime-500/25 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ArrowUp className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      </div>
    </form>
  );

  const suggestionPills = (
    <div className="flex max-w-3xl flex-wrap justify-center gap-2">
      {SUGGESTIONS.map(({ icon: Icon, label }) => (
        <button
          key={label}
          type="button"
          onClick={() => void submitText(label)}
          className={cn(
            "group flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-all duration-300",
            "border-[#dbe2ea] bg-white/75 text-[#6b7280] shadow-sm",
            "hover:border-lime-500/35 hover:bg-white hover:text-[#111827] hover:shadow-[0_0_16px_rgba(132,204,22,0.15)]",
            "dark:border-white/[0.06] dark:bg-white/[0.03] dark:text-white/60 dark:shadow-none",
            "dark:hover:border-lime-500/30 dark:hover:bg-white/[0.06] dark:hover:text-white",
          )}
        >
          <Icon className="h-4 w-4 text-lime-500/70 transition-colors group-hover:text-lime-400" />
          {label}
        </button>
      ))}
    </div>
  );

  return (
    <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden bg-[#f5f7fa] text-[#111827] dark:bg-[#0a0a0a] dark:text-white">
      {/* Aurora — modo claro (mesmo padrão, cores suaves) */}
      <div className="pointer-events-none absolute inset-0 dark:hidden" aria-hidden>
        <div
          className="aurora-blob absolute right-0 top-0 h-[800px] w-[800px] opacity-[0.22]"
          style={{
            background: "radial-gradient(circle at center, #84cc16 0%, transparent 70%)",
            filter: "blur(100px)",
          }}
        />
        <div
          className="aurora-blob-2 absolute bottom-0 left-0 h-[600px] w-[600px] opacity-[0.16]"
          style={{
            background: "radial-gradient(circle at center, #84cc16 0%, transparent 70%)",
            filter: "blur(80px)",
          }}
        />
        <div
          className="absolute left-1/2 top-[46%] h-[480px] w-[min(95vw,960px)] -translate-x-1/2 -translate-y-1/2 opacity-[0.28]"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(132, 204, 22, 0.35) 0%, transparent 68%)",
            filter: "blur(56px)",
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.45]"
          style={{
            backgroundImage: `linear-gradient(oklch(0.2 0.02 250 / 0.05) 1px, transparent 1px),
                              linear-gradient(90deg, oklch(0.2 0.02 250 / 0.05) 1px, transparent 1px)`,
            backgroundSize: "64px 64px",
          }}
        />
      </div>

      {/* Aurora — modo escuro (referência DriveOS) */}
      <div className="pointer-events-none absolute inset-0 hidden dark:block" aria-hidden>
        <div
          className="aurora-blob absolute right-0 top-0 h-[800px] w-[800px] opacity-20"
          style={{
            background: "radial-gradient(circle at center, #84cc16 0%, transparent 70%)",
            filter: "blur(100px)",
          }}
        />
        <div
          className="aurora-blob-2 absolute bottom-0 left-0 h-[600px] w-[600px] opacity-15"
          style={{
            background: "radial-gradient(circle at center, #84cc16 0%, transparent 70%)",
            filter: "blur(80px)",
          }}
        />
        <div
          className="absolute left-1/2 top-[46%] h-[480px] w-[min(95vw,960px)] -translate-x-1/2 -translate-y-1/2 opacity-30"
          style={{
            background:
              "radial-gradient(ellipse at center, oklch(0.82 0.18 132 / 0.35) 0%, transparent 68%)",
            filter: "blur(56px)",
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.02]"
          style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
                              linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
            backgroundSize: "64px 64px",
          }}
        />
      </div>

      <header className="sticky top-0 z-50 shrink-0 w-full border-b border-[#dbe2ea]/80 bg-[#f5f7fa]/85 px-4 py-4 backdrop-blur-xl sm:px-6 dark:border-transparent dark:bg-transparent">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => {
                if (isMobile) setOpenMobile(true);
              }}
              className="flex min-w-0 items-center gap-1.5 text-[#111827]/90 transition-colors hover:text-[#111827] dark:text-white/90 dark:hover:text-white"
            >
              <span className="text-lg font-semibold tracking-tight">DriveOS</span>
              <span className="text-lg font-semibold text-lime-500 dark:text-lime-400">IA</span>
              <ChevronDown className="ml-0.5 h-4 w-4 shrink-0 text-[#9ca3af] dark:text-white/50" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button type="button" onClick={novaConversa} className={shellBtn}>
              <PenSquare className="h-4 w-4" />
              <span>Nova conversa</span>
            </button>
            <button type="button" onClick={openHistory} className={shellBtn}>
              <History className="h-4 w-4" />
              <span>Histórico</span>
            </button>
          </div>
        </div>
      </header>

      {!hasMessages ? (
        <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 py-12">
          <div className="mb-12 max-w-2xl text-center">
            <h1 className="mb-4 text-4xl font-semibold tracking-tight text-[#111827] md:text-5xl lg:text-6xl dark:text-white">
              {displayedText}
              {isTyping && (
                <span className="ml-1 inline-block h-[1em] w-[3px] animate-pulse bg-lime-500 align-middle dark:bg-lime-400" />
              )}
            </h1>
            <p className="text-lg font-light text-[#6b7280] md:text-xl dark:text-white/40">
              Como posso ajudar você hoje? Use o microfone para falar ou + para anexos.
            </p>
          </div>

          {authReady && !token && (
            <p className="mb-4 max-w-2xl rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-center text-sm text-amber-800 dark:text-amber-200">
              Faça login para usar a DriveOS IA.
            </p>
          )}

          {error && (
            <p className="mb-4 max-w-2xl rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-center text-sm text-destructive">
              {error.message.includes("GOOGLE_API_KEY")
                ? "A IA não está configurada no servidor. Adicione GOOGLE_API_KEY no arquivo .env e reinicie o projeto."
                : error.message === "Unauthorized" || error.message.includes("Sessão")
                  ? "Sessão expirada. Atualize a página (F5) ou faça login novamente."
                  : error.message}
            </p>
          )}

          <div className="mb-8 w-full max-w-2xl">{searchBar}</div>

          {suggestionPills}
        </div>
      ) : (
        <div className="relative z-10 flex min-h-0 flex-1 flex-col px-4 pb-8 pt-4">
          <div className="mx-auto mb-6 w-full max-w-2xl flex-1 space-y-4 overflow-y-auto">
            {messages.map((m) => (
              <div
                key={m.id}
                className={cn("flex w-full", m.role === "user" ? "justify-end" : "justify-start")}
              >
                <div
                  className={cn(
                    "max-w-[85%] rounded-2xl px-5 py-3 text-sm leading-relaxed",
                    m.role === "user"
                      ? "rounded-br-md bg-lime-500 font-medium text-black"
                      : "rounded-bl-md border border-[#dbe2ea] bg-white/90 text-[#111827] shadow-sm backdrop-blur-sm dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-white/90 dark:shadow-none",
                  )}
                >
                  <ConnectAiMessage message={m} isUser={m.role === "user"} />
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="flex items-center gap-2 rounded-2xl rounded-bl-md border border-[#dbe2ea] bg-white/90 px-4 py-3 text-[#6b7280] shadow-sm backdrop-blur-sm dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-white/60 dark:shadow-none">
                  <Loader2 className="h-4 w-4 animate-spin text-lime-500 dark:text-lime-400" />
                  <span className="text-sm">Pensando…</span>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {error && (
            <p className="mx-auto mb-3 max-w-2xl rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-center text-sm text-destructive">
              {error.message.includes("GOOGLE_API_KEY")
                ? "A IA não está configurada no servidor. Adicione GOOGLE_API_KEY no arquivo .env e reinicie o projeto."
                : error.message === "Unauthorized" || error.message.includes("Sessão")
                  ? "Sessão expirada. Atualize a página (F5) ou faça login novamente."
                  : error.message}
            </p>
          )}

          <div className="mx-auto w-full max-w-2xl">{searchBar}</div>
        </div>
      )}

      <ConnectAiHistorySheet
        open={historyOpen}
        onOpenChange={setHistoryOpen}
        conversations={conversations}
        activeConversationId={conversationId}
        onSelect={loadConversation}
        onDelete={handleDeleteConversation}
      />
    </div>
  );
}
