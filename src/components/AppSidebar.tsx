import { NavLink, useLocation } from "react-router-dom";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { appRoutes } from "@/config/routes";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types";

interface AppSidebarProps {
  userRole?: UserRole | null;
}

export function AppSidebar({ userRole }: AppSidebarProps) {
  const location = useLocation();
  const currentPath = location.pathname;
  const navigationItems = appRoutes.filter(
    (route) => route.sidebar && userRole && route.roles.includes(userRole),
  );

  const isActive = (path: string) => {
    if (path === "/") {
      return currentPath === "/";
    }
    return currentPath.startsWith(path);
  };

  const getNavClassName = (path: string) => {
    const active = isActive(path);
    const base =
      "w-full justify-start transition-colors duration-200 group relative rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-outline)] focus-visible:ring-offset-2 focus-visible:ring-offset-[color:hsl(var(--bg-card))] text-[hsl(var(--text))] min-h-[3.25rem]";

    if (active) {
      return `${base} bg-sidebar-accent text-sidebar-accent-foreground shadow-sm`;
    }

    return `${base} hover:bg-[color:var(--hover)] hover:text-foreground`;
  };

  if (!userRole) {
    return null;
  }

  return (
    <Sidebar className="w-64 border-r border-border bg-card shadow-sm transition-all duration-300">
      <SidebarContent className="bg-card">
        {/* Brand Header */}
        <div className="px-4 py-6 border-b border-border/80">
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-foreground">
              TEJ EXPERIENCE
            </h2>
            <p className="text-xs text-muted-foreground">Inventory System</p>
          </div>
        </div>

        <SidebarGroup className="px-3 py-4">
          <SidebarGroupLabel className="px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Main Navigation
          </SidebarGroupLabel>

          <SidebarGroupContent className="mt-2">
            <SidebarMenu className="space-y-1">
              {navigationItems.map((item) => {
                const Icon = item.icon;
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton asChild className="p-0">
                      <NavLink
                        to={item.href}
                        className={getNavClassName(item.href)}
                      >
                        <div className="flex w-full items-center gap-3 px-4 py-3.5">
                          <Icon
                            className={cn(
                              "h-5 w-5 flex-shrink-0 transition-colors",
                              isActive(item.href)
                                ? "text-sidebar-primary"
                                : "text-[hsl(var(--text))] group-hover:text-foreground",
                            )}
                          />
                          <div className="flex-1 min-w-0">
                            <div className="truncate text-sm font-medium transition-colors text-foreground group-hover:text-foreground">
                              {item.label}
                            </div>
                            <div className="truncate text-xs text-muted-foreground transition-colors group-hover:text-muted-foreground">
                              {item.description}
                            </div>
                          </div>
                        </div>
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
