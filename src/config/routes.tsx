import type { ComponentType } from "react";
import {
  LayoutDashboard,
  CalendarClock,
  Boxes,
  ShoppingCart,
  MessageCircle,
  MessageSquare,
  Building2,
  CreditCard,
  LineChart,
  ShieldCheck,
} from "lucide-react";

import Dashboard from "@/pages/Dashboard";
import Bookings from "@/pages/Bookings";
import Items from "@/pages/Items";
import ProductPurchases from "@/pages/ProductPurchases";
import ReviewsFeedback from "@/pages/ReviewsFeedback";
import DirectMessaging from "@/pages/DirectMessaging";
import FranchiseManagement from "@/pages/FranchiseManagement";
import PaymentProcessing from "@/pages/PaymentProcessing";
import ExpansionPlanning from "@/pages/ExpansionPlanning";
import Admin from "@/pages/Admin";
import type { UserRole } from "@/types";

export interface AppRoute {
  href: string;
  label: string;
  description: string;
  icon: ComponentType<{ className?: string }>;
  component: ComponentType;
  roles: UserRole[];
  sidebar: boolean;
}

export const appRoutes: AppRoute[] = [
  {
    href: "/",
    label: "Dashboard",
    description: "Overview & analytics",
    icon: LayoutDashboard,
    component: Dashboard,
    roles: ["Administrator", "OperationsManager", "StoreClerk"],
    sidebar: true,
  },
  {
    href: "/bookings",
    label: "Bookings",
    description: "Appointments & scheduling",
    icon: CalendarClock,
    component: Bookings,
    roles: ["Administrator", "OperationsManager", "StoreClerk"],
    sidebar: true,
  },
  {
    href: "/items",
    label: "Items",
    description: "Inventory catalogue",
    icon: Boxes,
    component: Items,
    roles: ["Administrator", "OperationsManager", "StoreClerk"],
    sidebar: true,
  },
  {
    href: "/product-purchases",
    label: "Product Purchases",
    description: "Procurement pipeline",
    icon: ShoppingCart,
    component: ProductPurchases,
    roles: ["Administrator", "OperationsManager"],
    sidebar: true,
  },
  {
    href: "/reviews-feedback",
    label: "Reviews & Feedback",
    description: "Customer sentiment",
    icon: MessageCircle,
    component: ReviewsFeedback,
    roles: ["Administrator", "OperationsManager"],
    sidebar: true,
  },
  {
    href: "/direct-messaging",
    label: "Direct Messaging",
    description: "Guest outreach",
    icon: MessageSquare,
    component: DirectMessaging,
    roles: ["Administrator", "OperationsManager"],
    sidebar: true,
  },
  {
    href: "/franchise-management",
    label: "Franchise Management",
    description: "Outlet performance",
    icon: Building2,
    component: FranchiseManagement,
    roles: ["Administrator"],
    sidebar: true,
  },
  {
    href: "/payment-processing",
    label: "Payment Processing",
    description: "Secure transactions",
    icon: CreditCard,
    component: PaymentProcessing,
    roles: ["Administrator", "OperationsManager"],
    sidebar: true,
  },
  {
    href: "/expansion-planning",
    label: "Expansion Planning",
    description: "Growth roadmap",
    icon: LineChart,
    component: ExpansionPlanning,
    roles: ["Administrator"],
    sidebar: true,
  },
  {
    href: "/admin-access",
    label: "Admin Access",
    description: "Finance & control",
    icon: ShieldCheck,
    component: Admin,
    roles: ["Administrator"],
    sidebar: true,
  },
];

export const findRouteByPath = (path: string) =>
  appRoutes.find((route) => route.href === path);

export const getDefaultRouteForRole = (role: UserRole): string => {
  const fallback = "/";
  const route = appRoutes.find(
    (entry) => entry.sidebar && entry.roles.includes(role),
  );
  return route?.href ?? fallback;
};
