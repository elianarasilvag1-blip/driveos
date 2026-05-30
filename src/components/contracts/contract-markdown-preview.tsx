import { cn } from "@/lib/utils";

function renderInline(text: string) {
  const parts = text.split(/(\*\*.+?\*\*)/g);
  return parts.map((p, i) => {
    if (p.startsWith("**") && p.endsWith("**")) {
      return <strong key={i}>{p.slice(2, -2)}</strong>;
    }
    return <span key={i}>{p}</span>;
  });
}

export function ContractMarkdownPreview({
  markdown,
  className,
}: {
  markdown: string;
  className?: string;
}) {
  const lines = markdown.split("\n");

  return (
    <div
      className={cn(
        "rounded-2xl border border-border bg-card/80 p-8 shadow-lg",
        "max-h-[70vh] overflow-y-auto text-[13px] leading-relaxed text-foreground",
        className,
      )}
    >
      {lines.map((line, idx) => {
        const t = line.trim();
        if (!t) return <div key={idx} className="h-3" />;
        if (t.startsWith("### "))
          return (
            <h3 key={idx} className="mt-4 mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {t.slice(4)}
            </h3>
          );
        if (t.startsWith("## "))
          return (
            <h2 key={idx} className="mt-5 mb-2 text-base font-semibold">
              {renderInline(t.slice(3))}
            </h2>
          );
        if (t.startsWith("# "))
          return (
            <h1 key={idx} className="mb-4 text-xl font-semibold">
              {renderInline(t.slice(2))}
            </h1>
          );
        if (t === "---")
          return <hr key={idx} className="my-4 border-border" />;
        if (/^\d+\.\s/.test(t))
          return (
            <p key={idx} className="mb-2 pl-4 text-foreground/90">
              {renderInline(t)}
            </p>
          );
        if (t.startsWith("- ") || t.startsWith("• "))
          return (
            <p key={idx} className="mb-1.5 pl-4 text-foreground/90">
              • {renderInline(t.replace(/^[-*]\s+/, ""))}
            </p>
          );
        return (
          <p key={idx} className="mb-2 text-foreground/90">
            {renderInline(t)}
          </p>
        );
      })}
    </div>
  );
}
