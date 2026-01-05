// src/pages/Dashboard.tsx
import React, { useEffect, useMemo, useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../components/ui/form";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { Checkbox } from "../components/ui/checkbox";

import { cn } from "@/lib/utils";
import {
  Package,
  Warehouse as WarehouseIcon,
  TrendingUp,
  AlertTriangle,
  DollarSign,
  ShoppingCart,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Loader2,
  Ban,
} from "lucide-react";

import { dataAdapter } from "../lib/storage";
import { toast } from "../hooks/use-toast";
import type { Item, Warehouse as WarehouseType, Booking } from "../types";
import { storefrontServices } from "@/data/services";

// -------------------- Schemas & Types --------------------

const addItemSchema = z.object({
  code: z.string().trim().min(1, "Item code is required"),
  name: z.string().trim().min(1, "Item name is required"),
  category: z.string().trim().min(1, "Category is required"),
  unit: z.string().trim().min(1, "Unit is required"),
  reorder_level: z.coerce.number().min(0, "Reorder level cannot be negative"),
  max_stock_level: z.coerce.number().min(0, "Max stock cannot be negative"),
  current_cost: z.coerce.number().min(0, "Current cost cannot be negative"),
  description: z.string().optional(),
  track_lot: z.boolean().default(false),
  active: z.boolean().default(true),
});
type AddItemFormValues = z.infer<typeof addItemSchema>;

const quickPurchaseOrderSchema = z.object({
  supplierName: z.string().trim().min(1, "Supplier name is required"),
  warehouseId: z.string().min(1, "Select a warehouse"),
  itemId: z.string().min(1, "Select an item"),
  quantity: z.coerce.number().min(1, "Quantity must be at least 1"),
  unitPrice: z.coerce.number().min(0, "Unit price cannot be negative"),
  expectedDate: z.string().optional(),
  notes: z.string().optional(),
});
type QuickPurchaseOrderFormValues = z.infer<typeof quickPurchaseOrderSchema>;

const quickSaleSchema = z.object({
  warehouseId: z.string().min(1, "Select a warehouse"),
  itemId: z.string().min(1, "Select an item"),
  quantity: z.coerce.number().min(1, "Quantity must be at least 1"),
  saleAmount: z.coerce.number().min(0, "Sale amount cannot be negative"),
  customerName: z.string().optional(),
  notes: z.string().optional(),
});
type QuickSaleFormValues = z.infer<typeof quickSaleSchema>;

const quickTransferSchema = z
  .object({
    fromWarehouseId: z.string().min(1, "Select a source warehouse"),
    toWarehouseId: z.string().min(1, "Select a destination warehouse"),
    itemId: z.string().min(1, "Select an item"),
    quantity: z.coerce.number().min(1, "Quantity must be at least 1"),
    notes: z.string().optional(),
  })
  .refine((data) => data.fromWarehouseId !== data.toWarehouseId, {
    path: ["toWarehouseId"],
    message: "Destination warehouse must be different",
  });
type QuickTransferFormValues = z.infer<typeof quickTransferSchema>;

// -------------------- Main Component --------------------

export default function Dashboard() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [warehouses, setWarehouses] = useState<WarehouseType[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddItemOpen, setIsAddItemOpen] = useState(false);
  const [isQuickPurchaseOpen, setIsQuickPurchaseOpen] = useState(false);
  const [isQuickSaleOpen, setIsQuickSaleOpen] = useState(false);
  const [isTransferOpen, setIsTransferOpen] = useState(false);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const [bookingsData, itemsData, warehousesData] = await Promise.all([
          dataAdapter.listBookings(),
          dataAdapter.listItems(),
          dataAdapter.listWarehouses(),
        ]);
        setBookings(bookingsData);
        setItems(itemsData);
        setWarehouses(warehousesData);
      } catch (error) {
        console.error("Failed to load dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };
    loadDashboardData();
  }, []);

  const servicePriceIndex = useMemo(() => {
    const index = new Map<string, number>();
    storefrontServices.forEach((service) => {
      index.set(service.name.toLowerCase(), service.price);
    });
    return index;
  }, []);

  const bookingValueTotal = useMemo(
    () =>
      bookings.reduce((sum, booking) => {
        if (
          !booking.service_name ||
          (booking.status !== "Confirmed" && booking.status !== "Completed")
        ) {
          return sum;
        }
        const price =
          servicePriceIndex.get(booking.service_name.toLowerCase()) ?? 0;
        return sum + price;
      }, 0),
    [bookings, servicePriceIndex]
  );

  const bookingMetrics = useMemo(() => {
    const now = new Date();
    const toDateKey = (date: Date) => date.toISOString().slice(0, 10);
    const getMonthKey = (date: Date) =>
      `${date.getFullYear()}-${date.getMonth()}`;

    const confirmed = bookings.filter((b) => b.status === "Confirmed");
    const completed = bookings.filter((b) => b.status === "Completed");
    const cancelled = bookings.filter((b) => b.status === "Cancelled");
    const pending = bookings.filter((b) => b.status === "Pending");
    const upcoming = confirmed.filter(
      (b) => b.start_time.getTime() > now.getTime()
    );

    const todayKey = toDateKey(now);
    const todays = bookings.filter((b) => toDateKey(b.start_time) === todayKey);
    const todaysConfirmed = todays.filter((b) => b.status === "Confirmed");
    const todaysCompleted = todays.filter((b) => b.status === "Completed");
    const todaysPending = todays.filter((b) => b.status === "Pending");

    const monthKey = getMonthKey(now);
    const monthlyCompleted = completed.filter(
      (b) => getMonthKey(b.start_time) === monthKey
    );
    const monthlyValue = monthlyCompleted.reduce((sum, b) => {
      if (!b.service_name) return sum;
      const price = servicePriceIndex.get(b.service_name.toLowerCase()) ?? 0;
      return sum + price;
    }, 0);

    return {
      total: bookings.length,
      confirmed: confirmed.length,
      completed: completed.length,
      cancelled: cancelled.length,
      pending: pending.length,
      upcoming: upcoming.length,
      todays: todays.length,
      todaysConfirmed: todaysConfirmed.length,
      todaysCompleted: todaysCompleted.length,
      todaysPending: todaysPending.length,
      monthlyCompleted: monthlyCompleted.length,
      monthlyValue,
      revenueCount: confirmed.length + completed.length,
    };
  }, [bookings, servicePriceIndex]);

  const averageBookingValue =
    bookingMetrics.revenueCount > 0
      ? bookingValueTotal / bookingMetrics.revenueCount
      : 0;

  const activeItems = items.filter((i) => i.active);
  const activeWarehouses = warehouses.filter((w) => w.active);

  const inventoryValue = items.reduce(
    (sum, item) => sum + item.current_cost,
    0
  );
  const averageItemCost =
    items.length > 0 ? inventoryValue / Math.max(items.length, 1) : 0;

  const stats = {
    totalBookings: bookingMetrics.total,
    confirmedBookings: bookingMetrics.confirmed,
    completedBookings: bookingMetrics.completed,
    cancelledBookings: bookingMetrics.cancelled,
    pendingBookings: bookingMetrics.pending,
    upcomingBookings: bookingMetrics.upcoming,
    todaysBookings: bookingMetrics.todays,
    todaysConfirmed: bookingMetrics.todaysConfirmed,
    todaysCompleted: bookingMetrics.todaysCompleted,
    todaysPending: bookingMetrics.todaysPending,
    bookingValue: bookingValueTotal,
    averageBookingValue,
    monthlyCompleted: bookingMetrics.monthlyCompleted,
    monthlyBookingValue: bookingMetrics.monthlyValue,
    revenueBookings: bookingMetrics.revenueCount,
    inventoryValue,
    averageItemCost,
    totalWarehouses: activeWarehouses.length,
    activeItems: activeItems.length,
    lowStockItems: items.filter((item) => item.reorder_level > 0).length,
  };

  const existingCategories = Array.from(
    new Set(items.map((i) => i.category).filter((c) => c.trim().length > 0))
  ).sort((a, b) => a.localeCompare(b));

  const canCreateOrder = activeItems.length > 0 && activeWarehouses.length > 0;
  const canRecordSale = canCreateOrder;
  const canTransferStock =
    activeItems.length > 0 && activeWarehouses.length > 1;

  const bookingActivities = useMemo(() => {
    if (bookings.length === 0) return [];
    const actionLabel: Record<string, string> = {
      confirmed: "Booking confirmed",
      completed: "Booking completed",
      cancelled: "Booking cancelled",
      pending: "New booking request",
    };
    return [...bookings]
      .sort((a, b) => b.updated_at.getTime() - a.updated_at.getTime())
      .slice(0, 4)
      .map((b) => {
        const status = b.status.toLowerCase();
        return {
          action: actionLabel[status] ?? "Booking update",
          item: b.service_name ?? "Concierge experience",
          time: formatDistanceToNow(b.updated_at, { addSuffix: true }),
          type: status,
        };
      });
  }, [bookings]);

  const fallbackActivities = [
    {
      action: "Awaiting bookings",
      item: "Start accepting concierge appointments",
      time: "Just now",
      type: "pending",
    },
    {
      action: "No booking history yet",
      item: "Completed visits will appear here",
      time: "-",
      type: "confirmed",
    },
    {
      action: "Inventory check-in",
      item: "Add items to stock to unlock insights",
      time: "-",
      type: "default",
    },
  ];

  const recentActivities =
    bookingActivities.length > 0 ? bookingActivities : fallbackActivities;

  const activityTone: Record<string, string> = {
    confirmed: "bg-success text-success-foreground",
    completed: "bg-info text-primary-foreground",
    cancelled: "bg-destructive text-destructive-foreground",
    pending: "bg-warning text-warning-foreground",
    default: "bg-secondary text-secondary-foreground",
  };

  const formatCurrency = new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  });

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 bg-muted rounded-lg w-48 sm:w-64" />
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 bg-muted rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-luxury-slideUp">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex-1">
          <h1 className="text-3xl font-semibold text-foreground flex items-center gap-3">
            Admin dashboard
          </h1>
        </div>
        <div className="rounded-xl border border-border bg-card px-4 py-3 shadow-sm text-right w-full sm:w-auto">
          <p className="text-xs text-muted-foreground uppercase tracking-wide">
            Today
          </p>
          <p className="text-lg sm:text-xl font-semibold text-foreground">
            {new Date().toLocaleDateString("en-NG", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="transition-shadow duration-300 hover:shadow-elegant">
          <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-0">
            <CardTitle className="text-sm font-medium text-[hsl(var(--text))]">
              Total bookings
            </CardTitle>
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
              <Calendar className="h-5 w-5" />
            </span>
          </CardHeader>
          <CardContent className="space-y-2 pt-4">
            <p className="text-3xl font-semibold text-foreground">
              {stats.totalBookings}
            </p>
            <p className="text-sm text-muted-foreground">
              {stats.confirmedBookings} confirmed / {stats.completedBookings}{" "}
              completed
            </p>
          </CardContent>
        </Card>

        <Card className="transition-shadow duration-300 hover:shadow-elegant">
          <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-0">
            <CardTitle className="text-sm font-medium text-[hsl(var(--text))]">
              Booking revenue
            </CardTitle>
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
              <DollarSign className="h-5 w-5" />
            </span>
          </CardHeader>
          <CardContent className="space-y-2 pt-4">
            <p className="text-3xl font-semibold text-foreground">
              {formatCurrency.format(stats.bookingValue)}
            </p>
            <p className="text-sm text-muted-foreground">
              Avg. per booking{" "}
              {stats.revenueBookings > 0
                ? formatCurrency.format(Math.round(stats.averageBookingValue))
                : "N/A"}
            </p>
          </CardContent>
        </Card>

        <Card className="transition-shadow duration-300 hover:shadow-elegant">
          <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-0">
            <CardTitle className="text-sm font-medium text-[hsl(var(--text))]">
              Inventory value
            </CardTitle>
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
              <Package className="h-5 w-5" />
            </span>
          </CardHeader>
          <CardContent className="space-y-2 pt-4">
            <p className="text-3xl font-semibold text-foreground">
              {formatCurrency.format(stats.inventoryValue)}
            </p>
            <p className="text-sm text-muted-foreground">
              Avg. cost per item{" "}
              {items.length > 0
                ? formatCurrency.format(Math.round(stats.averageItemCost))
                : "N/A"}
            </p>
          </CardContent>
        </Card>

        <Card className="transition-shadow duration-300 hover:shadow-elegant">
          <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-0">
            <CardTitle className="text-sm font-medium text-[hsl(var(--text))]">
              Today&apos;s schedule
            </CardTitle>
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
              <Clock className="h-5 w-5" />
            </span>
          </CardHeader>
          <CardContent className="space-y-2 pt-4">
            <p className="text-3xl font-semibold text-foreground">
              {stats.todaysBookings}
            </p>
            <p className="text-sm text-muted-foreground">
              {stats.todaysConfirmed} upcoming / {stats.todaysCompleted}{" "}
              completed
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Service Stats */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <Card className="transition-shadow duration-300 hover:shadow-elegant">
          <CardHeader className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
                <CalendarCheck className="h-5 w-5" />
              </span>
              <CardTitle className="text-base font-semibold text-foreground">
                Bookings today
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-3 pt-0">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Scheduled</span>
              <Badge variant="outline">{stats.todaysBookings}</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Confirmed</span>
              <Badge variant="success">{stats.todaysConfirmed}</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Pending</span>
              <Badge variant="warning">{stats.todaysPending}</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Completed</span>
              <span className="text-sm font-semibold text-foreground">
                {stats.todaysCompleted}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="transition-shadow duration-300 hover:shadow-elegant">
          <CardHeader className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-danger text-destructive-foreground shadow-sm">
                <AlertTriangle className="h-5 w-5" />
              </span>
              <CardTitle className="text-base font-semibold text-foreground">
                Alerts & Notifications
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-3 pt-0">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                Pending confirmations
              </span>
              <Badge variant="warning">{stats.pendingBookings}</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                Cancelled bookings
              </span>
              <Badge variant="danger">{stats.cancelledBookings}</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                Low stock items
              </span>
              <Badge variant="danger">{stats.lowStockItems}</Badge>
            </div>
          </CardContent>
        </Card>

        <Card className="transition-shadow duration-300 hover:shadow-elegant">
          <CardHeader className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
                <Calendar className="h-5 w-5" />
              </span>
              <CardTitle className="text-base font-semibold text-foreground">
                Monthly performance
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 pt-0">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                Completed visits
              </span>
              <Badge variant="success">{stats.monthlyCompleted}</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                Revenue this month
              </span>
              <span className="text-lg font-semibold text-foreground">
                {formatCurrency.format(stats.monthlyBookingValue)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                Upcoming bookings
              </span>
              <span className="text-sm font-semibold text-foreground">
                {stats.upcomingBookings}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card className="transition-shadow duration-300 hover:shadow-elegant">
        <CardHeader className="flex flex-col space-y-4 pb-0">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
              <Clock className="h-5 w-5" />
            </span>
            <CardTitle className="text-base font-semibold text-foreground">
              Recent Activity
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-3 pt-4">
          {recentActivities.map((activity, idx) => (
            <div
              key={idx}
              className="flex flex-col sm:flex-row items-center gap-4 rounded-xl border border-border px-4 py-3 transition-colors hover:bg-[color:var(--hover)]"
            >
              <span
                className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-full",
                  activityTone[activity.type] ?? activityTone.default
                )}
              >
                {activity.type === "confirmed" && (
                  <CalendarCheck className="h-4 w-4" />
                )}
                {activity.type === "completed" && (
                  <CheckCircle2 className="h-4 w-4" />
                )}
                {activity.type === "cancelled" && <Ban className="h-4 w-4" />}
                {activity.type === "pending" && <Clock className="h-4 w-4" />}
                {activity.type === "default" && <Package className="h-4 w-4" />}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground">
                  {activity.action}
                </p>
                <p className="text-xs text-muted-foreground">{activity.item}</p>
              </div>
              <span className="text-xs text-muted-foreground whitespace-nowrap sm:ml-2 sm:mt-0 mt-2">
                {activity.time}
              </span>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card className="transition-shadow duration-300 hover:shadow-elegant">
        <CardHeader className="space-y-2">
          <CardTitle className="text-base font-semibold text-foreground">
            Quick Actions
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="flex flex-wrap gap-3">
            <Button
              variant="primary"
              className="flex-1 min-w-[160px] justify-center shadow-none"
              onClick={() => setIsAddItemOpen(true)}
            >
              <Package />
              Add new item
            </Button>
            <Button
              variant="outline"
              className="flex-1 min-w-[160px] justify-center"
              onClick={() => setIsQuickPurchaseOpen(true)}
              disabled={!canCreateOrder}
              title={
                canCreateOrder
                  ? undefined
                  : "Add at least one item and warehouse to raise an order"
              }
            >
              <ShoppingCart />
              Create purchase order
            </Button>
            <Button
              variant="outline"
              className="flex-1 min-w-[160px] justify-center"
              onClick={() => setIsQuickSaleOpen(true)}
              disabled={!canRecordSale}
              title={
                canRecordSale
                  ? undefined
                  : "Add at least one item and warehouse to record sales"
              }
            >
              <TrendingUp />
              Record sale
            </Button>
            <Button
              variant="outline"
              className="flex-1 min-w-[160px] justify-center"
              onClick={() => setIsTransferOpen(true)}
              disabled={!canTransferStock}
              title={
                canTransferStock
                  ? undefined
                  : "You need at least two warehouses and one item"
              }
            >
              <WarehouseIcon />
              Stock transfer
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Dialogs */}
      <AddItemDialog
        open={isAddItemOpen}
        onOpenChange={setIsAddItemOpen}
        onSuccess={(item) => setItems((prev) => [...prev, item])}
        existingCategories={existingCategories}
      />
      <QuickPurchaseOrderDialog
        open={isQuickPurchaseOpen}
        onOpenChange={setIsQuickPurchaseOpen}
        items={items}
        warehouses={warehouses}
      />
      <QuickSaleDialog
        open={isQuickSaleOpen}
        onOpenChange={setIsQuickSaleOpen}
        items={items}
        warehouses={warehouses}
      />
      <QuickTransferDialog
        open={isTransferOpen}
        onOpenChange={setIsTransferOpen}
        items={items}
        warehouses={warehouses}
      />
    </div>
  );
}

// -------------------- Add Item Dialog --------------------

interface AddItemDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: (item: Item) => void;
  existingCategories: string[];
}

function AddItemDialog({
  open,
  onOpenChange,
  onSuccess,
  existingCategories,
}: AddItemDialogProps) {
  const form = useForm<AddItemFormValues>({
    resolver: zodResolver(addItemSchema),
    defaultValues: {
      code: "",
      name: "",
      category: "",
      unit: "",
      reorder_level: 0,
      max_stock_level: 0,
      current_cost: 0,
      description: "",
      track_lot: false,
      active: true,
    },
  });

  const handleDialogChange = (nextOpen: boolean) => {
    if (!nextOpen) form.reset();
    onOpenChange(nextOpen);
  };

  const isSubmitting = form.formState.isSubmitting;
  const categoryExamples = existingCategories.slice(0, 3);

  const onSubmit = async (values: AddItemFormValues) => {
    try {
      const newItem = await dataAdapter.saveItem({
        code: values.code.trim(),
        name: values.name.trim(),
        category: values.category.trim(),
        unit: values.unit.trim(),
        reorder_level: values.reorder_level,
        max_stock_level: values.max_stock_level,
        current_cost: values.current_cost,
        description: values.description?.trim()
          ? values.description.trim()
          : undefined,
        track_lot: values.track_lot,
        active: values.active,
      });

      onSuccess(newItem);
      toast({
        title: "Item created",
        description: `${newItem.name} is now available in your catalogue.`,
      });
      handleDialogChange(false);
    } catch (error) {
      console.error("Failed to create item", error);
      toast({
        title: "Could not create item",
        description: "Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleDialogChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add new item</DialogTitle>
          <DialogDescription>
            Quickly register an inventory item with the core attributes.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="code"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Item code</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. SHMP-002" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Item name</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Premium Moisturizing Shampoo"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category</FormLabel>
                    <FormControl>
                      <Input placeholder="Hair Care" {...field} />
                    </FormControl>
                    {categoryExamples.length > 0 && (
                      <FormDescription>
                        Popular: {categoryExamples.join(", ")}
                      </FormDescription>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="unit"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Unit of measure</FormLabel>
                    <FormControl>
                      <Input placeholder="Bottle, Pack, Piece" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="reorder_level"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Reorder level</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={0}
                        {...field}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="max_stock_level"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Max stock level</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={0}
                        {...field}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="current_cost"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Current cost</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={0}
                        step="0.01"
                        {...field}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Add a short description or usage note"
                      rows={3}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid gap-3 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="track_lot"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border border-border px-3 py-2">
                    <div className="space-y-0.5">
                      <FormLabel className="text-sm font-medium">
                        Track by lot
                      </FormLabel>
                      <FormDescription>
                        Enable when batches or expiry tracking is required.
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={(c) => field.onChange(Boolean(c))}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="active"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border border-border px-3 py-2">
                    <div className="space-y-0.5">
                      <FormLabel className="text-sm font-medium">
                        Active item
                      </FormLabel>
                      <FormDescription>
                        Disable to keep the item hidden from operational flows.
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={(c) => field.onChange(Boolean(c))}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => handleDialogChange(false)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Save item
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

// -------------------- Quick Purchase Dialog --------------------

interface QuickPurchaseOrderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: Item[];
  warehouses: WarehouseType[];
}

function QuickPurchaseOrderDialog({
  open,
  onOpenChange,
  items,
  warehouses,
}: QuickPurchaseOrderDialogProps) {
  const form = useForm<QuickPurchaseOrderFormValues>({
    resolver: zodResolver(quickPurchaseOrderSchema),
    defaultValues: {
      supplierName: "",
      warehouseId: "",
      itemId: "",
      quantity: 1,
      unitPrice: 0,
      expectedDate: "",
      notes: "",
    },
  });

  const availableItems = items.filter((i) => i.active);
  const availableWarehouses = warehouses.filter((w) => w.active);
  const hasOptions =
    availableItems.length > 0 && availableWarehouses.length > 0;
  const isSubmitting = form.formState.isSubmitting;

  const handleDialogChange = (nextOpen: boolean) => {
    if (!nextOpen) form.reset();
    onOpenChange(nextOpen);
  };

  const onSubmit = async (values: QuickPurchaseOrderFormValues) => {
    if (!hasOptions) {
      toast({
        title: "Missing setup",
        description:
          "Add at least one active item and warehouse to raise a quick purchase order.",
        variant: "destructive",
      });
      return;
    }

    try {
      const purchaseOrder = await dataAdapter.createQuickPurchaseOrder({
        supplierName: values.supplierName.trim(),
        warehouseId: values.warehouseId,
        itemId: values.itemId,
        quantity: values.quantity,
        unitPrice: values.unitPrice,
        expectedDate: values.expectedDate
          ? new Date(values.expectedDate)
          : undefined,
        notes: values.notes?.trim() ? values.notes.trim() : undefined,
      });

      toast({
        title: "Purchase order created",
        description: `${purchaseOrder.po_number} logged for ${purchaseOrder.supplier_name}.`,
      });
      handleDialogChange(false);
    } catch (error) {
      console.error("Failed to create quick purchase order", error);
      toast({
        title: "Could not create purchase order",
        description: "Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleDialogChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create purchase order</DialogTitle>
          <DialogDescription>
            Log a quick order request to keep procurement momentum moving.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {!hasOptions && (
              <div className="rounded-md border border-dashed border-border px-3 py-2 text-sm text-muted-foreground">
                Add at least one active item and warehouse to use this quick
                action.
              </div>
            )}
            <FormField
              control={form.control}
              name="supplierName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Supplier name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Amina Distributors" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="warehouseId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Deliver to</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                      disabled={!hasOptions}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select warehouse" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {availableWarehouses.map((w) => (
                          <SelectItem key={w.id} value={w.id}>
                            {w.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="itemId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Item</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                      disabled={!hasOptions}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select item" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {availableItems.map((i) => (
                          <SelectItem key={i.id} value={i.id}>
                            {i.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="quantity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quantity</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={1}
                        {...field}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="unitPrice"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Unit price</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={0}
                        step="0.01"
                        {...field}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="expectedDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Expected date</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormDescription>
                      Optional delivery expectation.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Add delivery or payment instructions"
                      rows={3}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => handleDialogChange(false)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting || !hasOptions}>
                {isSubmitting && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Create order
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

// -------------------- Quick Sale Dialog --------------------

interface QuickSaleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: Item[];
  warehouses: WarehouseType[];
}

function QuickSaleDialog({
  open,
  onOpenChange,
  items,
  warehouses,
}: QuickSaleDialogProps) {
  const form = useForm<QuickSaleFormValues>({
    resolver: zodResolver(quickSaleSchema),
    defaultValues: {
      warehouseId: "",
      itemId: "",
      quantity: 1,
      saleAmount: 0,
      customerName: "",
      notes: "",
    },
  });

  const availableItems = items.filter((i) => i.active);
  const availableWarehouses = warehouses.filter((w) => w.active);
  const hasOptions =
    availableItems.length > 0 && availableWarehouses.length > 0;
  const isSubmitting = form.formState.isSubmitting;

  const handleDialogChange = (nextOpen: boolean) => {
    if (!nextOpen) form.reset();
    onOpenChange(nextOpen);
  };

  const onSubmit = async (values: QuickSaleFormValues) => {
    if (!hasOptions) {
      toast({
        title: "Missing setup",
        description:
          "Add at least one active item and warehouse to record a quick sale.",
        variant: "destructive",
      });
      return;
    }

    try {
      const sale = await dataAdapter.recordQuickSale({
        warehouseId: values.warehouseId,
        itemId: values.itemId,
        quantity: values.quantity,
        saleAmount: values.saleAmount,
        customerName: values.customerName?.trim()
          ? values.customerName.trim()
          : undefined,
        notes: values.notes?.trim() ? values.notes.trim() : undefined,
      });

      toast({
        title: "Sale recorded",
        description: `${sale.sale_number} logged for ${values.quantity} unit(s).`,
      });
      handleDialogChange(false);
    } catch (error) {
      console.error("Failed to record quick sale", error);
      toast({
        title: "Could not record sale",
        description: "Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleDialogChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Record sale</DialogTitle>
          <DialogDescription>
            Capture a quick retail sale to keep your stock ledger current.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {!hasOptions && (
              <div className="rounded-md border border-dashed border-border px-3 py-2 text-sm text-muted-foreground">
                Add at least one active item and warehouse to use this quick
                action.
              </div>
            )}
            <div className="grid gap-3 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="warehouseId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Warehouse</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                      disabled={!hasOptions}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select warehouse" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {availableWarehouses.map((w) => (
                          <SelectItem key={w.id} value={w.id}>
                            {w.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="itemId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Item</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                      disabled={!hasOptions}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select item" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {availableItems.map((i) => (
                          <SelectItem key={i.id} value={i.id}>
                            {i.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="quantity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quantity</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={1}
                        {...field}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="saleAmount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Sale amount</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={0}
                        step="0.01"
                        {...field}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                      />
                    </FormControl>
                    <FormDescription>
                      Total value recognised for this sale.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="customerName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Customer name</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Optional customer reference"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Record payment method or additional details"
                      rows={3}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => handleDialogChange(false)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting || !hasOptions}>
                {isSubmitting && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Record sale
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

// -------------------- Quick Transfer Dialog --------------------

interface QuickTransferDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: Item[];
  warehouses: WarehouseType[];
}

function QuickTransferDialog({
  open,
  onOpenChange,
  items,
  warehouses,
}: QuickTransferDialogProps) {
  const form = useForm<QuickTransferFormValues>({
    resolver: zodResolver(quickTransferSchema),
    defaultValues: {
      fromWarehouseId: "",
      toWarehouseId: "",
      itemId: "",
      quantity: 1,
      notes: "",
    },
  });

  const availableItems = items.filter((i) => i.active);
  const availableWarehouses = warehouses.filter((w) => w.active);
  const hasOptions =
    availableItems.length > 0 && availableWarehouses.length > 1;
  const isSubmitting = form.formState.isSubmitting;
  const selectedSourceWarehouse = form.watch("fromWarehouseId");

  const handleDialogChange = (nextOpen: boolean) => {
    if (!nextOpen) form.reset();
    onOpenChange(nextOpen);
  };

  const onSubmit = async (values: QuickTransferFormValues) => {
    if (!hasOptions) {
      toast({
        title: "Missing setup",
        description:
          "You need at least two active warehouses and one active item to transfer stock.",
        variant: "destructive",
      });
      return;
    }

    try {
      const transfer = await dataAdapter.createQuickTransfer({
        fromWarehouseId: values.fromWarehouseId,
        toWarehouseId: values.toWarehouseId,
        itemId: values.itemId,
        quantity: values.quantity,
        notes: values.notes?.trim() ? values.notes.trim() : undefined,
      });

      toast({
        title: "Transfer recorded",
        description: `${transfer.transfer_number} scheduled between warehouses.`,
      });
      handleDialogChange(false);
    } catch (error) {
      console.error("Failed to create quick transfer", error);
      toast({
        title: "Could not create transfer",
        description: "Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleDialogChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Stock transfer</DialogTitle>
          <DialogDescription>
            Move inventory between branches to balance availability.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {!hasOptions && (
              <div className="rounded-md border border-dashed border-border px-3 py-2 text-sm text-muted-foreground">
                Ensure you have at least two active warehouses and one active
                item to use this quick action.
              </div>
            )}
            <div className="grid gap-3 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="fromWarehouseId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>From warehouse</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                      disabled={!hasOptions}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select source" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {availableWarehouses.map((w) => (
                          <SelectItem key={w.id} value={w.id}>
                            {w.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="toWarehouseId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>To warehouse</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                      disabled={!hasOptions}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select destination" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {availableWarehouses
                          .filter((w) => w.id !== selectedSourceWarehouse)
                          .map((w) => (
                            <SelectItem key={w.id} value={w.id}>
                              {w.name}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="itemId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Item</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                    disabled={!hasOptions}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select item" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {availableItems.map((i) => (
                        <SelectItem key={i.id} value={i.id}>
                          {i.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="quantity"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Quantity</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min={1}
                      {...field}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Include handling instructions or transport notes"
                      rows={3}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => handleDialogChange(false)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting || !hasOptions}>
                {isSubmitting && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Create transfer
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
