import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  RedirectToSignIn,
  SignedIn,
  SignedOut,
  useUser,
} from "@clerk/clerk-react";
import { dataAdapter } from "@/lib/storage";
import type { Booking } from "@/types";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/hooks/use-toast";
import { CalendarDays, Clock, MapPin, Pencil } from "lucide-react";
import { formatCurrency, formatDurationMinutes } from "@/lib/utils";
import { useStorefront } from "@/contexts/StorefrontContext";

const HOURS_48 = 48 * 60 * 60 * 1000;
const LATE_CHANGE_FEE_AMOUNT = 15000;

const branches = [
  "Lekki Signature Lounge",
  "Victoria Island saloon",
  "Ikeja Experience Center",
];

type BookingWithMeta = Booking & {
  canModify: boolean;
  durationMinutes: number;
};

type EditFormState = {
  date: string;
  time: string;
  branch: string;
  staff: string;
  notes: string;
  lateChangeOption: "standard" | "late-fee" | "reschedule";
};

const formatDateLabel = (date: Date) =>
  date.toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

const initialiseFormState = (booking: Booking): EditFormState => {
  const start = booking.start_time instanceof Date ? booking.start_time : new Date(booking.start_time);
  const date = start.toISOString().split("T")[0] ?? "";
  const time = start.toISOString().slice(11, 16);
  return {
    date,
    time,
    branch: booking.preferred_branch ?? branches[0] ?? "",
    staff: booking.preferred_staff ?? "",
    notes: booking.notes ?? "",
    lateChangeOption: "standard",
  };
};

const computeDurationMinutes = (booking: Booking) => {
  if (!booking.end_time) {
    return 60;
  }
  const diff = booking.end_time.getTime() - booking.start_time.getTime();
  const minutes = Math.max(Math.round(diff / 60000), 1);
  return minutes;
};

const buildDateFromForm = (form: EditFormState): Date | null => {
  if (!form.date || !form.time) return null;
  const candidate = new Date(`${form.date}T${form.time}`);
  if (Number.isNaN(candidate.getTime())) return null;
  return candidate;
};

export const StorefrontBookings = () => {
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
  const hasPendingSelections = pendingSelections.length > 0;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();
  const [bookings, setBookings] = useState<BookingWithMeta[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<BookingWithMeta>();
  const [formState, setFormState] = useState<EditFormState>();
  const [isLateWindow, setIsLateWindow] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const customerEmail =
    user?.primaryEmailAddress?.emailAddress ??
    user?.emailAddresses?.[0]?.emailAddress ??
    user?.username ??
    undefined;
  const derivedNameParts = [user?.firstName ?? "", user?.lastName ?? ""].filter(Boolean);
  const derivedName = derivedNameParts.length ? derivedNameParts.join(" ") : undefined;
  const customerName = user?.fullName ?? derivedName ?? user?.username ?? undefined;

  const loadBookings = async () => {
    setLoading(true);
    setError(undefined);
    try {
      const records = await dataAdapter.listBookings();
      const loweredEmail = customerEmail?.toLowerCase();
      const loweredName = customerName?.toLowerCase();
      const filtered = records
        .filter((record) => {
          const recordEmail = record.customer_email?.toLowerCase() ?? "";
          const recordName = record.customer_name?.toLowerCase() ?? "";
          const emailMatch = loweredEmail ? recordEmail === loweredEmail : false;
          const nameMatch = loweredName ? recordName === loweredName : false;
          return emailMatch || (!loweredEmail && nameMatch) || (!recordEmail && nameMatch);
        })
        .map((record) => {
          const now = Date.now();
          const startMs = record.start_time.getTime();
          const canModify = startMs - now >= HOURS_48;
          return {
            ...record,
            canModify,
            durationMinutes: computeDurationMinutes(record),
          };
        })
        .sort((a, b) => a.start_time.getTime() - b.start_time.getTime());

      setBookings(filtered);
    } catch (err) {
      console.error("[storefront] loadBookings error", err);
      setError("Unable to load your confirmed bookings right now.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!customerEmail) return;
    void loadBookings();
  }, [customerEmail]);

  const minDateValue = useMemo(() => {
    if (!formState) return undefined;
    if (isLateWindow && formState.lateChangeOption === "late-fee") {
      return new Date().toISOString().split("T")[0] ?? "";
    }
    return new Date(Date.now() + HOURS_48).toISOString().split("T")[0] ?? "";
  }, [formState?.lateChangeOption, isLateWindow]);
  const openEditDialog = (booking: BookingWithMeta) => {
    const inLateWindow = booking.start_time.getTime() - Date.now() < HOURS_48;
    const defaultOption = inLateWindow
      ? booking.late_change_fee_due
        ? "late-fee"
        : "reschedule"
      : "standard";
    setSelectedBooking(booking);
    setFormState({ ...initialiseFormState(booking), lateChangeOption: defaultOption });
    setIsLateWindow(inLateWindow);
    setDialogOpen(true);
  };

  const closeDialog = () => {
    setDialogOpen(false);
    setSelectedBooking(undefined);
    setFormState(undefined);
    setIsLateWindow(false);
    setIsSaving(false);
  };

  const handleFormChange = (updates: Partial<EditFormState>) => {
    setFormState((prev) => (prev ? { ...prev, ...updates } : prev));
  };

  const handleSave = async () => {
    if (!selectedBooking || !formState) return;

    const appointmentStart = buildDateFromForm(formState);
    if (!appointmentStart) {
      toast({
        title: "Invalid date",
        description: "Please select a valid appointment date and time.",
        variant: "destructive",
      });
      return;
    }

    const now = Date.now();
    const newStartMs = appointmentStart.getTime();
    if (newStartMs <= now) {
      toast({
        title: "Invalid time",
        description: "Please choose a future appointment time.",
        variant: "destructive",
      });
      return;
    }

    const selectedOptionRaw = formState.lateChangeOption;
    const effectiveOption = isLateWindow
      ? selectedOptionRaw === "late-fee" || selectedOptionRaw === "reschedule"
        ? selectedOptionRaw
        : "late-fee"
      : "standard";

    if (!isLateWindow && newStartMs - now < HOURS_48) {
      toast({
        title: "Select a later time",
        description: "Appointments can only be moved to slots at least 48 hours from now.",
        variant: "destructive",
      });
      return;
    }

    if (isLateWindow && effectiveOption === "reschedule" && newStartMs - now < HOURS_48) {
      toast({
        title: "Select a later time",
        description: "Rescheduled appointments must be at least 48 hours from now.",
        variant: "destructive",
      });
      return;
    }

    setIsSaving(true);
    try {
      const durationMs = Math.max(selectedBooking.durationMinutes, 1) * 60000;
      const startChanged = selectedBooking.start_time.getTime() !== newStartMs;
      const updatePayload: Partial<Booking> = {
        preferred_branch: formState.branch,
        preferred_staff: formState.staff.trim() ? formState.staff.trim() : undefined,
        notes: formState.notes.trim() ? formState.notes.trim() : undefined,
        start_time: appointmentStart,
        end_time: new Date(newStartMs + durationMs),
      };

      if (startChanged) {
        updatePayload.rescheduled_from = selectedBooking.start_time;
      }

      if (isLateWindow) {
        if (effectiveOption === "late-fee") {
          const feeAmount = selectedBooking.late_change_fee_amount ?? LATE_CHANGE_FEE_AMOUNT;
          updatePayload.late_change_fee_due = true;
          updatePayload.late_change_fee_amount = feeAmount;
          updatePayload.late_change_fee_acknowledged_at = new Date();
        } else {
          updatePayload.late_change_fee_due = false;
          updatePayload.late_change_fee_amount = undefined;
          updatePayload.late_change_fee_acknowledged_at = undefined;
        }
      } else {
        updatePayload.late_change_fee_due = false;
        updatePayload.late_change_fee_amount = undefined;
        updatePayload.late_change_fee_acknowledged_at = undefined;
      }

      const updated = await dataAdapter.updateBooking(selectedBooking.id, updatePayload);
      const updatedEntry: BookingWithMeta = {
        ...updated,
        canModify: updated.start_time.getTime() - Date.now() >= HOURS_48,
        durationMinutes: computeDurationMinutes(updated),
      };

      setBookings((prev) =>
        prev.map((entry) => (entry.id === updatedEntry.id ? updatedEntry : entry)),
      );

      toast({
        title: "Booking updated",
        description:
          isLateWindow && effectiveOption === "late-fee"
            ? `${updated.reference} updated. Late change fee has been recorded.`
            : `${updated.reference} has been adjusted.`,
      });
      closeDialog();
    } catch (err) {
      console.error("[storefront] updateBooking error", err);
      toast({
        title: "Unable to update booking",
        description: "Please try again or contact the user support desk.",
        variant: "destructive",
      });
      setIsSaving(false);
    }
  };

  const upcomingBookings = useMemo(
    () => bookings.filter((booking) => booking.start_time.getTime() >= Date.now()),
    [bookings],
  );

  const pastBookings = useMemo(
    () => bookings.filter((booking) => booking.start_time.getTime() < Date.now()),
    [bookings],
  );

  return (
    <div className="mx-auto w-full space-y-10 px-4 pb-16 pt-10 sm:px-6 lg:px-8 xl:px-12">
      <div className="space-y-2">
        <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
          User bookings
        </p>
        <h1 className="text-3xl font-semibold text-foreground">Confirmed appointments</h1>
        <p className="text-sm text-muted-foreground">
          Adjust appointment preferences at least 48 hours before your scheduled visit.
        </p>
      </div>

      <SignedOut>
        <RedirectToSignIn redirectUrl="/store/bookings" />
      </SignedOut>

      <SignedIn>
        <div className="space-y-8">
          {hasPendingSelections && (
            <Card className="border-border/40 bg-background/80 shadow-elegant backdrop-blur">
              <CardHeader>
                <CardTitle className="text-xl font-semibold text-foreground">
                  Pending checkout
                </CardTitle>
                <CardDescription>
                  Complete payment to confirm these selections.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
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
                  {appliedDiscountCode && discountAmount > 0 && (
                    <div className="flex items-center justify-between text-primary">
                      <dt>{appliedDiscountLabel ?? "Discount"}</dt>
                      <dd>- {discountAmountDisplay}</dd>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <dt>Total due</dt>
                    <dd className="font-semibold text-foreground">
                      {totalWithDiscountDisplay}
                    </dd>
                  </div>
                </dl>
                <div className="flex flex-wrap gap-3">
                  <Button variant="outline" onClick={() => navigate("/store/cart")}>
                    Review booking bag
                  </Button>
                  <Button
                    className="bg-primary text-primary-foreground hover:bg-primary/90"
                    onClick={() => navigate("/store/checkout")}
                  >
                    Pay now
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {loading ? (
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, index) => (
                <Card key={index} className="border-border/40 bg-background/70 shadow-elegant">
                  <CardContent className="space-y-3 p-6">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-5 w-1/2" />
                    <Skeleton className="h-12 w-full rounded-xl" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : error ? (
            <Card className="border-destructive/20 bg-destructive/10">
              <CardContent className="space-y-2 p-6 text-destructive">
                <p className="font-semibold">{error}</p>
                <Button
                  variant="outline"
                  className="border-destructive/40 text-destructive"
                  onClick={() => void loadBookings()}
                >
                  Retry
                </Button>
              </CardContent>
            </Card>
          ) : bookings.length === 0 ? (
            <Card className="border-border/40 bg-muted/20">
              <CardContent className="space-y-4 p-10 text-center text-muted-foreground">
                <p className="text-lg font-semibold text-foreground">
                  No confirmed bookings yet
                </p>
                <p className="text-sm">
                  Complete checkout to confirm a booking. Saved services stay in your booking bag until payment.
                </p>
                <Button asChild>
                  <a href="/store/catalog">Browse services</a>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <>
              {upcomingBookings.length > 0 && (
                <section className="space-y-4">
                  <h2 className="text-xl font-semibold text-foreground">Upcoming</h2>
                  <div className="grid gap-6">
                    {upcomingBookings.map((booking) => (
                      <Card
                        key={booking.id}
                        className="border-border/40 bg-background/70 shadow-elegant backdrop-blur"
                      >
                        <CardContent className="space-y-4 p-6">
                          <div className="flex flex-wrap items-start justify-between gap-4">
                            <div>
                              <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                                {booking.reference}
                              </p>
                              <p className="text-lg font-semibold text-foreground">
                                {booking.service_name}
                              </p>
                              <p className="text-sm text-muted-foreground">{booking.status}</p>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Clock className="h-4 w-4 text-primary" />
                              <span>{formatDurationMinutes(booking.durationMinutes)}</span>
                            </div>
                          </div>

                          <div className="grid gap-3 sm:grid-cols-2">
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <CalendarDays className="h-4 w-4 text-primary" />
                              <span>{formatDateLabel(booking.start_time)}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <MapPin className="h-4 w-4 text-primary" />
                              <span>{booking.preferred_branch ?? "User to assign"}</span>
                            </div>
                          </div>

                          {booking.notes && (
                            <p className="rounded-2xl border border-primary/20 bg-primary/5 px-4 py-3 text-sm text-primary">
                              {booking.notes}
                            </p>
                          )}

                          {booking.late_change_fee_due && (
                            <p className="rounded-2xl border border-amber-200/60 bg-amber-50/15 px-4 py-2 text-xs text-amber-700">
                              Late change fee of{" "}
                              {formatCurrency(
                                booking.late_change_fee_amount ?? LATE_CHANGE_FEE_AMOUNT,
                              )}{" "}
                              will be collected at check-in.
                            </p>
                          )}

                          {booking.rescheduled_from && (
                            <p className="text-xs text-muted-foreground">
                              Rescheduled from {formatDateLabel(booking.rescheduled_from)}.
                            </p>
                          )}

                          <Separator className="bg-border/40" />

                          {!booking.canModify && (
                            <p className="text-xs text-muted-foreground">
                              Less than 48 hours remain. Choose “Change options” to accept the late change fee or move the slot forward.
                            </p>
                          )}

                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                              Last updated {booking.updated_at.toLocaleDateString()}
                            </div>
                            <Button
                              size="sm"
                              variant={booking.canModify ? "outline" : "secondary"}
                              onClick={() => openEditDialog(booking)}
                            >
                              <Pencil className="mr-2 h-3.5 w-3.5" />
                              {booking.canModify ? "Edit booking" : "Change options"}
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </section>
              )}

              {pastBookings.length > 0 && (
                <section className="space-y-4">
                  <h2 className="text-xl font-semibold text-foreground">Previous visits</h2>
                  <div className="grid gap-6">
                    {pastBookings.map((booking) => (
                      <Card
                        key={booking.id}
                        className="border-border/40 bg-background/60 shadow-inner"
                      >
                        <CardContent className="space-y-3 p-6 text-sm text-muted-foreground">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs uppercase tracking-[0.2em]">
                            <span>{booking.reference}</span>
                            <span>{booking.status}</span>
                          </div>
                          <p className="text-base font-medium text-foreground">{booking.service_name}</p>
                          <div className="flex flex-wrap items-center gap-3">
                            <CalendarDays className="h-4 w-4 text-primary" />
                            <span>{formatDateLabel(booking.start_time)}</span>
                          </div>
                          <div className="flex flex-wrap items-center gap-3">
                            <MapPin className="h-4 w-4 text-primary" />
                            <span>{booking.preferred_branch ?? "User assigned"}</span>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
        </div>

        <Dialog open={dialogOpen} onOpenChange={(next) => (!next ? closeDialog() : undefined)}>
          <DialogContent className="max-w-xl bg-background/95">
            <DialogHeader>
              <DialogTitle>Update booking</DialogTitle>
              <DialogDescription>
                Adjust your appointment details. Changes inside 48 hours require a late adjustment fee or moving the appointment forward.
              </DialogDescription>
            </DialogHeader>

            {formState && selectedBooking && (
              <div className="space-y-5">
                {isLateWindow && (
                  <div className="space-y-3 rounded-2xl border border-amber-200/50 bg-amber-50/10 p-4">
                    <div>
                      <p className="text-sm font-semibold text-foreground">Late change window</p>
                      <p className="text-xs text-muted-foreground">
                        This appointment begins in less than 48 hours. Choose how you would like to proceed.
                      </p>
                    </div>
                    <Select
                      value={formState.lateChangeOption}
                      onValueChange={(value) =>
                        handleFormChange({
                          lateChangeOption: value as EditFormState["lateChangeOption"],
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select an option" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="late-fee">
                          Approve late change fee (
                          {formatCurrency(
                            selectedBooking.late_change_fee_amount ?? LATE_CHANGE_FEE_AMOUNT,
                          )}
                          )
                        </SelectItem>
                        <SelectItem value="reschedule">Move appointment 48+ hours forward</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground">
                      Accepting the late change fee keeps your existing time or allows a short-notice adjustment.
                      Choosing to move the appointment requires selecting a slot at least 48 hours away.
                    </p>
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="edit-date" className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                      Date
                    </Label>
                    <Input
                      id="edit-date"
                      type="date"
                      value={formState.date}
                      min={minDateValue}
                      onChange={(event) => handleFormChange({ date: event.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-time" className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                      Time
                    </Label>
                    <Input
                      id="edit-time"
                      type="time"
                      value={formState.time}
                      onChange={(event) => handleFormChange({ time: event.target.value })}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                    Lounge
                  </Label>
                  <Select
                    value={formState.branch}
                    onValueChange={(value) => handleFormChange({ branch: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select lounge" />
                    </SelectTrigger>
                    <SelectContent>
                      {branches.map((branch) => (
                        <SelectItem key={branch} value={branch}>
                          {branch}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edit-staff" className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                    Preferred stylist (optional)
                  </Label>
                  <Input
                    id="edit-staff"
                    placeholder="e.g. Chioma, Folake"
                    value={formState.staff}
                    onChange={(event) => handleFormChange({ staff: event.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edit-notes" className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                    User notes
                  </Label>
                  <Input
                    id="edit-notes"
                    placeholder="Share allergies or special requests"
                    value={formState.notes}
                    onChange={(event) => handleFormChange({ notes: event.target.value })}
                  />
                </div>
              </div>
            )}

            <DialogFooter className="gap-2">
              <Button variant="ghost" onClick={closeDialog} disabled={isSaving}>
                Cancel
              </Button>
              <Button onClick={() => void handleSave()} disabled={isSaving}>
                {isSaving ? "Saving..." : "Save changes"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </SignedIn>
    </div>
  );
};


