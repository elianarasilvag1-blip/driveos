import type { UIMessage } from "ai";
import { FileText, ImageIcon } from "lucide-react";
import { isImageAttachment } from "@/lib/connect-ai/attachments";
import { cn } from "@/lib/utils";

function textFromMessage(message: UIMessage) {
  return message.parts
    .filter((p): p is { type: "text"; text: string } => p.type === "text")
    .map((p) => p.text)
    .join("");
}

function filePartsFromMessage(message: UIMessage) {
  return message.parts.filter(
    (p): p is { type: "file"; mediaType: string; url: string; filename?: string } =>
      p.type === "file",
  );
}

export function ConnectAiMessage({
  message,
  isUser,
}: {
  message: UIMessage;
  isUser: boolean;
}) {
  const text = textFromMessage(message);
  const files = filePartsFromMessage(message);

  return (
    <div className="space-y-2">
      {files.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {files.map((file, index) => (
            <div
              key={`${file.filename ?? file.mediaType}-${index}`}
              className={cn(
                "overflow-hidden rounded-lg border",
                isUser
                  ? "border-black/15 bg-black/5"
                  : "border-[#dbe2ea] bg-white/50 dark:border-white/10 dark:bg-white/5",
              )}
            >
              {isImageAttachment(file) ? (
                <a href={file.url} target="_blank" rel="noreferrer" className="block">
                  <img
                    src={file.url}
                    alt={file.filename ?? "Imagem anexada"}
                    className="max-h-40 max-w-[200px] object-cover"
                  />
                </a>
              ) : (
                <div className="flex max-w-[220px] items-center gap-2 px-3 py-2 text-xs">
                  <FileText className="h-4 w-4 shrink-0 opacity-70" />
                  <span className="truncate">{file.filename ?? "Documento"}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {text ? (
        <p className="whitespace-pre-line">{text}</p>
      ) : files.length > 0 ? (
        <p className={cn("flex items-center gap-1.5 text-xs opacity-80", isUser && "text-black/70")}>
          <ImageIcon className="h-3.5 w-3.5" />
          {files.length === 1 ? "1 anexo" : `${files.length} anexos`}
        </p>
      ) : null}
    </div>
  );
}
