import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  SignedIn,
  SignedOut,
  RedirectToSignIn,
  useUser,
  useAuth,
  __experimental_CheckoutProvider as ClerkCheckoutProvider,
  __experimental_PaymentElement as ClerkPaymentElement,
  __experimental_PaymentElementProvider as ClerkPaymentElementProvider,
  __experimental_useCheckout as useClerkCheckout,
  __experimental_usePaymentElement as useClerkPaymentElement,
} from "@clerk/clerk-react";
import { clerkEnv } from "@/lib/env";
import { useStorefront } from "@/contexts/StorefrontContext";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { toast } from "@/hooks/use-toast";
import { dataAdapter } from "@/lib/storage";
import { formatDurationMinutes } from "@/lib/utils";
import {
  CURRENCY_CODE,
  buildPaymentPayload,
  createPaymentIntentDemo,
  persistCheckoutSuccess,
  type CheckoutSuccessSnapshot,
  type CheckoutLineSnapshot,
  type CheckoutSummaryEntry,
} from "@/lib/payments";
import type { Booking } from "@/types";
import { CalendarDays, Clock, MapPin, Mail, Sparkles } from "lucide-react";

type BookingFormState = {
  date: string;
  time: string;
  branch: string;
  preferredStaff: string;
  notes: string;
};

const stripeAppearance = {
  colorPrimary: "#1F8A5F",
  colorBackground: "#ffffff",
  colorText: "#0B2132",
  colorTextSecondary: "#4F6374",
  colorSuccess: "#1F8A5F",
  colorDanger: "#C94A0A",
  colorWarning: "#FFC043",
  fontWeightNormal: "400",
  fontWeightMedium: "500",
  fontWeightBold: "600",
  fontSizeXl: "20px",
  fontSizeLg: "18px",
  fontSizeSm: "14px",
  fontSizeXs: "12px",
  borderRadius: "20px",
  spacingUnit: "12px",
} as const;

const branches = [
  "Lekki Signature Lounge",
  "Victoria Island Saloon",
  "Ikeja Experience Center",
];

const bookingPhoneKey = (userId: string) => `tej_profile_phone:${userId}`;

const mapBookingLinesToSnapshot = (
  bookingLines: Array<{
    serviceId: string;
    service: { name: string; category: string };
    quantity: number;
    formattedLineTotal: string;
  }>
): CheckoutLineSnapshot[] =>
  bookingLines.map((line) => ({
    serviceId: line.serviceId,
    name: line.service.name,
    category: line.service.category,
    quantity: line.quantity,
    formattedLineTotal: line.formattedLineTotal,
  }));

const cloneSummary = (summary: CheckoutSummaryEntry[]) =>
  summary.map((entry) => ({ ...entry }));

const getStoredPhone = (userId?: string | null) => {
  if (!userId || typeof window === "undefined") return undefined;
  try {
    return localStorage.getItem(bookingPhoneKey(userId)) ?? undefined;
  } catch {
    return undefined;
  }
};

const buildAppointmentDate = (form: BookingFormState): Date | null => {
  if (!form.date || !form.time) return null;
  const isoInput = `${form.date}T${form.time}`;
  const date = new Date(isoInput);
  if (Number.isNaN(date.getTime())) return null;
  return date;
};

const createBookingRecords = async (input: {
  bookingLines: Array<{
    serviceId: string;
    quantity: number;
    service: { name: string; durationMinutes: number };
  }>;
  appointmentStart: Date;
  branch: string;
  preferredStaff?: string;
  notes?: string;
  customerName: string;
  customerEmail?: string | null;
  customerPhone?: string;
}): Promise<Booking[]> => {
  const {
    bookingLines,
    appointmentStart,
    branch,
    preferredStaff,
    notes,
    customerName,
    customerEmail,
    customerPhone,
  } = input;

  const saved: Booking[] = [];
  let cursor = new Date(appointmentStart.getTime());

  for (const line of bookingLines) {
    const { service, quantity } = line;
    const duration = Number.isFinite(service.durationMinutes)
      ? service.durationMinutes
      : 60;

    for (let index = 0; index < quantity; index += 1) {
      const start = new Date(cursor.getTime());
      const end = new Date(start.getTime() + duration * 60000);

      const booking = await dataAdapter.saveBooking({
        customer_name: customerName,
        customer_email: customerEmail ?? undefined,
        customer_phone: customerPhone,
        service_name: service.name,
        preferred_branch: branch,
        preferred_staff: preferredStaff?.trim() ? preferredStaff : undefined,
        start_time: start,
        end_time: end,
        status: "Confirmed",
        notes: notes?.trim() ? notes : undefined,
        source: "Storefront",
      });

      saved.push(booking);
      cursor = end;
    }
  }

  return saved;
};

const sendBookingReceiptEmail = async (input: {
  email?: string | null;
  name: string;
  totalDisplay: string;
  branch: string;
  notes?: string;
  bookings: Booking[];
}) => {
  const { email, name, totalDisplay, branch, notes, bookings } = input;
  if (!email) return false;

  const payload = {
    email,
    name,
    branch,
    total: totalDisplay,
    notes,
    bookings: bookings.map((booking) => ({
      reference: booking.reference,
      service: booking.service_name,
      start_time: booking.start_time.toISOString(),
      end_time: booking.end_time?.toISOString(),
    })),
  };

  const webhookUrl = (
    import.meta.env.VITE_BOOKING_RECEIPT_WEBHOOK ?? ""
  ).trim();

  if (!webhookUrl) {
    console.info("[booking] Receipt email queued (demo)", payload);
    return false;
  }

  try {
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      console.warn("[booking] Receipt webhook responded with", response.status);
      return false;
    }
    return true;
  } catch (error) {
    console.warn("[booking] Receipt webhook failed", error);
    return false;
  }
};

const BookingDetailsForm = ({
  formState,
  onChange,
  totalDuration,
}: {
  formState: BookingFormState;
  onChange: (updates: Partial<BookingFormState>) => void;
  totalDuration: number;
}) => (
  <Card className="border-border/40 bg-background/80 shadow-elegant backdrop-blur">
    <CardHeader>
      <CardTitle className="text-xl font-semibold text-foreground">
        Appointment preferences
      </CardTitle>
      <CardDescription className="text-sm text-muted-foreground">
        Choose your desired lounge, date, and time. Payment confirms your
        booking instantly.
      </CardDescription>
    </CardHeader>
    <CardContent className="space-y-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label
            htmlFor="booking-date"
            className="text-xs uppercase tracking-[0.2em] text-muted-foreground"
          >
            Preferred date
          </Label>
          <Input
            id="booking-date"
            type="date"
            value={formState.date}
            onChange={(event) => onChange({ date: event.target.value })}
            min={new Date().toISOString().split("T")[0]}
          />
        </div>
        <div className="space-y-2">
          <Label
            htmlFor="booking-time"
            className="text-xs uppercase tracking-[0.2em] text-muted-foreground"
          >
            Preferred time
          </Label>
          <Input
            id="booking-time"
            type="time"
            value={formState.time}
            onChange={(event) => onChange({ time: event.target.value })}
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
            Lounge
          </Label>
          <Select
            value={formState.branch}
            onValueChange={(value) => onChange({ branch: value })}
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
          <Label
            htmlFor="preferred-staff"
            className="text-xs uppercase tracking-[0.2em] text-muted-foreground"
          >
            Preferred stylist (optional)
          </Label>
          <Input
            id="preferred-staff"
            placeholder="e.g. Chioma, Folake"
            value={formState.preferredStaff}
            onChange={(event) =>
              onChange({ preferredStaff: event.target.value })
            }
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label
          htmlFor="booking-notes"
          className="text-xs uppercase tracking-[0.2em] text-muted-foreground"
        >
          Saloon notes (optional)
        </Label>
        <Textarea
          id="booking-notes"
          placeholder="Share allergies, styling inspirations, or arrival requests."
          value={formState.notes}
          onChange={(event) => onChange({ notes: event.target.value })}
        />
      </div>

      <div className="rounded-2xl border border-border/40 bg-muted/10 p-4 text-sm text-muted-foreground">
        <p className="flex items-center gap-2 text-foreground">
          <Clock className="h-4 w-4 text-primary" />
          Total time blocked:{" "}
          <span className="font-semibold text-primary">
            {formatDurationMinutes(totalDuration)}
          </span>
        </p>
        <p className="mt-2 text-xs">
          Our Saloon may adjust start times slightly to align with stylist
          availability. You will receive an email if adjustments are required.
        </p>
      </div>
    </CardContent>
  </Card>
);

const BookingReviewPanel = ({
  lineSnapshots,
  orderSummary,
  appointment,
  formState,
}: {
  lineSnapshots: CheckoutLineSnapshot[];
  orderSummary: CheckoutSummaryEntry[];
  appointment: Date | null;
  formState: BookingFormState;
}) => {
  const appointmentLabel = appointment
    ? appointment.toLocaleString(undefined, {
        weekday: "short",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "Select a date & time";

  return (
    <Card className="border border-border/40 bg-background/85 shadow-elegant backdrop-blur">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-foreground">
          Booking overview
        </CardTitle>
        <CardDescription>
          Review your selected services and appointment preferences.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-3">
          {lineSnapshots.map((line) => (
            <div
              key={line.serviceId}
              className="flex items-start justify-between rounded-2xl border border-border/30 bg-muted/10 p-4"
            >
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                  {line.category}
                </p>
                <p className="text-sm font-semibold text-foreground">
                  {line.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  Qty: {line.quantity}
                </p>
              </div>
              <p className="text-sm font-semibold text-primary">
                {line.formattedLineTotal}
              </p>
            </div>
          ))}
        </div>

        <Separator className="bg-border/40" />

        <div className="space-y-2 rounded-2xl border border-border/30 bg-background/80 p-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-2 text-sm text-foreground">
            <CalendarDays className="h-4 w-4 text-primary" />
            {appointmentLabel}
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-primary" />
            {formState.branch}
          </div>
          {formState.preferredStaff.trim().length > 0 && (
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              {formState.preferredStaff.trim()}
            </div>
          )}
          {formState.notes.trim().length > 0 && (
            <div className="flex items-start gap-2">
              <Mail className="mt-0.5 h-4 w-4 text-primary" />
              <span className="block">{formState.notes.trim()}</span>
            </div>
          )}
        </div>

        <Separator className="bg-border/40" />

        <dl className="space-y-3 text-sm text-muted-foreground">
          {orderSummary.map((entry) => (
            <div
              key={entry.label}
              className="flex items-center justify-between"
            >
              <dt>{entry.label}</dt>
              <dd className="font-semibold text-foreground">{entry.value}</dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
};

const DemoCheckoutContainer = ({
  total,
  totalDisplay,
  bookingLines,
  customer,
  disableSubmit,
  finalizeBooking,
}: {
  total: number;
  totalDisplay: string;
  bookingLines: Array<{
    serviceId: string;
    quantity: number;
    service: { name: string; category: string; price: number };
  }>;
  customer: { id: string; email?: string; name?: string };
  disableSubmit: boolean;
  finalizeBooking: (mode: "demo", clientSecret?: string) => Promise<void>;
}) => {
  const [status, setStatus] = useState<"idle" | "processing">("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleDemoPayment = async () => {
    setStatus("processing");
    setErrorMessage(null);

    try {
      const payload = buildPaymentPayload({
        amount: Math.round(total * 100),
        currency: CURRENCY_CODE,
        customer,
        bookingLines: bookingLines.map((line) => ({
          quantity: line.quantity,
          service: line.service,
        })),
      });

      const draft = await createPaymentIntentDemo(payload);
      await finalizeBooking("demo", draft.clientSecret);
    } catch (error) {
      console.error("[checkout] demo payment failed", error);
      setErrorMessage(
        "Unable to create the simulated payment. Please check your booking details and try again."
      );
    } finally {
      setStatus("idle");
    }
  };

  return (
    <Card className="border border-border/40 bg-background/85 shadow-elegant backdrop-blur">
      <CardHeader>
        <CardTitle className="text-xl font-semibold text-foreground">
          Confirm & pay (demo)
        </CardTitle>
        <CardDescription>
          Uses the simulated payment intent until the production Stripe backend
          is connected.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="rounded-2xl border border-primary/20 bg-primary/5 px-4 py-3 text-sm text-muted-foreground">
          <p>
            You are paying{" "}
            <span className="font-semibold text-foreground">
              {totalDisplay}
            </span>{" "}
            to secure your appointment. The total covers all selected services.
          </p>
        </div>

        {errorMessage && (
          <div className="rounded-2xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {errorMessage}
          </div>
        )}

        <Button
          className="w-full rounded-xl bg-primary text-primary-foreground shadow-glow transition hover:bg-primary/90"
          disabled={disableSubmit || status === "processing"}
          onClick={handleDemoPayment}
        >
          {status === "processing"
            ? "Processing payment..."
            : "Confirm payment"}
        </Button>
        <p className="text-xs text-muted-foreground">
          Payment is required to confirm your slot. Our Saloon will follow up
          via email if any adjustments are needed.
        </p>
      </CardContent>
    </Card>
  );
};

const PaymentElementContainer = ({
  disableSubmit,
  finalizeBooking,
}: {
  disableSubmit: boolean;
  finalizeBooking: (mode: "clerk") => Promise<void>;
}) => {
  const { checkout } = useClerkCheckout();
  const paymentElement = useClerkPaymentElement();
  const [status, setStatus] = useState<"submitting" | "idle">("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (checkout.status === "needs_initialization" && !checkout.isStarting) {
      void checkout.start();
    }
  }, [checkout]);

  const handlePayment = async () => {
    setStatus("submitting");
    setErrorMessage(null);

    const result = await paymentElement.submit();
    if (result.error) {
      const message =
        result.error.error?.message ?? "Unable to process payment.";
      setErrorMessage(message);
      setStatus("idle");
      return;
    }

    try {
      await finalizeBooking("clerk");
    } catch (error) {
      console.error("[checkout] clerk finalize error", error);
      setErrorMessage(
        "We confirmed your payment but could not schedule the booking automatically. Please contact Saloon."
      );
      setStatus("idle");
    }
  };

  const disablePayment =
    disableSubmit || status === "submitting" || !paymentElement.isFormReady;

  return (
    <Card className="border border-border/40 bg-background/85 shadow-elegant backdrop-blur">
      <CardHeader>
        <CardTitle className="text-xl font-semibold text-foreground">
          Secure checkout
        </CardTitle>
        <CardDescription>
          Complete your booking with Clerk Billing. Your card is charged
          immediately.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="rounded-2xl border border-border/40 bg-background/80 px-4 py-6 shadow-inner">
          <ClerkPaymentElement
            fallback={
              <div className="rounded-xl border border-border/40 bg-muted/20 px-4 py-6 text-sm text-muted-foreground">
                Initialising secure payment form...
              </div>
            }
          />
        </div>

        {errorMessage && (
          <div className="rounded-2xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {errorMessage}
          </div>
        )}

        <Button
          className="w-full rounded-xl bg-primary text-primary-foreground shadow-glow transition hover:bg-primary/90"
          disabled={disablePayment}
          onClick={handlePayment}
        >
          {status === "submitting"
            ? "Processing payment..."
            : "Confirm booking payment"}
        </Button>
        <p className="text-xs text-muted-foreground">
          Your booking is locked once payment succeeds. Our Saloon will send a
          confirmation email with your receipt.
        </p>
      </CardContent>
    </Card>
  );
};

const EmptyBookingNotice = () => (
  <Card className="border-border/40 bg-background/80 shadow-elegant">
    <CardContent className="space-y-4 p-10 text-center text-muted-foreground">
      <p className="text-lg font-semibold text-foreground">
        You have no services reserved.
      </p>
      <p className="text-sm">
        Browse the service catalogue to add experiences before completing
        checkout.
      </p>
      <Button asChild className="bg-primary text-primary-foreground">
        <a href="/store/catalog">Browse services</a>
      </Button>
    </CardContent>
  </Card>
);

export const StorefrontCheckout = () => {
  const navigate = useNavigate();
  const { user } = useUser();
  const { isSignedIn, isLoaded: authLoaded } = useAuth();
  const {
    bookingLines,
    bookingSubtotalDisplay,
    clearBooking,
    appliedDiscountCode,
    appliedDiscountLabel,
    discountAmount,
    discountAmountDisplay,
    totalWithDiscount,
    totalWithDiscountDisplay,
  } = useStorefront();
  const canUseClerkPayments = clerkEnv.hasPaymentConfiguration;

  const [formState, setFormState] = useState<BookingFormState>({
    date: "",
    time: "",
    branch: branches[0],
    preferredStaff: "",
    notes: "",
  });

  const totalDuration = useMemo(
    () =>
      bookingLines.reduce(
        (sum, line) => sum + line.service.durationMinutes * line.quantity,
        0
      ),
    [bookingLines]
  );

  const appointmentStart = useMemo(
    () => buildAppointmentDate(formState),
    [formState]
  );
  const formValid = Boolean(appointmentStart);

  useEffect(() => {
    if (authLoaded && !isSignedIn) {
      navigate(
        `/store/sign-in?redirect=${encodeURIComponent("/store/checkout")}`,
        {
          replace: true,
        }
      );
    }
  }, [authLoaded, isSignedIn, navigate]);

  const total = totalWithDiscount;
  const totalDisplay = totalWithDiscountDisplay;

  const orderSummary = useMemo(() => {
    const summary = [{ label: "Service total", value: bookingSubtotalDisplay }];
    if (appliedDiscountCode && discountAmount > 0) {
      summary.push({
        label: appliedDiscountLabel ?? "Applied discount",
        value: `- ${discountAmountDisplay}`,
      });
    }
    summary.push({ label: "Booking total", value: totalDisplay });
    return summary;
  }, [
    appliedDiscountCode,
    appliedDiscountLabel,
    bookingSubtotalDisplay,
    discountAmount,
    discountAmountDisplay,
    totalDisplay,
  ]);

  const lineSnapshots = useMemo(
    () => mapBookingLinesToSnapshot(bookingLines),
    [bookingLines]
  );

  const customerEmail =
    user?.primaryEmailAddress?.emailAddress ??
    user?.emailAddresses?.[0]?.emailAddress ??
    undefined;
  const customerName =
    [user?.firstName ?? "", user?.lastName ?? ""].filter(Boolean).join(" ") ||
    user?.username ||
    "Guest Client";
  const customerPhone = getStoredPhone(user?.id);

  const handleFinalizeBooking = async (
    mode: "demo" | "clerk",
    clientSecret?: string
  ) => {
    if (!user) {
      toast({
        title: "Sign in required",
        description: "Please sign in again to confirm your booking.",
        variant: "destructive",
      });
      navigate(
        `/store/sign-in?redirect=${encodeURIComponent("/store/checkout")}`
      );
      throw new Error("User not signed in");
    }
    if (!formValid || !appointmentStart) {
      toast({
        title: "Add appointment details",
        description: "Select your preferred date and time before paying.",
        variant: "destructive",
      });
      throw new Error("Appointment details missing");
    }

    try {
      const bookings = await createBookingRecords({
        bookingLines,
        appointmentStart,
        branch: formState.branch,
        preferredStaff: formState.preferredStaff,
        notes: formState.notes,
        customerName,
        customerEmail,
        customerPhone,
      });

      await sendBookingReceiptEmail({
        email: customerEmail,
        name: customerName,
        totalDisplay,
        branch: formState.branch,
        notes: formState.notes,
        bookings,
      });

      persistCheckoutSuccess({
        completedAt: Date.now(),
        mode,
        totalDisplay,
        lines: lineSnapshots,
        summary: cloneSummary(orderSummary),
        clientSecret,
        booking: {
          branch: formState.branch,
          preferredStaff: formState.preferredStaff || undefined,
          notes: formState.notes || undefined,
          appointmentStart: appointmentStart.toISOString(),
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          bookings: bookings.map((booking) => ({
            reference: booking.reference,
            serviceName: booking.service_name ?? "",
            startTime: booking.start_time.toISOString(),
            endTime:
              booking.end_time?.toISOString() ??
              new Date(booking.start_time.getTime() + 60 * 60000).toISOString(),
            branch: booking.preferred_branch,
            status: booking.status,
          })),
        },
        customerEmail,
      });

      clearBooking();
      toast({
        title: "Booking confirmed",
        description: customerEmail
          ? `A receipt has been emailed to ${customerEmail}.`
          : "Your booking receipt has been generated.",
      });
      navigate("/store/checkout/success");
    } catch (error) {
      console.error("[checkout] finalizeBooking error", error);
      throw error;
    }
  };

  const handleFormChange = (updates: Partial<BookingFormState>) => {
    setFormState((prev) => ({ ...prev, ...updates }));
  };

  const bookingLinesForPayment = useMemo(
    () =>
      bookingLines.map((line) => ({
        serviceId: line.serviceId,
        quantity: line.quantity,
        service: {
          name: line.service.name,
          category: line.service.category,
          price: line.service.price,
        },
      })),
    [bookingLines]
  );

  return (
    <div className="mx-auto w-full space-y-8 px-4 sm:px-6 lg:px-8 xl:px-12 pb-16 pt-10">
      <div className="space-y-2">
        <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
          Salon booking
        </p>
        <h1 className="text-3xl font-semibold text-foreground">
          Saloon checkout
        </h1>
        <p className="text-sm text-muted-foreground">
          Complete payment to secure your preferred slot. You will receive a
          booking receipt by email.
        </p>
      </div>

      <SignedOut>
        <RedirectToSignIn redirectUrl="/store/checkout" />
      </SignedOut>

      <SignedIn>
        {bookingLines.length === 0 ? (
          <EmptyBookingNotice />
        ) : (
          <div className="space-y-8">
            <BookingDetailsForm
              formState={formState}
              onChange={handleFormChange}
              totalDuration={totalDuration}
            />

            {canUseClerkPayments ? (
              <ClerkCheckoutProvider
                planId={clerkEnv.paymentPlanId}
                planPeriod={clerkEnv.paymentPlanPeriod}
              >
                <div className="grid gap-8 lg:grid-cols-[1.1fr,0.9fr]">
                  <ClerkPaymentElementProvider
                    stripeAppearance={stripeAppearance}
                  >
                    <PaymentElementContainer
                      disableSubmit={!formValid}
                      finalizeBooking={(mode) => handleFinalizeBooking(mode)}
                    />
                  </ClerkPaymentElementProvider>
                  <BookingReviewPanel
                    lineSnapshots={lineSnapshots}
                    orderSummary={orderSummary}
                    appointment={appointmentStart}
                    formState={formState}
                  />
                </div>
              </ClerkCheckoutProvider>
            ) : (
              <div className="grid gap-8 lg:grid-cols-[1.1fr,0.9fr]">
                <DemoCheckoutContainer
                  total={total}
                  totalDisplay={totalDisplay}
                  bookingLines={bookingLinesForPayment}
                  customer={{
                    id: user?.id ?? "guest",
                    email: customerEmail,
                    name: customerName,
                  }}
                  disableSubmit={!formValid}
                  finalizeBooking={(mode, clientSecret) =>
                    handleFinalizeBooking(mode, clientSecret)
                  }
                />
                <BookingReviewPanel
                  lineSnapshots={lineSnapshots}
                  orderSummary={orderSummary}
                  appointment={appointmentStart}
                  formState={formState}
                />
              </div>
            )}
          </div>
        )}
      </SignedIn>
    </div>
  );
};

export default StorefrontCheckout;
