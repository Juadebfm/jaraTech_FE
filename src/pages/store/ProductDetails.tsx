import { useCallback, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useStorefront } from "@/contexts/StorefrontContext";
import { formatCurrency, formatDurationMinutes } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";
import {
  ArrowLeft,
  Sparkles,
  ShieldCheck,
  Clock,
  CheckCircle2,
} from "lucide-react";

const BulletSeparator = () => (
  <span
    aria-hidden
    className="hidden select-none text-muted-foreground sm:inline sm:px-1"
  >
    {"\u2022"}
  </span>
);

export const StorefrontProductDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { services, addToBooking, loading } = useStorefront();
  const [activeImage, setActiveImage] = useState<string | null>(null);
  const resolveImage = useCallback(
    (src?: string | null) =>
      src && src.trim().length > 0 ? src : "/placeholder.svg",
    [],
  );

  const service = useMemo(
    () => services.find((entry) => entry.id === id),
    [services, id],
  );

  const galleryImages = useMemo(() => {
    if (!service) return [];
    const unique = new Set(
      [service.image, ...(service.gallery ?? [])]
        .filter((src): src is string => Boolean(src && src.trim().length > 0))
        .map((src) => resolveImage(src)),
    );
    return Array.from(unique);
  }, [service, resolveImage]);

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-6xl space-y-8 px-4 sm:px-6 lg:px-8 xl:px-12 py-14">
        <div className="h-8 w-32 animate-pulse rounded-full bg-muted" />
        <div className="grid gap-10 md:grid-cols-2">
          <div className="h-[420px] animate-pulse rounded-3xl bg-muted" />
          <div className="space-y-4">
            <div className="h-6 w-48 animate-pulse rounded-full bg-muted" />
            <div className="h-10 w-full animate-pulse rounded-full bg-muted" />
            <div className="h-10 w-full animate-pulse rounded-full bg-muted" />
          </div>
        </div>
      </div>
    );
  }

  const backTarget =
    (location.state as { from?: string } | undefined)?.from ?? "/store";

  if (!service) {
    return (
      <div className="mx-auto w-full max-w-6xl space-y-6 px-4 sm:px-6 lg:px-8 xl:px-12 py-14 text-center">
        <h1 className="text-3xl font-semibold">Service not found</h1>
        <p className="text-muted-foreground">
          The experience you are looking for may have been updated. Browse the menu to choose another service.
        </p>
        <Button onClick={() => navigate(backTarget)}>Browse services</Button>
      </div>
    );
  }

  const handleAddToBooking = () => {
    addToBooking(service.id, 1);
    toast({
      title: "Added to booking bag",
      description: `${service.name} is ready in your booking bag.`,
    });
  };

  const handlePayNow = () => {
    addToBooking(service.id, 1);
    navigate("/store/checkout");
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-12 px-4 sm:px-6 lg:px-8 xl:px-12 pb-16 pt-10">
      <Button
        variant="ghost"
        className="mb-4 w-fit gap-2 text-sm text-muted-foreground"
        onClick={() => navigate(backTarget)}
      >
        <ArrowLeft className="h-4 w-4" />
        Back to services
      </Button>

      <div className="grid gap-12 md:grid-cols-[1.1fr,0.9fr] md:items-start">
        <div className="space-y-4">
          <div className="overflow-hidden rounded-3xl border border-border/40 bg-background/80 shadow-lg">
            <img
              src={resolveImage(activeImage ?? service.image)}
              alt={service.name}
              className="h-64 w-full object-cover sm:h-80 md:h-[420px]"
              loading="lazy"
              onError={(event) => {
                const target = event.target as HTMLImageElement;
                target.onerror = null;
                target.src = "/placeholder.svg";
                setActiveImage("/placeholder.svg");
              }}
            />
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {galleryImages.map((src) => (
              <button
                key={src}
                type="button"
                  onClick={() =>
                    setActiveImage((current) => (current === src ? null : src))
                  }
                  className="relative h-16 w-20 flex-shrink-0 overflow-hidden rounded-2xl border border-border/50 sm:h-20 sm:w-24"
                >
                  <img
                    src={src}
                    alt={`${service.name} alternate view`}
                    className="h-full w-full object-cover"
                  loading="lazy"
                  onError={(event) => {
                    const target = event.target as HTMLImageElement;
                    target.onerror = null;
                    target.src = "/placeholder.svg";
                    if (activeImage === src) {
                      setActiveImage("/placeholder.svg");
                    }
                  }}
                />
                {activeImage === src && (
                  <span className="absolute inset-0 border-2 border-primary/60" />
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="space-y-2">
            <Badge className="border border-primary/30 bg-primary/10 text-primary-foreground">
              {service.category}
            </Badge>
            <h1 className="text-3xl font-semibold text-foreground">
              {service.name}
            </h1>
            <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">
              {service.tagline}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">
              {service.rating.toFixed(1)} / 5.0
            </span>
            <BulletSeparator />
            <span>{service.reviews} guest reviews</span>
            <BulletSeparator />
            <span className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" />
              {formatDurationMinutes(service.durationMinutes)}
            </span>
          </div>

          <p className="text-lg text-muted-foreground">{service.overview}</p>

          <div className="flex flex-col gap-4 rounded-2xl border border-border/40 bg-background/70 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                Booking fee
              </p>
              <p className="text-2xl font-semibold text-primary">
                {formatCurrency(service.price)}
              </p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:gap-3">
              <Button
                variant="ghost"
                className="w-full sm:w-auto"
                onClick={handleAddToBooking}
              >
                Add to booking
              </Button>
              <Button
                className="w-full bg-primary text-primary-foreground sm:w-auto"
                onClick={handlePayNow}
              >
                Pay now
              </Button>
            </div>
          </div>

          <Card className="border-border/40 bg-background/70">
            <CardHeader>
              <CardTitle className="text-base">What to expect</CardTitle>
              <CardDescription>
                A step-by-step overview prepared by our artistry team.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <p>{service.description}</p>
              <Separator className="bg-border/40" />
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="flex items-start gap-3 rounded-2xl border border-border/40 bg-background/80 p-4 shadow-sm">
                  <ShieldCheck className="mt-1 h-5 w-5 text-primary" />
                  <div className="space-y-1">
                    <p className="text-xs uppercase tracking-[0.2em] text-foreground">
                      Preparation
                    </p>
                    <p>
                      Arrive 10 minutes early for consultation notes and pre-service beverage.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-2xl border border-border/40 bg-background/80 p-4 shadow-sm">
                  <Sparkles className="mt-1 h-5 w-5 text-primary" />
                  <div className="space-y-1">
                    <p className="text-xs uppercase tracking-[0.2em] text-foreground">
                      After care
                    </p>
                    <p>
                      Receive personalised home-care guidance and follow-up recommendations via email.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/40 bg-background/70">
            <CardHeader>
              <CardTitle className="text-base">Service benefits</CardTitle>
              <CardDescription>
                Highlights curated from the TEJ Experience specialists.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              {service.benefits.map((benefit) => (
                <div
                  key={benefit}
                  className="flex items-start gap-3 rounded-xl border border-border/40 bg-muted/20 p-3"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 text-primary" />
                  <span>{benefit}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          {service.techniques && service.techniques.length > 0 && (
            <Card className="border-border/40 bg-background/70">
              <CardHeader>
                <CardTitle className="text-base">Techniques used</CardTitle>
                <CardDescription>
                  Signature artistry methods applied during this appointment.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-muted-foreground">
                <ul className="space-y-1">
                  {service.techniques.map((technique) => (
                    <li key={technique} className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-primary" />
                      <span>{technique}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};
