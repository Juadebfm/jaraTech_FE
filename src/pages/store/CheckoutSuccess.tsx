import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { SignedIn, SignedOut, RedirectToSignIn } from "@clerk/clerk-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  consumeCheckoutSuccess,
  launchCheckoutConfetti,
  type CheckoutSuccessSnapshot,
} from "@/lib/payments";
import { CalendarDays, MapPin, Clock, Hash } from "lucide-react";

const formatTimestamp = (timestamp: number) => {
  try {
    return new Date(timestamp).toLocaleString();
  } catch {
    return "recently";
  }
};

const formatBookingTime = (iso?: string) => {
  if (!iso) return "Scheduled soon";
  try {
    return new Date(iso).toLocaleString(undefined, {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "Scheduled soon";
  }
};

const CheckoutSuccessContent = ({ snapshot }: { snapshot: CheckoutSuccessSnapshot }) => {
  const navigate = useNavigate();

  const heading =
    snapshot.mode === "demo"
      ? "Booking recorded (demo payment)"
      : "Booking confirmed";
  const subtitle =
    snapshot.mode === "demo"
      ? "This booking used the simulated payment helper. Replace it with your backend integration when ready."
      : snapshot.customerEmail
        ? `A booking receipt has been emailed to ${snapshot.customerEmail}.`
        : "Payment received. Save the booking references below for your user team.";

  const bookingInfo = snapshot.booking;

  return (
    <div className="mx-auto w-full space-y-10 px-0 sm:px-6 lg:px-8 xl:px-12 pb-16 pt-10">
      <Card className="border border-primary/10 bg-primary/5 shadow-luxury backdrop-blur">
        <CardHeader className="space-y-2">
          <CardTitle className="text-3xl font-semibold text-foreground">
            {heading}
          </CardTitle>
          <CardDescription className="text-sm text-muted-foreground">
            {subtitle}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-muted-foreground">
          <p>
            Completed at{" "}
            <span className="font-semibold text-foreground">
              {formatTimestamp(snapshot.completedAt)}
            </span>
            .
          </p>
          {snapshot.mode === "demo" && snapshot.clientSecret && (
            <div className="space-y-2 rounded-2xl border border-primary/30 bg-white px-4 py-3 text-xs text-foreground shadow-inner">
              <p className="font-semibold text-primary">Demo client secret</p>
              <code className="block break-all text-muted-foreground">
                {snapshot.clientSecret}
              </code>
            </div>
          )}
          {bookingInfo && (
            <div className="rounded-2xl border border-primary/30 bg-white/60 px-4 py-4 text-xs text-muted-foreground">
              <div className="flex flex-wrap items-center gap-3 text-sm text-foreground">
                <CalendarDays className="h-4 w-4 text-primary" />
                <span>{formatBookingTime(bookingInfo.appointmentStart)}</span>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <MapPin className="h-4 w-4 text-primary" />
                <span>{bookingInfo.branch ?? "Preferred lounge"}</span>
              </div>
              {bookingInfo.preferredStaff && (
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <Clock className="h-4 w-4 text-primary" />
                  <span>Preferred stylist: {bookingInfo.preferredStaff}</span>
                </div>
              )}
              {bookingInfo.notes && (
                <p className="mt-2 text-xs leading-relaxed">
                  User notes: {bookingInfo.notes}
                </p>
              )}
            </div>
          )}
          <div className="flex flex-wrap gap-3 pt-2">
            <Button
              className="rounded-full bg-primary px-6 text-primary-foreground shadow-glow hover:bg-primary/90"
              onClick={() => navigate("/store/catalog")}
            >
              Book another service
            </Button>
            <Button
              variant="outline"
              className="rounded-full"
              onClick={() => navigate("/store/booking-management")}
            >
              Manage bookings
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="border border-border/40 bg-background/85 shadow-elegant backdrop-blur">
        <CardHeader>
          <CardTitle className="text-xl font-semibold text-foreground">
            Booking summary
          </CardTitle>
          <CardDescription>
            Share this context with your user team or backend service.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-3">
            {bookingInfo?.bookings?.length ? (
              bookingInfo.bookings.map((entry) => (
                <div
                  key={entry.reference}
                  className="space-y-2 rounded-2xl border border-border/30 bg-muted/10 p-4 text-sm text-muted-foreground"
                >
                  <div className="flex items-center gap-2 text-foreground">
                    <Hash className="h-4 w-4 text-primary" />
                    <span className="font-semibold">{entry.reference}</span>
                    <span className="rounded-full border border-primary/20 bg-primary/10 px-2 py-1 text-xs font-medium text-primary">
                      {entry.status}
                    </span>
                  </div>
                  <p className="text-foreground">{entry.serviceName}</p>
                  <div className="flex flex-wrap items-center gap-4 text-xs">
                    <span>{formatBookingTime(entry.startTime)}</span>
                    <span aria-hidden>•</span>
                    <span>{formatBookingTime(entry.endTime)}</span>
                    {entry.branch && (
                      <>
                        <span aria-hidden>•</span>
                        <span>{entry.branch}</span>
                      </>
                    )}
                  </div>
                </div>
              ))
            ) : (
              snapshot.lines.map((line) => (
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
              ))
            )}
          </div>

          <Separator className="bg-border/40" />

          <dl className="space-y-3 text-sm text-muted-foreground">
            {snapshot.summary.map((entry) => (
              <div
                key={entry.label}
                className="flex items-center justify-between"
              >
                <dt>{entry.label}</dt>
                <dd className="font-semibold text-foreground">
                  {entry.value}
                </dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>
    </div>
  );
};

const MissingSnapshot = () => (
  <Card className="border border-border/40 bg-background/85 shadow-elegant backdrop-blur">
    <CardContent className="space-y-4 p-10 text-center text-muted-foreground">
      <p className="text-lg font-semibold text-foreground">
        No recent payment found.
      </p>
      <p className="text-sm">
        Refreshing cleared the session or you navigated here directly. Return to the service menu to start a new booking.
      </p>
      <Button asChild className="bg-primary text-primary-foreground">
        <a href="/store/catalog">Browse services</a>
      </Button>
    </CardContent>
  </Card>
);

export const StorefrontCheckoutSuccess = () => {
  const [snapshot, setSnapshot] = useState<CheckoutSuccessSnapshot | null>(null);

  useEffect(() => {
    const data = consumeCheckoutSuccess();
    setSnapshot(data);
    if (data) {
      launchCheckoutConfetti();
    }
  }, []);

  return (
    <div className="mx-auto w-full space-y-10 px-4 sm:px-6 lg:px-8 xl:px-12 pb-16 pt-10">
      <div className="space-y-2">
        <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
          Booking receipt
        </p>
        <h1 className="text-3xl font-semibold text-foreground">
          Payment received
        </h1>
        <p className="text-sm text-muted-foreground">
          Save this reference for your records. Integrate the backend webhook when ready.
        </p>
      </div>

      <SignedOut>
        <RedirectToSignIn redirectUrl="/store/checkout/success" />
      </SignedOut>

      <SignedIn>
        {snapshot ? (
          <CheckoutSuccessContent snapshot={snapshot} />
        ) : (
          <MissingSnapshot />
        )}
      </SignedIn>
    </div>
  );
};

