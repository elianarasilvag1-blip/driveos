import { Link } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import { SidebarProfileMenu } from "@/components/sidebar-profile-menu";
import { Input } from "@/components/ui/input";
import { useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  CalendarClock,
  CalendarDays,
  CheckSquare,
  Users,
  Route as RouteIcon,
  UserCog,
  Car,
  ClipboardCheck,
  Brain,
  FileUp,
  Wallet,
  TrendingUp,
  Receipt,
  HandCoins,
  FileBarChart,
  FileSignature,
  Activity,
  Radio,
  Megaphone,
  ShieldCheck,
  Settings,
  LifeBuoy,
  Search,
  Zap,
  ChevronRight,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

type NavItem = {
  title: string;
  url?: string;
  icon: LucideIcon;
  featured?: boolean;
  children?: { title: string; url: string }[];
};

const groups: { label: string; items: NavItem[] }[] = [
  {
    label: "Principal",
    items: [
      { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
      { title: "Hoje", url: "/hoje", icon: CalendarClock },
      { title: "Agenda", url: "/agenda", icon: CalendarDays },
      { title: "Tarefas", url: "/tarefas", icon: CheckSquare },
    ],
  },
  {
    label: "Alunos",
    items: [
      { title: "Alunos", url: "/alunos", icon: Users },
      { title: "Jornada", url: "/jornada", icon: RouteIcon },
    ],
  },
  {
    label: "Operação",
    items: [
      { title: "Aulas Ao Vivo", url: "/aulas-ao-vivo", icon: Radio },
      { title: "Instrutores", url: "/instrutores", icon: UserCog },
      { title: "Frota", url: "/frota", icon: Car },
      {
        title: "Exames",
        icon: ClipboardCheck,
        children: [
          { title: "Médico / Psicotécnico", url: "/exames/medico" },
          { title: "Prova Teórica", url: "/exames/teorica" },
          { title: "Prova Prática", url: "/exames/pratica" },
        ],
      },
    ],
  },
  {
    label: "IA & Automação",
    items: [
      { title: "DriveOS IA", url: "/connectai", icon: Brain, featured: true },
      { title: "Importação IA", url: "/importacao", icon: FileUp },
    ],
  },
  {
    label: "Documentos",
    items: [
      { title: "Contratos", url: "/contratos", icon: FileSignature },
    ],
  },
  {
    label: "Financeiro",
    items: [
      { title: "Visão Financeira", url: "/financeiro", icon: Wallet },
      { title: "Fluxo de Caixa", url: "/fluxo", icon: TrendingUp },
      { title: "Recebimentos", url: "/recebimentos", icon: HandCoins },
      { title: "Despesas", url: "/despesas", icon: Receipt },
      { title: "Relatórios", url: "/relatorios", icon: FileBarChart },
      { title: "Indicadores", url: "/indicadores", icon: Activity },
    ],
  },
  {
    label: "Comunicação",
    items: [{ title: "Avisos", url: "/avisos", icon: Megaphone }],
  },
  {
    label: "Sistema",
    items: [
      { title: "Usuários", url: "/usuarios", icon: ShieldCheck },
      { title: "Configurações", url: "/configuracoes", icon: Settings },
      { title: "Suporte", url: "/suporte", icon: LifeBuoy },
    ],
  },
];

const RELAXED_GROUPS = new Set(["IA & Automação", "Documentos", "Financeiro", "Comunicação", "Sistema"]);

function groupClassName(label: string) {
  if (label === "Financeiro" || label === "Sistema") return "mt-3 pt-0.5";
  if (RELAXED_GROUPS.has(label)) return "mt-2";
  return "";
}

const navItemClass = cn(
  "h-10 gap-3 rounded-xl px-3 text-[13px] font-medium text-sidebar-foreground",
  "[&>span]:transition-[opacity,transform] [&>span]:duration-500 [&>span]:ease-out",
  "transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
  "hover:bg-sidebar-accent hover:text-sidebar-foreground hover:backdrop-blur-md",
  "hover:shadow-[0_0_12px_oklch(0.76_0.14_130/0.08)]",
  "data-[active=true]:bg-sidebar-primary/12 data-[active=true]:text-sidebar-primary",
  "data-[active=true]:shadow-[0_0_14px_oklch(0.76_0.14_130/0.1)]",
  "group-data-[collapsible=icon]:!size-10 group-data-[collapsible=icon]:!p-0 group-data-[collapsible=icon]:justify-center",
  "group-data-[collapsible=icon]:[&>span]:!hidden group-data-[collapsible=icon]:gap-0",
);

const featuredAiNavClass = cn(
  navItemClass,
  "border border-sidebar-primary/30 bg-sidebar-primary/20 text-sidebar-primary",
  "shadow-[0_0_18px_oklch(0.76_0.14_130/0.14)]",
  "hover:border-sidebar-primary/40 hover:bg-sidebar-primary/28 hover:text-sidebar-primary",
  "data-[active=true]:border-sidebar-primary/45 data-[active=true]:bg-sidebar-primary/30 data-[active=true]:text-sidebar-primary",
);

function navClassForItem(item: NavItem) {
  return item.featured ? featuredAiNavClass : navItemClass;
}

export function AppSidebar({
  companyName,
  userName,
  userRole,
}: {
  companyName: string;
  userName: string;
  userRole: string;
}) {
  const { state, setOpen, setOpenMobile, isMobile } = useSidebar();
  const collapsed = state === "collapsed";
  const collapseTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const sidebarZoneRef = useRef<HTMLDivElement>(null);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const cancelScheduledCollapse = useCallback(() => {
    if (collapseTimer.current) {
      clearTimeout(collapseTimer.current);
      collapseTimer.current = undefined;
    }
  }, []);

  const expandSidebar = useCallback(() => {
    cancelScheduledCollapse();
    if (isMobile) setOpenMobile(true);
    else setOpen(true);
  }, [isMobile, setOpen, setOpenMobile, cancelScheduledCollapse]);

  const scheduleCollapse = useCallback(() => {
    if (isMobile) return;
    cancelScheduledCollapse();
    collapseTimer.current = setTimeout(() => {
      const zone = sidebarZoneRef.current;
      if (zone?.matches(":hover")) return;
      setOpen(false);
    }, 1400);
  }, [isMobile, setOpen, cancelScheduledCollapse]);

  const handleSidebarPointerLeave = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const next = e.relatedTarget;
      const zone = sidebarZoneRef.current;
      if (zone && next instanceof Node && zone.contains(next)) return;
      scheduleCollapse();
    },
    [scheduleCollapse],
  );

  useEffect(() => {
    return () => cancelScheduledCollapse();
  }, [cancelScheduledCollapse]);

  const isActive = (url?: string) => !!url && pathname.startsWith(url);

  return (
    <Sidebar
      collapsible="icon"
      className="border-r border-sidebar-border"
      onPointerEnter={expandSidebar}
      onPointerLeave={handleSidebarPointerLeave}
    >
      <div
        ref={sidebarZoneRef}
        className="flex h-full min-h-0 w-full flex-col"
        onPointerEnter={expandSidebar}
        onPointerLeave={handleSidebarPointerLeave}
      >
      <SidebarHeader className="border-b border-sidebar-border">
        <div
          className={cn(
            "flex items-center px-2 py-3",
            collapsed ? "justify-center" : "gap-3",
          )}
        >
          <button
            type="button"
            onClick={expandSidebar}
            className="sidebar-logo-glow relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-primary transition-transform duration-500 ease-out hover:scale-[1.02]"
            aria-label="Abrir menu"
          >
            <Zap className="h-5 w-5 text-primary-foreground" strokeWidth={2.5} />
          </button>
          <button
            type="button"
            onClick={expandSidebar}
            className={cn(
              "flex min-w-0 flex-col overflow-hidden text-left transition-[opacity,width] duration-500 ease-out",
              collapsed ? "pointer-events-none w-0 opacity-0" : "flex-1 opacity-100",
            )}
          >
            <span className="whitespace-nowrap text-sm font-semibold tracking-tight">DriveOS</span>
            <span className="truncate whitespace-nowrap text-[11px] text-sidebar-foreground/55">
              {companyName}
            </span>
          </button>
        </div>
        <div className={cn("px-2 pb-3", collapsed && "flex justify-center pb-2")}>
          {collapsed ? (
            <button
              type="button"
              onClick={expandSidebar}
              className="flex h-10 w-10 items-center justify-center rounded-xl text-sidebar-foreground/55 transition-all duration-500 ease-out hover:bg-sidebar-accent hover:text-sidebar-primary hover:shadow-[0_0_12px_oklch(0.76_0.14_130/0.1)]"
              aria-label="Pesquisar"
            >
              <Search className="h-[18px] w-[18px]" strokeWidth={1.75} />
            </button>
          ) : (
            <div className="group/search relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-sidebar-primary/80"
                strokeWidth={1.75}
                aria-hidden
              />
              <Input
                placeholder="Pesquisar…"
                className={cn(
                  "h-9 rounded-full border border-sidebar-border bg-sidebar-accent/50 pl-10 pr-4 text-[13px]",
                  "text-sidebar-foreground placeholder:text-sidebar-foreground/40 shadow-none",
                  "transition-[border-color,box-shadow] duration-500 ease-out",
                  "hover:border-sidebar-primary/30 hover:shadow-[0_0_12px_oklch(0.76_0.14_130/0.12)]",
                  "focus-visible:border-sidebar-primary/40 focus-visible:ring-1 focus-visible:ring-sidebar-ring",
                )}
              />
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent className="scrollbar-none px-1 py-2">
        {groups.map((group) => (
          <SidebarGroup key={group.label} className={groupClassName(group.label)}>
            {!collapsed && (
              <SidebarGroupLabel className="px-3 text-[10px] font-medium uppercase tracking-[0.12em] text-sidebar-foreground/40 group-data-[collapsible=icon]:hidden">
                {group.label}
              </SidebarGroupLabel>
            )}
            <SidebarGroupContent>
              <SidebarMenu className={RELAXED_GROUPS.has(group.label) ? "gap-1.5" : "gap-1"}>
                {group.items.map((item) =>
                  item.children ? (
                    <CollapsibleItem
                      key={item.title}
                      item={item}
                      pathname={pathname}
                      collapsed={collapsed}
                    />
                  ) : (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton
                        asChild
                        isActive={isActive(item.url)}
                        tooltip={undefined}
                        className={navClassForItem(item)}
                      >
                        <Link to={item.url!}>
                          <item.icon
                            className={cn(
                              "h-[18px] w-[18px] shrink-0",
                              item.featured && "text-sidebar-primary",
                            )}
                            strokeWidth={1.75}
                          />
                          <span className={cn(item.featured && "font-medium text-sidebar-primary")}>
                            {item.title}
                          </span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ),
                )}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-2">
        <SidebarProfileMenu userName={userName} userRole={userRole} collapsed={collapsed} />
      </SidebarFooter>
      </div>
    </Sidebar>
  );
}

function CollapsibleItem({
  item,
  pathname,
  collapsed,
}: {
  item: NavItem;
  pathname: string;
  collapsed: boolean;
}) {
  const childActive = item.children?.some((c) => pathname.startsWith(c.url));
  const [open, setOpen] = useState(!!childActive);

  if (collapsed) {
    return (
      <SidebarMenuItem>
        <SidebarMenuButton
          className={navItemClass}
        >
          <item.icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
        </SidebarMenuButton>
      </SidebarMenuItem>
    );
  }

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        onClick={() => setOpen((o) => !o)}
        isActive={childActive}
        className={navItemClass}
      >
        <item.icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
        <span className="flex-1 text-left">{item.title}</span>
        <ChevronRight
          className={cn(
            "h-3.5 w-3.5 text-sidebar-foreground/40 transition-transform",
            open && "rotate-90",
          )}
        />
      </SidebarMenuButton>
      {open && item.children && (
        <SidebarMenuSub className="border-sidebar-border/60">
          {item.children.map((c) => (
            <SidebarMenuSubItem key={c.url}>
              <SidebarMenuSubButton
                asChild
                isActive={pathname.startsWith(c.url)}
                className="h-8 rounded-md text-[12.5px] text-sidebar-foreground/70 data-[active=true]:bg-primary/10 data-[active=true]:text-primary"
              >
                <Link to={c.url}>{c.title}</Link>
              </SidebarMenuSubButton>
            </SidebarMenuSubItem>
          ))}
        </SidebarMenuSub>
      )}
    </SidebarMenuItem>
  );
}
