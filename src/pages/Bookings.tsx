import { useCallback, useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import {
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  Clock,
  Filter,
  MapPin,
  MessageSquare,
  Phone,
  Plus,
  Sparkles,
  Tag,
  User,
  UserCircle2,
  Mail,
  XCircle,
} from "lucide-react";

import { dataAdapter } from "../lib/storage";
import type { Booking, BookingStatus, Warehouse } from "../types";
import { toast } from "../hooks/use-toast";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "../components/ui/dialog";
import { Label } from "../components/ui/label";
import { Skeleton } from "../components/ui/skeleton";

type BookingFilters = {
  status: "all" | BookingStatus;
  branch: "all" | string;
  query: string;
};

type BookingFormState = {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  serviceName: string;
  preferredStaff: string;
  preferredBranch: string;
  startTime: string;
  duration: string;
  status: BookingStatus;
  notes: string;
  source: string;
};

const statusStyles: Record<BookingStatus, string> = {
  Pending: "bg-amber-500/10 text-amber-200 border-amber-500/40",
  Confirmed: "bg-primary/10 text-primary-foreground border-primary/40",
  Completed: "bg-success/10 text-success border-success/40",
  Cancelled: "bg-destructive/10 text-destructive border-destructive/40",
};

const statusLabels: Record<BookingStatus, string> = {
  Pending: "Pending",
  Confirmed: "Confirmed",
  Completed: "Completed",
  Cancelled: "Cancelled",
};

const defaultFormState: BookingFormState = {
  customerName: "",
  customerEmail: "",
  customerPhone: "",
  serviceName: "",
  preferredStaff: "",
  preferredBranch: "",
  startTime: "",
  duration: "60",
  status: "Pending",
  notes: "",
  source: "Mobile App",
};

const bookingSources = [
  "Mobile App",
  "Website",
  "Phone",
  "Walk-in",
  "Social Media",
];
const durationOptions = ["30", "45", "60", "75", "90", "120"];
const defaultDurationMinutes = 60;

const computeEndTime = (start: Date, durationMinutes: number) =>
  new Date(start.getTime() + durationMinutes * 60000);

const getDurationFromBooking = (booking: Booking) => {
  const end =
    booking.end_time ??
    computeEndTime(booking.start_time, defaultDurationMinutes);
  const diff = Math.max(
    15,
    Math.round((end.getTime() - booking.start_time.getTime()) / 60000)
  );
  return diff;
};

const formatTimeRange = (booking: Booking) => {
  const startLabel = format(booking.start_time, "h:mma");
  const endDate =
    booking.end_time ??
    computeEndTime(booking.start_time, defaultDurationMinutes);
  const endLabel = format(endDate, "h:mma");
  return `${startLabel} - ${endLabel}`;
};

export default function Bookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<BookingFilters>({
    status: "all",
    branch: "all",
    query: "",
  });
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [updatingBookingId, setUpdatingBookingId] = useState<string | null>(
    null
  );
  const [formState, setFormState] =
    useState<BookingFormState>(defaultFormState);
  const currentUser = useCurrentUser();
  const canManageBookings = currentUser?.role !== "StoreClerk";

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [bookingsData, warehousesData] = await Promise.all([
        dataAdapter.listBookings(),
        dataAdapter.listWarehouses(),
      ]);
      setBookings(bookingsData);
      setWarehouses(warehousesData);
    } catch (error) {
      toast({
        title: "Unable to load bookings",
        description: "Please try again in a moment.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const branchOptions = useMemo(() => {
    const names = new Set<string>();
    warehouses.forEach((warehouse) => names.add(warehouse.name));
    bookings.forEach((booking) => {
      if (booking.preferred_branch) {
        names.add(booking.preferred_branch);
      }
    });
    return ["all", ...Array.from(names).sort()];
  }, [warehouses, bookings]);

  const filteredBookings = useMemo(() => {
    const query = filters.query.trim().toLowerCase();
    return bookings.filter((booking) => {
      const matchesStatus =
        filters.status === "all" || booking.status === filters.status;
      const matchesBranch =
        filters.branch === "all" || booking.preferred_branch === filters.branch;
      const matchesQuery =
        query.length === 0
          ? true
          : `${booking.customer_name} ${booking.service_name ?? ""} ${
              booking.reference
            } ${booking.preferred_staff ?? ""}`
              .toLowerCase()
              .includes(query);
      return matchesStatus && matchesBranch && matchesQuery;
    });
  }, [bookings, filters]);

  const metrics = useMemo(() => {
    const now = new Date();
    const upcoming = bookings.filter(
      (booking) => booking.start_time >= now && booking.status !== "Cancelled"
    ).length;
    return {
      total: bookings.length,
      upcoming,
      pending: bookings.filter((booking) => booking.status === "Pending")
        .length,
      confirmed: bookings.filter((booking) => booking.status === "Confirmed")
        .length,
      completed: bookings.filter((booking) => booking.status === "Completed")
        .length,
    };
  }, [bookings]);

  const nextBooking = useMemo(() => {
    const future = bookings
      .filter(
        (booking) =>
          booking.start_time >= new Date() && booking.status !== "Cancelled"
      )
      .sort((a, b) => a.start_time.getTime() - b.start_time.getTime());
    return future[0];
  }, [bookings]);

  const hasActiveFilters =
    filters.status !== "all" ||
    filters.branch !== "all" ||
    filters.query.trim().length > 0;

  const handleInputChange =
    (
      field: keyof Pick<
        BookingFormState,
        | "customerName"
        | "customerEmail"
        | "customerPhone"
        | "serviceName"
        | "preferredStaff"
        | "preferredBranch"
        | "startTime"
        | "notes"
      >
    ) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setFormState((prev) => ({ ...prev, [field]: event.target.value }));
    };

  const handleCreateBooking = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!formState.customerName.trim()) {
      toast({
        title: "Customer name required",
        description:
          "Please provide the customer name before saving the booking",
        variant: "destructive",
      });
      return;
    }

    if (!formState.startTime) {
      toast({
        title: "Appointment time required",
        description: "Select the date and time for this appointment",
        variant: "destructive",
      });
      return;
    }

    const start = new Date(formState.startTime);
    if (Number.isNaN(start.getTime())) {
      toast({
        title: "Invalid date",
        description: "Please choose a valid appointment date",
        variant: "destructive",
      });
      return;
    }

    const durationMinutes =
      Number(formState.duration) || defaultDurationMinutes;
    const end = computeEndTime(start, durationMinutes);

    setIsSubmitting(true);
    try {
      await dataAdapter.saveBooking({
        customer_name: formState.customerName.trim(),
        customer_email: formState.customerEmail.trim() || undefined,
        customer_phone: formState.customerPhone.trim() || undefined,
        service_name: formState.serviceName.trim() || undefined,
        preferred_staff: formState.preferredStaff.trim() || undefined,
        preferred_branch: formState.preferredBranch.trim() || undefined,
        start_time: start,
        end_time: end,
        status: formState.status,
        notes: formState.notes.trim() || undefined,
        source: formState.source,
      });

      toast({
        title: "Booking created",
        description: `${formState.customerName.trim()} scheduled for ${format(
          start,
          "MMM d, h:mma"
        )}`,
      });

      setFormState(defaultFormState);
      setIsDialogOpen(false);
      await loadData();
    } catch (error) {
      toast({
        title: "Unable to create booking",
        description: "Please review the details and try again",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStatusChange = async (
    bookingId: string,
    status: BookingStatus
  ) => {
    if (!canManageBookings) {
      return;
    }
    setUpdatingBookingId(bookingId);
    try {
      const updated = await dataAdapter.updateBooking(bookingId, { status });
      setBookings((prev) => {
        const next = prev.map((booking) =>
          booking.id === bookingId ? updated : booking
        );
        return [...next].sort(
          (a, b) => a.start_time.getTime() - b.start_time.getTime()
        );
      });
      toast({
        title: "Status updated",
        description: `Booking is now marked as ${statusLabels[status]}`,
      });
    } catch (error) {
      toast({
        title: "Update failed",
        description: "We could not update the booking status. Please retry.",
        variant: "destructive",
      });
    } finally {
      setUpdatingBookingId(null);
    }
  };
  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <Skeleton className="h-8 w-48 rounded-lg" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-24 rounded-lg" />
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-48 rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-luxury-slideUp">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-3 text-3xl font-bold text-foreground">
            <Sparkles className="h-8 w-8 text-primary" />
            Booking Management
          </h1>
          <p className="mt-1 text-muted-foreground">
            Allow customers to book appointments online, reduce no-shows, and
            keep every stylist prepared.
          </p>
        </div>
        {canManageBookings && (
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-hero text-primary-foreground shadow-elegant hover:opacity-90">
                <Plus className="mr-2 h-4 w-4" />
                New Booking
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create salon booking</DialogTitle>
                <DialogDescription>
                  Capture appointment details to keep the TEJ experience running
                  smoothly.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleCreateBooking} className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="customerName">Customer name</Label>
                    <Input
                      id="customerName"
                      placeholder="Lola Adeyemi"
                      value={formState.customerName}
                      onChange={handleInputChange("customerName")}
                      required
                      className="bg-background/60"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="customerPhone">Phone number</Label>
                    <Input
                      id="customerPhone"
                      placeholder="+234 806 123 4567"
                      value={formState.customerPhone}
                      onChange={handleInputChange("customerPhone")}
                      className="bg-background/60"
                    />
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="customerEmail">Email</Label>
                    <Input
                      id="customerEmail"
                      type="email"
                      placeholder="customer@tejexperience.com"
                      value={formState.customerEmail}
                      onChange={handleInputChange("customerEmail")}
                      className="bg-background/60"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="serviceName">Requested service</Label>
                    <Input
                      id="serviceName"
                      placeholder="Luxury hair styling"
                      value={formState.serviceName}
                      onChange={handleInputChange("serviceName")}
                      className="bg-background/60"
                    />
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="preferredStaff">Preferred stylist</Label>
                    <Input
                      id="preferredStaff"
                      placeholder="Chioma Kalu"
                      value={formState.preferredStaff}
                      onChange={handleInputChange("preferredStaff")}
                      className="bg-background/60"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="preferredBranch">Preferred branch</Label>
                    <Input
                      id="preferredBranch"
                      placeholder="TEJ Main - Victoria Island"
                      value={formState.preferredBranch}
                      onChange={handleInputChange("preferredBranch")}
                      className="bg-background/60"
                    />
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="startTime">Appointment date & time</Label>
                    <Input
                      id="startTime"
                      type="datetime-local"
                      value={formState.startTime}
                      onChange={handleInputChange("startTime")}
                      min={new Date().toISOString().slice(0, 16)}
                      required
                      className="bg-background/60"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Duration</Label>
                    <Select
                      value={formState.duration}
                      onValueChange={(value) =>
                        setFormState((prev) => ({ ...prev, duration: value }))
                      }
                    >
                      <SelectTrigger className="bg-background/60">
                        <SelectValue placeholder="60 minutes" />
                      </SelectTrigger>
                      <SelectContent>
                        {durationOptions.map((option) => (
                          <SelectItem key={option} value={option}>
                            {option} minutes
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Status</Label>
                    <Select
                      value={formState.status}
                      onValueChange={(value) =>
                        setFormState((prev) => ({
                          ...prev,
                          status: value as BookingStatus,
                        }))
                      }
                    >
                      <SelectTrigger className="bg-background/60">
                        <SelectValue placeholder="Pending" />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(statusLabels).map(([value, label]) => (
                          <SelectItem key={value} value={value}>
                            {label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Source</Label>
                    <Select
                      value={formState.source}
                      onValueChange={(value) =>
                        setFormState((prev) => ({ ...prev, source: value }))
                      }
                    >
                      <SelectTrigger className="bg-background/60">
                        <SelectValue placeholder="Mobile App" />
                      </SelectTrigger>
                      <SelectContent>
                        {bookingSources.map((source) => (
                          <SelectItem key={source} value={source}>
                            {source}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea
                    id="notes"
                    placeholder="Customer prefers argan oil products"
                    value={formState.notes}
                    onChange={handleInputChange("notes")}
                    className="bg-background/60"
                  />
                </div>
                <DialogFooter className="gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setIsDialogOpen(false);
                      setFormState(defaultFormState);
                    }}
                    disabled={isSubmitting}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="bg-gradient-hero text-primary-foreground"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Creating..." : "Create booking"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card className="bg-gradient-card border-border/50 shadow-elegant">
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-sm text-muted-foreground">Total bookings</p>
              <p className="text-2xl font-semibold">{metrics.total}</p>
            </div>
            <CalendarDays className="h-8 w-8 text-primary" />
          </CardContent>
        </Card>
        <Card className="bg-gradient-card border-border/50 shadow-elegant">
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-sm text-muted-foreground">Upcoming</p>
              <p className="text-2xl font-semibold text-primary">
                {metrics.upcoming}
              </p>
            </div>
            <Clock className="h-8 w-8 text-primary" />
          </CardContent>
        </Card>
        <Card className="bg-gradient-card border-border/50 shadow-elegant">
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-sm text-muted-foreground">Pending</p>
              <p className="text-2xl font-semibold text-amber-200">
                {metrics.pending}
              </p>
            </div>
            <Filter className="h-8 w-8 text-amber-300" />
          </CardContent>
        </Card>
        <Card className="bg-gradient-card border-border/50 shadow-elegant">
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-sm text-muted-foreground">Completed</p>
              <p className="text-2xl font-semibold text-success">
                {metrics.completed}
              </p>
            </div>
            <CheckCircle2 className="h-8 w-8 text-success" />
          </CardContent>
        </Card>
      </div>

      {nextBooking ? (
        <Card className="bg-gradient-card border-border/60 shadow-elegant">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Sparkles className="h-5 w-5 text-primary" />
              Next appointment
            </CardTitle>
            <CardDescription className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
              <span className="flex items-center gap-2">
                <CalendarClock className="h-4 w-4 text-primary" />
                {format(nextBooking.start_time, "EEEE, MMM d 'at' h:mma")}
              </span>
              <span className="flex items-center gap-2">
                <UserCircle2 className="h-4 w-4 text-primary" />
                {nextBooking.customer_name}
              </span>
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              <span>{nextBooking.preferred_branch ?? "Any salon"}</span>
            </div>
            <div className="flex items-center gap-2">
              <User className="h-4 w-4" />
              <span>{nextBooking.preferred_staff ?? "Any stylist"}</span>
            </div>
            <div className="flex items-center gap-2">
              <Tag className="h-4 w-4" />
              <span>{nextBooking.reference}</span>
            </div>
          </CardContent>
        </Card>
      ) : null}

      <Card className="bg-gradient-card border-border/60 shadow-elegant">
        <CardHeader className="flex flex-col gap-2 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Filter className="h-5 w-5 text-primary" />
              Filters
            </CardTitle>
            <CardDescription>
              Slice bookings by status, branch, or search keyword.
            </CardDescription>
          </div>
          <div className="flex gap-2">
            {hasActiveFilters ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={() =>
                  setFilters({ status: "all", branch: "all", query: "" })
                }
              >
                Clear filters
              </Button>
            ) : null}
            <Button variant="outline" size="sm" onClick={() => void loadData()}>
              Refresh
            </Button>
          </div>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="search">Search</Label>
            <Input
              id="search"
              placeholder="Search by client, service, or reference"
              value={filters.query}
              onChange={(event) =>
                setFilters((prev) => ({ ...prev, query: event.target.value }))
              }
              className="bg-background/60"
            />
          </div>
          <div className="space-y-2">
            <Label>Status</Label>
            <Select
              value={filters.status}
              onValueChange={(value) =>
                setFilters((prev) => ({
                  ...prev,
                  status: value as BookingFilters["status"],
                }))
              }
            >
              <SelectTrigger className="bg-background/60">
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                {Object.entries(statusLabels).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Branch</Label>
            <Select
              value={filters.branch}
              onValueChange={(value) =>
                setFilters((prev) => ({
                  ...prev,
                  branch: value as BookingFilters["branch"],
                }))
              }
            >
              <SelectTrigger className="bg-background/60">
                <SelectValue placeholder="All branches" />
              </SelectTrigger>
              <SelectContent>
                {branchOptions.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option === "all" ? "All branches" : option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4">
        {filteredBookings.map((booking) => (
          <Card
            key={booking.id}
            className="bg-gradient-card border-border/60 shadow-elegant"
          >
            <CardHeader className="flex flex-col gap-3 pb-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <CardTitle className="flex items-center gap-3 text-xl">
                  {booking.customer_name}
                  <Badge className="border-border/60 bg-background/60 text-xs font-normal">
                    {booking.reference}
                  </Badge>
                </CardTitle>
                <CardDescription>
                  {booking.service_name
                    ? booking.service_name
                    : "Luxury salon experience"}
                </CardDescription>
              </div>
              <div className="flex items-center gap-3">
                <Badge className={`border ${statusStyles[booking.status]}`}>
                  {statusLabels[booking.status]}
                </Badge>
                {canManageBookings ? (
                  <Select
                    value={booking.status}
                    onValueChange={(value) =>
                      handleStatusChange(booking.id, value as BookingStatus)
                    }
                    disabled={updatingBookingId === booking.id}
                  >
                    <SelectTrigger className="w-[160px] bg-background/60">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(statusLabels).map(([value, label]) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : null}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex items-start gap-3">
                  <CalendarDays className="mt-1 h-5 w-5 text-primary" />
                  <div>
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">
                      Appointment
                    </p>
                    <p className="font-medium">
                      {format(booking.start_time, "EEEE, MMM d yyyy")}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {formatTimeRange(booking)}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="mt-1 h-5 w-5 text-primary" />
                  <div>
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">
                      Duration
                    </p>
                    <p className="font-medium">
                      {getDurationFromBooking(booking)} minutes
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Source: {booking.source ?? "Walk-in"}
                    </p>
                  </div>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-1 h-5 w-5 text-primary" />
                  <div>
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">
                      Branch
                    </p>
                    <p className="font-medium">
                      {booking.preferred_branch ?? "Any TEJ outlet"}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <User className="mt-1 h-5 w-5 text-primary" />
                  <div>
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">
                      Stylist
                    </p>
                    <p className="font-medium">
                      {booking.preferred_staff ?? "First available"}
                    </p>
                  </div>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex items-start gap-3">
                  <Phone className="mt-1 h-5 w-5 text-primary" />
                  <div>
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">
                      Contact
                    </p>
                    <p className="font-medium">
                      {booking.customer_phone ?? "Not provided"}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      <Mail className="mr-1 inline h-4 w-4" />
                      {booking.customer_email ?? "No email"}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Tag className="mt-1 h-5 w-5 text-primary" />
                  <div>
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">
                      Status
                    </p>
                    <p className="font-medium">
                      {statusLabels[booking.status]}
                    </p>
                  </div>
                </div>
              </div>
              {booking.notes ? (
                <div className="flex items-start gap-3 rounded-lg border border-border/60 bg-background/60 p-3">
                  <MessageSquare className="mt-1 h-4 w-4 text-primary" />
                  <p className="text-sm text-muted-foreground">
                    {booking.notes}
                  </p>
                </div>
              ) : null}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Badge
                  variant="outline"
                  className="border-primary/30 text-primary"
                >
                  {booking.source ?? "TEJ"}
                </Badge>
                {canManageBookings && (
                  <div className="flex items-center gap-2">
                    {booking.status !== "Confirmed" &&
                    booking.status !== "Cancelled" ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          handleStatusChange(booking.id, "Confirmed")
                        }
                        disabled={updatingBookingId === booking.id}
                      >
                        <CheckCircle2 className="mr-1 h-4 w-4" />
                        Confirm
                      </Button>
                    ) : null}
                    {booking.status !== "Completed" &&
                    booking.status !== "Cancelled" ? (
                      <Button
                        size="sm"
                        className="bg-gradient-hero text-primary-foreground"
                        onClick={() =>
                          handleStatusChange(booking.id, "Completed")
                        }
                        disabled={updatingBookingId === booking.id}
                      >
                        <Sparkles className="mr-1 h-4 w-4" />
                        Complete
                      </Button>
                    ) : null}
                    {booking.status !== "Cancelled" ? (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() =>
                          handleStatusChange(booking.id, "Cancelled")
                        }
                        disabled={updatingBookingId === booking.id}
                        className="hover:text-destructive"
                      >
                        <XCircle className="mr-1 h-4 w-4" />
                        Cancel
                      </Button>
                    ) : null}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}

        {filteredBookings.length === 0 ? (
          <Card className="border-border/60 bg-gradient-card">
            <CardContent className="py-16 text-center">
              <CalendarDays className="mx-auto mb-4 h-10 w-10 text-muted-foreground" />
              <h3 className="text-lg font-semibold">
                No bookings match your filters
              </h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Create a new appointment or adjust the filters to see existing
                bookings.
              </p>
            </CardContent>
          </Card>
        ) : null}
      </div>
    </div>
  );
}
