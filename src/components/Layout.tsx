import { useState, useEffect, useRef } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { Button } from "@/components/ui/button";
import { LogOut, User } from "lucide-react";
import { dataAdapter } from "@/lib/storage";
import type { User as UserType } from "@/types";
import { findRouteByPath, getDefaultRouteForRole } from "@/config/routes";
import { toast } from "@/hooks/use-toast";

export const Layout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState<UserType | null>(null);
  const [checking, setChecking] = useState<boolean>(true);
  const lastDeniedPathRef = useRef<string | null>(null);

  useEffect(() => {
    const checkAuth = async () => {
      const currentUser = await dataAdapter.getCurrentUser();
      if (!currentUser && location.pathname !== "/login") {
        navigate("/login");
        setChecking(false);
      } else {
        setUser(currentUser);
        setChecking(false);
      }
    };

    checkAuth();
  }, [navigate, location.pathname]);

  useEffect(() => {
    if (checking || !user) {
      return;
    }

    const route = findRouteByPath(location.pathname);
    if (!route) {
      return;
    }

    if (!route.roles.includes(user.role)) {
      const fallback = getDefaultRouteForRole(user.role);
      if (location.pathname !== fallback) {
        if (lastDeniedPathRef.current !== location.pathname) {
          toast({
            title: "Access restricted",
            description: "You do not have permission to view that area.",
            variant: "destructive",
          });
        }
        lastDeniedPathRef.current = location.pathname;
        navigate(fallback, { replace: true });
      }
    } else {
      lastDeniedPathRef.current = null;
    }
  }, [checking, user, location.pathname, navigate]);

  const handleLogout = async () => {
    await dataAdapter.logout();
    navigate("/login");
  };

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
        <div className="text-center">
          <div className="h-12 w-12 rounded-full bg-primary/10 mx-auto mb-4 flex items-center justify-center shadow-glow">
            <svg
              className="animate-spin h-6 w-6 text-primary"
              viewBox="0 0 24 24"
              fill="none"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              ></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
              ></path>
            </svg>
          </div>
          <div className="text-sm text-muted-foreground">
            Checking authentication…
          </div>
        </div>
      </div>
    );
  }

  if (location.pathname === "/login") {
    return <Outlet />;
  }

  return (
    <SidebarProvider>
      <div className="flex w-full min-h-screen bg-background">
        <AppSidebar userRole={user?.role} />

        <div className="flex-1 flex flex-col">
          {/* Header (Top NAV) */}
          <header className="flex h-16 items-center justify-between border-b border-border bg-card px-4 shadow-sm sm:px-6">
            <div className="flex items-center gap-3 sm:gap-4">
              <SidebarTrigger className="lg:hidden" />
              <div className="hidden lg:block">
                <h1 className="text-xl font-semibold text-foreground">
                  THE TEJ EXPERIENCE
                </h1>
                <p className="text-sm text-muted-foreground">
                  Luxury Salon Inventory System
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm text-foreground">
                <User className="h-4 w-4 text-info" />
                <span className="font-medium">{user?.name}</span>
                <span className="text-muted-foreground">({user?.role})</span>
              </div>

              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                className="text-muted-foreground hover:bg-[color:var(--hover)] hover:text-danger"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </header>

          {/* Main Content */}
          <main className="flex-1 bg-background p-4 sm:p-6">
            <Outlet context={{ user }} />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};
