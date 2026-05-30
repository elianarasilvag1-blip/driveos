import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTheme } from "./theme-provider";

/** Toggle minimalista sol/lua — uso na sidebar ou menus compactos */
export function ThemeToggleInline({ className }: { className?: string }) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Ativar modo claro" : "Ativar modo escuro"}
      className={cn(
        "relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
        "text-sidebar-foreground/50 transition-all duration-500 ease-out",
        "hover:bg-sidebar-accent/70 hover:text-sidebar-foreground",
        className,
      )}
    >
      <Sun
        className={cn(
          "absolute h-3.5 w-3.5 transition-all duration-500",
          isDark ? "rotate-0 scale-100 opacity-100" : "rotate-90 scale-0 opacity-0",
        )}
      />
      <Moon
        className={cn(
          "absolute h-3.5 w-3.5 transition-all duration-500",
          isDark ? "-rotate-90 scale-0 opacity-0" : "rotate-0 scale-100 opacity-100",
        )}
      />
    </button>
  );
}
