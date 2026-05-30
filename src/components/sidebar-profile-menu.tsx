import { useRouter } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ThemeToggleInline } from "@/components/theme/theme-toggle-inline";
import { cn } from "@/lib/utils";

type SidebarProfileMenuProps = {
  userName: string;
  userRole: string;
  collapsed: boolean;
};

export function SidebarProfileMenu({ userName, userRole, collapsed }: SidebarProfileMenuProps) {
  const router = useRouter();
  const initials = userName
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.navigate({ to: "/" });
  };

  if (collapsed) {
    return (
      <div className="flex flex-col items-center gap-1.5 p-1">
        <div className="relative shrink-0">
          <Avatar className="h-9 w-9 border border-sidebar-border">
            <AvatarFallback className="bg-gradient-primary text-[12px] font-semibold text-primary-foreground">
              {initials}
            </AvatarFallback>
          </Avatar>
          <span
            className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-sidebar bg-[#4ade80]"
            aria-hidden
          />
        </div>
        <ThemeToggleInline className="h-8 w-8" />
        <button
          type="button"
          onClick={() => void handleLogout()}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-sidebar-foreground/50 transition-all duration-500 ease-out hover:bg-sidebar-accent/70 hover:text-destructive"
          aria-label="Sair"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex w-full items-center gap-3 rounded-xl p-2",
        "bg-sidebar-accent/30 backdrop-blur-md transition-colors duration-500",
        "hover:bg-sidebar-accent/50",
      )}
    >
      <div className="relative shrink-0">
        <Avatar className="h-9 w-9 border border-sidebar-border">
          <AvatarFallback className="bg-gradient-primary text-[12px] font-semibold text-primary-foreground">
            {initials}
          </AvatarFallback>
        </Avatar>
        <span
          className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-sidebar bg-[#4ade80] shadow-[0_0_6px_rgba(74,222,128,0.4)]"
          aria-hidden
        />
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-medium text-sidebar-foreground">{userName}</p>
        <p className="truncate text-[11px] capitalize text-sidebar-foreground/50">{userRole}</p>
      </div>

      <div className="flex shrink-0 items-center gap-0.5">
        <ThemeToggleInline />
        <button
          type="button"
          onClick={() => void handleLogout()}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-sidebar-foreground/50 transition-all duration-500 ease-out hover:bg-sidebar-accent/70 hover:text-destructive"
          aria-label="Sair"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
