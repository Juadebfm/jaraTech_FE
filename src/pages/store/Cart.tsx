import { useMemo, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useStorefront } from "@/contexts/StorefrontContext";
import { formatCurrency, formatDurationMinutes } from "@/lib/utils";
import { Trash2, Clock } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useAuth } from "@clerk/clerk-react";

const resolveImage = (src?: string | null) =>
  src && src.trim().length > 0 ? src : "/placeholder.svg";

export const StorefrontCart = () => {
  const {
    bookingLines,
    bookingSubtotalDisplay,
    updateBookingLine,
    removeFromBooking,
    appliedDiscountCode,
    appliedDiscountLabel,
    discountAmount,
    discountAmountDisplay,
    totalWithDiscount,
    totalWithDiscountDisplay,
    applyDiscountCode,
    removeDiscountCode,
  } = useStorefront();
  const [discountCode, setDiscountCode] = useState("");
  const { isSignedIn } = useAuth();
  const navigate = useNavigate();

  const orderSummary = useMemo(() => {
    const entries = [{ label: "Service total", value: bookingSubtotalDisplay }];
    if (appliedDiscountCode && discountAmount > 0) {
      entries.push({
        label: appliedDiscountLabel ?? "Applied discount",
        value: `- ${discountAmountDisplay}`,
      });
    }
    entries.push({ label: "Booking total", value: totalWithDiscountDisplay });
    return entries;
  }, [
    appliedDiscountCode,
    appliedDiscountLabel,
    bookingSubtotalDisplay,
    discountAmount,
    discountAmountDisplay,
    totalWithDiscountDisplay,
  ]);

  const handleApplyDiscount = () => {
    const result = applyDiscountCode(discountCode);
    if (result.success) {
      toast({
        title: "Discount applied",
        description: result.message,
      });
      setDiscountCode("");
      return;
    }
    toast({
      title: "Code not applied",
      description: result.message,
      variant: "destructive",
    });
  };

  const handleRemoveDiscount = () => {
    removeDiscountCode();
    setDiscountCode("");
    toast({
      title: "Discount removed",
      description: "Booking total restored to standard pricing.",
    });
  };

  const handleCheckout = () => {
    if (!isSignedIn) {
      toast({
        title: "Sign in required",
        description:
          "Please sign in to complete your booking and secure an appointment slot.",
      });
      navigate(
        `/store/sign-in?redirect=${encodeURIComponent("/store/checkout")}`
      );
      return;
    }

    navigate("/store/checkout");
  };

  return (
    <div className="mx-auto w-full space-y-12 px-4 sm:px-6 lg:px-8 xl:px-12 pb-16 pt-10">
      <div className="space-y-2">
        <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
          Booking summary
        </p>
        <h1 className="text-3xl font-semibold">Your reserved services</h1>
        <p className="text-sm text-muted-foreground">
          Review the beauty experiences you want to schedule. Appointment date,
          time, and lounge selection happen during checkout.
        </p>
      </div>

      {bookingLines.length === 0 ? (
        <Card className="border-border/40 bg-muted/20">
          <CardContent className="space-y-4 p-12 text-center text-muted-foreground">
            <p className="text-lg font-semibold text-foreground">
              Your booking selection is empty.
            </p>
            <p>
              Explore the service catalogue to add signature salon experiences
              to your booking list.
            </p>
            <Button asChild>
              <NavLink to="/store/catalog">Browse services</NavLink>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-10 lg:grid-cols-[1.1fr,0.9fr]">
          <Card className="border-border/40 bg-background/70 shadow-elegant">
            <CardContent className="space-y-6 p-6">
              {bookingLines.map((line) => (
                <div
                  key={line.serviceId}
                  className="flex flex-col gap-4 rounded-2xl border border-border/40 bg-muted/10 p-4 sm:flex-row sm:items-center sm:gap-6"
                >
                  <div className="h-24 w-full overflow-hidden rounded-2xl border border-border/40 sm:h-28 sm:w-28">
                    <img
                      src={resolveImage(line.service.image)}
                      alt={line.service.name}
                      className="h-full w-full object-cover"
                      loading="lazy"
                      onError={(event) => {
                        const target = event.target as HTMLImageElement;
                        target.onerror = null;
                        target.src = "/placeholder.svg";
                      }}
                    />
                  </div>
                  <div className="flex-1 space-y-2">
                    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                      <div>
                        <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">
                          {line.service.category}
                        </p>
                        <h3 className="text-lg font-semibold text-foreground">
                          {line.service.name}
                        </h3>
                        <p className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Clock className="h-3.5 w-3.5 text-primary" />
                          {formatDurationMinutes(line.service.durationMinutes)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromBooking(line.serviceId)}
                        className="flex items-center gap-1 text-sm text-muted-foreground transition hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                        Remove
                      </button>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {line.service.tagline}
                    </p>
                    <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                      <div>
                        <span className="text-xs uppercase tracking-[0.2em]">
                          Quantity
                        </span>
                        <div className="mt-1 flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() =>
                              updateBookingLine(
                                line.serviceId,
                                line.quantity - 1
                              )
                            }
                          >
                            -
                          </Button>
                          <span className="w-8 text-center font-medium text-foreground">
                            {line.quantity}
                          </span>
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() =>
                              updateBookingLine(
                                line.serviceId,
                                line.quantity + 1
                              )
                            }
                          >
                            +
                          </Button>
                        </div>
                      </div>
                      <div>
                        <span className="text-xs uppercase tracking-[0.2em]">
                          Service price
                        </span>
                        <p className="text-base font-semibold text-primary">
                          {formatCurrency(line.service.price)}
                        </p>
                      </div>
                      <div>
                        <span className="text-xs uppercase tracking-[0.2em]">
                          Line total
                        </span>
                        <p className="text-base font-semibold text-primary">
                          {line.formattedLineTotal}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card className="border-border/40 bg-background/70 shadow-elegant">
              <CardHeader>
                <CardTitle className="text-lg">Booking summary</CardTitle>
                <CardDescription>
                  Payment is required to confirm your preferred appointment
                  slot.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <dl className="space-y-3 text-sm text-muted-foreground">
                  {orderSummary.map((entry) => (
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
                <Separator className="bg-border/40" />
                {isSignedIn ? (
                  <Button
                    className="w-full bg-primary text-primary-foreground"
                    onClick={handleCheckout}
                  >
                    Proceed to checkout
                  </Button>
                ) : (
                  <Button
                    className="w-full bg-primary text-primary-foreground"
                    asChild
                  >
                    <NavLink
                      to={`/store/sign-in?redirect=${encodeURIComponent(
                        "/store/checkout"
                      )}`}
                    >
                      Sign in to checkout
                    </NavLink>
                  </Button>
                )}
                <p className="text-xs text-muted-foreground">
                  {isSignedIn
                    ? "You will select your date, time, and preferred lounge during checkout."
                    : "Sign in to secure your booking and unlock checkout."}
                </p>
              </CardContent>
            </Card>

            <Card className="border-border/40 bg-background/70 shadow-elegant">
              <CardHeader>
                <CardTitle className="text-base">Have a member code?</CardTitle>
                <CardDescription>
                  Apply TEJ Experience member or launch-week gift codes.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="saloon-code">Booking code</Label>
                  <Input
                    id="saloon-code"
                    placeholder="Enter code"
                    value={discountCode}
                    onChange={(event) =>
                      setDiscountCode(event.target.value.toUpperCase())
                    }
                  />
                </div>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={handleApplyDiscount}
                  disabled={discountCode.trim().length === 0}
                >
                  {appliedDiscountCode ? "Update code" : "Apply code"}
                </Button>
                {appliedDiscountCode && (
                  <Button
                    type="button"
                    variant="ghost"
                    className="w-full"
                    onClick={handleRemoveDiscount}
                  >
                    Remove code ({appliedDiscountCode})
                  </Button>
                )}
                {appliedDiscountCode && (
                  <p className="text-xs text-primary">
                    {appliedDiscountLabel ?? "Discount"} active. Booking total
                    now {totalWithDiscountDisplay}.
                  </p>
                )}
                <p className="text-xs text-muted-foreground">
                  Codes from TEJ Experience events remain valid for 14 days.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
};
