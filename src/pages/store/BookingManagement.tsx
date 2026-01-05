import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  RedirectToSignIn,
  SignedIn,
  SignedOut,
  useUser,
} from "@clerk/clerk-react";
import {
  CalendarDays,
  CheckCircle2,
  Clock,
  MapPin,
  Receipt,
  ShoppingCart,
  Undo2,
} from "lucide-react";
import { dataAdapter } from "@/lib/storage";
import type { Booking } from "@/types";
import { useStorefront } from "@/contexts/StorefrontContext";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { cn, formatDurationMinutes } from "@/lib/utils";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "@/hooks/use-toast";

type ManagedBooking = Booking & {
  formattedStart: string;
  formattedRange: string;
  isPast: boolean;
  durationMinutes: number;
};

const formatBookingStart = (date: Date) =>
  date.toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

const formatBookingRange = (start: Date, end?: Date) => {
  if (!end) {
    return `${start.toLocaleTimeString(undefined, {
      hour: "2-digit",
      minute: "2-digit",
    })} - Flexible`;
  }

  const startLabel = start.toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });
  const endLabel = end.toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${startLabel} - ${endLabel}`;
};

const computeDuration = (booking: Booking) => {
  if (!booking.end_time) {
    return 60;
  }
  const diff = booking.end_time.getTime() - booking.start_time.getTime();
  return Math.max(1, Math.round(diff / 60000));
};

const enhanceBookings = (records: Booking[]): ManagedBooking[] => {
  const now = Date.now();
  const ordered = [...records].sort(
    (a, b) => a.start_time.getTime() - b.start_time.getTime()
  );
  return ordered.map((booking) => {
    const start = booking.start_time;
    const end = booking.end_time;
    return {
      ...booking,
      formattedStart: formatBookingStart(start),
      formattedRange: formatBookingRange(start, end),
      isPast: start.getTime() < now,
      durationMinutes: computeDuration(booking),
    };
  });
};

export const StorefrontBookingManagement = () => {
  const navigate = useNavigate();
  const { user } = useUser();
  const {
    bookingLines: pendingSelections,
    bookingSubtotalDisplay,
    appliedDiscountCode,
    appliedDiscountLabel,
    discountAmount,
    discountAmountDisplay,
    totalWithDiscountDisplay,
  } = useStorefront();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();
  const [bookings, setBookings] = useState<ManagedBooking[]>([]);
  const [reloadKey, setReloadKey] = useState(0);
  const [pendingCancel, setPendingCancel] = useState<ManagedBooking | null>(
    null
  );
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [cancellingId, setCancellingId] = useState<string>();

  const identifiers = useMemo(() => {
    const email =
      user?.primaryEmailAddress?.emailAddress ??
      user?.emailAddresses?.[0]?.emailAddress ??
      user?.username ??
      undefined;
    const derivedNameParts = [
      user?.firstName ?? "",
      user?.lastName ?? "",
    ].filter(Boolean);
    const derivedName = derivedNameParts.length
      ? derivedNameParts.join(" ")
      : undefined;
    const name = user?.fullName ?? derivedName ?? user?.username ?? undefined;
    return {
      email: email?.toLowerCase(),
      name: name?.toLowerCase(),
    };
  }, [
    user?.emailAddresses,
    user?.firstName,
    user?.fullName,
    user?.lastName,
    user?.primaryEmailAddress,
    user?.username,
  ]);

  useEffect(() => {
    if (!identifiers.email && !identifiers.name) return;

    const load = async () => {
      setLoading(true);
      setError(undefined);
      try {
        const records = await dataAdapter.listBookings();
        const matched = records.filter((record) => {
          const recordEmail = record.customer_email?.toLowerCase() ?? "";
          const recordName = record.customer_name?.toLowerCase() ?? "";
          const emailMatch = identifiers.email
            ? recordEmail === identifiers.email
            : false;
          const nameMatch = identifiers.name
            ? recordName === identifiers.name
            : false;
          return (
            emailMatch ||
            (!identifiers.email && nameMatch) ||
            (!recordEmail && nameMatch)
          );
        });
        setBookings(enhanceBookings(matched));
      } catch (err) {
        console.error("[storefront] booking management load error", err);
        setError(
          "We could not load your bookings right now. Try refreshing shortly."
        );
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, [identifiers.email, identifiers.name, reloadKey]);

  const handleReload = () => setReloadKey((prev) => prev + 1);

  const confirmedBookings = useMemo(
    () => bookings.filter((booking) => booking.status === "Confirmed"),
    [bookings]
  );
  const completedBookings = useMemo(
    () => bookings.filter((booking) => booking.status === "Completed"),
    [bookings]
  );
  const cancelledBookings = useMemo(
    () => bookings.filter((booking) => booking.status === "Cancelled"),
    [bookings]
  );

  const hasPendingSelections = pendingSelections.length > 0;
  const cancellationWindowMs = 48 * 60 * 60 * 1000;

  const handleCancelClick = (booking: ManagedBooking) => {
    const timeUntilStart = booking.start_time.getTime() - Date.now();
    if (timeUntilStart < cancellationWindowMs) {
      toast({
        variant: "destructive",
        title: "Appointment begins soon",
        description:
          "Bookings within 48 hours of the start time can no longer be cancelled online. Contact saloon support to adjust your visit.",
      });
      return;
    }
    setPendingCancel(booking);
    setConfirmOpen(true);
  };

  const finalizeCancel = async () => {
    if (!pendingCancel) return;
    setCancellingId(pendingCancel.id);
    try {
      const updated = await dataAdapter.updateBooking(pendingCancel.id, {
        status: "Cancelled",
      });
      const enhanced = enhanceBookings([updated]);
      const managed = enhanced[0];
      if (!managed) {
        throw new Error("Unable to format cancelled booking");
      }
      setBookings((previous) =>
        previous
          .map((entry) => (entry.id === managed.id ? managed : entry))
          .sort((a, b) => a.start_time.getTime() - b.start_time.getTime())
      );
      toast({
        title: "Booking cancelled",
        description: `${
          managed.service_name ?? "saloon appointment"
        } has been cancelled.`,
      });
    } catch (err) {
      console.error("[storefront] cancel booking error", err);
      toast({
        variant: "destructive",
        title: "Unable to cancel booking",
        description: "Please try again shortly or contact saloon support.",
      });
    } finally {
      setCancellingId(undefined);
      setConfirmOpen(false);
      setPendingCancel(null);
    }
  };

  return (
    <div className="mx-auto w-full space-y-10 px-4 pb-16 pt-10 sm:px-6 lg:px-8 xl:px-12">
      <div className="space-y-2">
        <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
          Manage bookings
        </p>
        <h1 className="text-3xl font-semibold text-foreground">
          Booking management
        </h1>
        <p className="text-sm text-muted-foreground">
          Review experiences waiting in your booking bag, confirmed
          reservations, and any cancelled appointments in one view.
        </p>
      </div>

      <SignedOut>
        <RedirectToSignIn redirectUrl="/store/booking-management" />
      </SignedOut>

      <SignedIn>
        <div className="space-y-8">
          <Card
            className={cn(
              "border-border/40 bg-background/80 shadow-elegant backdrop-blur",
              !hasPendingSelections && "opacity-75"
            )}
          >
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl font-semibold text-foreground">
                <ShoppingCart className="h-5 w-5 text-primary" />
                Booking bag
              </CardTitle>
              <CardDescription>
                Services you have saved but not yet checked out.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {hasPendingSelections ? (
                <>
                  <div className="space-y-3">
                    {pendingSelections.map((line) => (
                      <div
                        key={line.serviceId}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/30 bg-muted/10 px-4 py-3"
                      >
                        <div>
                          <p className="text-sm font-medium text-foreground">
                            {line.service.name}
                          </p>
                          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                            {line.service.category}
                          </p>
                        </div>
                        <div className="text-right text-sm text-muted-foreground">
                          <p className="text-xs">Qty {line.quantity}</p>
                          <p className="font-semibold text-primary">
                            {line.formattedLineTotal}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <Separator className="bg-border/40" />
                  <dl className="space-y-2 text-sm text-muted-foreground">
                    <div className="flex items-center justify-between">
                      <dt>Subtotal</dt>
                      <dd className="font-medium text-foreground">
                        {bookingSubtotalDisplay}
                      </dd>
                    </div>
                    {appliedDiscountCode && discountAmount > 0 ? (
                      <div className="flex items-center justify-between text-primary">
                        <dt>{appliedDiscountLabel ?? "Discount"}</dt>
                        <dd>- {discountAmountDisplay}</dd>
                      </div>
                    ) : null}
                    <div className="flex items-center justify-between">
                      <dt>Total due</dt>
                      <dd className="font-semibold text-foreground">
                        {totalWithDiscountDisplay}
                      </dd>
                    </div>
                  </dl>
                  <div className="flex flex-wrap gap-3">
                    <Button
                      variant="outline"
                      onClick={() => navigate("/store/cart")}
                    >
                      Review booking bag
                    </Button>
                    <Button
                      className="bg-primary text-primary-foreground hover:bg-primary/90"
                      onClick={() => navigate("/store/checkout")}
                    >
                      Proceed to checkout
                    </Button>
                  </div>
                </>
              ) : (
                <div className="space-y-3 rounded-2xl border border-dashed border-border/40 bg-muted/10 px-6 py-8 text-center text-sm text-muted-foreground">
                  <Receipt className="mx-auto h-8 w-8 text-primary/60" />
                  <p>No services saved just yet.</p>
                  <p className="text-xs">
                    Browse the saloon to add a saloon experience to your booking
                    bag.
                  </p>
                  <Button
                    variant="outline"
                    className="mt-3"
                    onClick={() => navigate("/store/catalog")}
                  >
                    Explore services
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-border/40 bg-background/80 shadow-elegant backdrop-blur">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl font-semibold text-foreground">
                <CheckCircle2 className="h-5 w-5 text-success" />
                Completed Appointments
              </CardTitle>
              <CardDescription>
                Visits marked complete by saloon after your appointment.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {loading ? (
                <div className="space-y-3">
                  {Array.from({ length: 2 }).map((_, index) => (
                    <div
                      key={index}
                      className="space-y-3 rounded-2xl border border-border/30 bg-muted/10 p-4"
                    >
                      <Skeleton className="h-4 w-1/2" />
                      <Skeleton className="h-3 w-1/3" />
                      <Skeleton className="h-3 w-1/4" />
                    </div>
                  ))}
                </div>
              ) : completedBookings.length === 0 ? (
                <div className="space-y-3 rounded-2xl border border-dashed border-border/40 bg-muted/10 px-6 py-8 text-center text-sm text-muted-foreground">
                  <CheckCircle2 className="mx-auto h-8 w-8 text-success/70" />
                  <p className="font-medium text-foreground">
                    No completed visits yet
                  </p>
                  <p className="text-xs">
                    Once the saloon team marks a visit complete, it will appear
                    here.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {completedBookings.map((booking) => (
                    <div
                      key={booking.id}
                      className="space-y-3 rounded-2xl border border-border/30 bg-muted/10 px-4 py-4 text-sm text-muted-foreground"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                            {booking.reference}
                          </p>
                          <p className="text-base font-semibold text-foreground">
                            {booking.service_name ?? "saloon appointment"}
                          </p>
                        </div>
                        <Badge className="border border-success/40 bg-success/10 text-success">
                          Completed
                        </Badge>
                      </div>
                      <div className="grid gap-2 text-xs text-muted-foreground sm:grid-cols-2">
                        <div className="flex items-center gap-2">
                          <CalendarDays className="h-3.5 w-3.5 text-primary" />
                          <span>{booking.formattedStart}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="h-3.5 w-3.5 text-primary" />
                          <span>
                            {formatDurationMinutes(booking.durationMinutes)} |{" "}
                            {booking.formattedRange}
                          </span>
                        </div>
                        {booking.preferred_branch && (
                          <div className="flex items-center gap-2">
                            <MapPin className="h-3.5 w-3.5 text-primary" />
                            <span>{booking.preferred_branch}</span>
                          </div>
                        )}
                        {booking.preferred_staff && (
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] uppercase tracking-[0.2em] text-primary">
                              Stylist
                            </span>
                            <span>{booking.preferred_staff}</span>
                          </div>
                        )}
                      </div>
                      {booking.notes ? (
                        <p className="text-xs italic text-muted-foreground/90">
                          {booking.notes}
                        </p>
                      ) : null}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-border/40 bg-background/80 shadow-elegant backdrop-blur">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl font-semibold text-foreground">
                <CalendarDays className="h-5 w-5 text-primary" />
                Confirmed Appointments
              </CardTitle>
              <CardDescription>
                Appointments secured through checkout. Arrive 10 minutes early
                to settle in.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {loading ? (
                <div className="space-y-3">
                  {Array.from({ length: 2 }).map((_, index) => (
                    <div
                      key={index}
                      className="space-y-3 rounded-2xl border border-border/30 bg-muted/10 p-4"
                    >
                      <Skeleton className="h-4 w-1/2" />
                      <Skeleton className="h-3 w-1/3" />
                      <Skeleton className="h-3 w-1/4" />
                    </div>
                  ))}
                </div>
              ) : error ? (
                <div className="space-y-3 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-destructive">
                  <p className="text-sm font-semibold">{error}</p>
                  <Button
                    variant="outline"
                    className="border-destructive/40 text-destructive"
                    onClick={handleReload}
                  >
                    Try again
                  </Button>
                </div>
              ) : confirmedBookings.length === 0 ? (
                <div className="space-y-3 rounded-2xl border border-dashed border-border/40 bg-muted/10 px-6 py-8 text-center text-sm text-muted-foreground">
                  <CalendarDays className="mx-auto h-8 w-8 text-primary/60" />
                  <p>No confirmed bookings found.</p>
                  <p className="text-xs">
                    Complete payment to secure a lounge experience.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {confirmedBookings.map((booking) => (
                    <div
                      key={booking.id}
                      className="space-y-3 rounded-2xl border border-border/30 bg-muted/10 px-4 py-4 text-sm text-muted-foreground"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                            {booking.reference}
                          </p>
                          <p className="text-base font-semibold text-foreground">
                            {booking.service_name ?? "saloon appointment"}
                          </p>
                        </div>
                        <Badge className="border border-primary/40 bg-primary/10 text-primary">
                          {booking.status}
                        </Badge>
                      </div>
                      <div className="grid gap-2 text-xs text-muted-foreground sm:grid-cols-2">
                        <div className="flex items-center gap-2">
                          <CalendarDays className="h-3.5 w-3.5 text-primary" />
                          <span>{booking.formattedStart}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="h-3.5 w-3.5 text-primary" />
                          <span>
                            {formatDurationMinutes(booking.durationMinutes)} |{" "}
                            {booking.formattedRange}
                          </span>
                        </div>
                        {booking.preferred_branch && (
                          <div className="flex items-center gap-2">
                            <MapPin className="h-3.5 w-3.5 text-primary" />
                            <span>{booking.preferred_branch}</span>
                          </div>
                        )}
                        {booking.preferred_staff && (
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] uppercase tracking-[0.2em] text-primary">
                              Stylist
                            </span>
                            <span>{booking.preferred_staff}</span>
                          </div>
                        )}
                      </div>
                      {booking.notes ? (
                        <p className="text-xs italic text-muted-foreground/90">
                          {booking.notes}
                        </p>
                      ) : null}
                      <div className="flex flex-wrap gap-2 pt-2">
                        <Button
                          variant="ghost"
                          className="text-destructive hover:text-destructive"
                          onClick={() => handleCancelClick(booking)}
                          disabled={cancellingId === booking.id}
                        >
                          {cancellingId === booking.id
                            ? "Cancelling..."
                            : "Cancel appointment"}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-border/40 bg-background/70 shadow-elegant backdrop-blur">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl font-semibold text-foreground">
                <Undo2 className="h-5 w-5 text-amber-500" />
                Cancelled appointments
              </CardTitle>
              <CardDescription>
                Reservations you cancelled. Book again whenever you are ready.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {loading ? (
                <div className="space-y-3">
                  <Skeleton className="h-4 w-48" />
                  <Skeleton className="h-4 w-64" />
                </div>
              ) : error ? (
                <div className="space-y-3 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-destructive">
                  <p className="text-sm font-semibold">{error}</p>
                  <Button
                    variant="outline"
                    className="border-destructive/40 text-destructive"
                    onClick={handleReload}
                  >
                    Try again
                  </Button>
                </div>
              ) : cancelledBookings.length === 0 ? (
                <div className="space-y-3 rounded-2xl border border-dashed border-border/40 bg-muted/10 px-6 py-8 text-center text-sm text-muted-foreground">
                  <p className="font-medium text-foreground">
                    No cancellations logged
                  </p>
                  <p className="text-xs">
                    Cancelled bookings will appear here for your records.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {cancelledBookings.map((booking) => (
                    <div
                      key={booking.id}
                      className="space-y-2 rounded-2xl border border-border/30 bg-muted/10 px-4 py-4 text-sm text-muted-foreground"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                            {booking.reference}
                          </p>
                          <p className="text-sm font-semibold text-foreground">
                            {booking.service_name ?? "saloon appointment"}
                          </p>
                        </div>
                        <Badge
                          variant="outline"
                          className="border-amber-400/60 text-amber-600"
                        >
                          Cancelled
                        </Badge>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-xs">
                        <CalendarDays className="h-3.5 w-3.5 text-primary" />
                        <span>{booking.formattedStart}</span>
                      </div>
                      {booking.preferred_branch && (
                        <div className="flex flex-wrap items-center gap-3 text-xs">
                          <MapPin className="h-3.5 w-3.5 text-primary" />
                          <span>{booking.preferred_branch}</span>
                        </div>
                      )}
                      {booking.notes ? (
                        <p className="text-xs italic text-muted-foreground/90">
                          {booking.notes}
                        </p>
                      ) : null}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </SignedIn>
      <AlertDialog
        open={confirmOpen}
        onOpenChange={(open) => {
          setConfirmOpen(open);
          if (!open) {
            setPendingCancel(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel appointment?</AlertDialogTitle>
            <AlertDialogDescription>
              {pendingCancel
                ? `Are you sure you want to cancel ${
                    pendingCancel.service_name ?? "this appointment"
                  } scheduled for ${pendingCancel.formattedStart}?`
                : "Are you sure you want to cancel this appointment?"}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={Boolean(cancellingId)}>
              Keep booking
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => void finalizeCancel()}
              disabled={Boolean(cancellingId)}
            >
              {cancellingId ? "Cancelling..." : "Yes, cancel"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
