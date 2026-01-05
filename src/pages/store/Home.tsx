import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Sparkles, ArrowRight, ShieldCheck } from "lucide-react";
import { useStorefront } from "@/contexts/StorefrontContext";
import { formatCurrency } from "@/lib/utils";

export const StorefrontHome = () => {
  const { services, loading } = useStorefront();
  const navigate = useNavigate();
  const location = useLocation();
  const featuredServices = services
    .filter((service) => service.isFeatured)
    .slice(0, 3);
  const topPicks = services.slice(0, 6);
  const resolveImage = (src?: string | null) =>
    src && src.trim().length > 0 ? src : "/placeholder.svg";
  const handleNavigateToDetails = (serviceId: string) => {
    navigate(`/store/product/${serviceId}`, {
      state: {
        from: location.pathname,
      },
    });
  };

  return (
    <div className="mx-auto w-full space-y-16 px-6 md:px-10 lg:px-20 pb-20 pt-12">
      <section className="grid gap-10 lg:grid-cols-[1.2fr,0.8fr] lg:items-center">
        <div className="space-y-6">
          <Badge className="border border-primary/40 bg-primary/15 text-primary">
            Lagos Luxury Salon
          </Badge>
          <h1 className="text-4xl font-bold leading-tight sm:text-5xl">
            Crafted treatments for gleaming hair, luminous skin, and
            unforgettable arrivals.
          </h1>
          <p className="text-lg text-muted-foreground">
            At TEJ Experience, we specialise in precision hair styling,
            protective installs, custom wigs, fine-mesh ventilation, full wig
            restoration and, much more. Book a look that fits your life and
            turns every entrance into a moment.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild className="bg-primary text-primary-foreground">
              <NavLink to="/store/catalog">
                Book an appointment
                <ArrowRight className="ml-2 h-4 w-4" />
              </NavLink>
            </Button>
            <Button
              asChild
              variant="ghost"
              className="border border-primary/20 text-primary"
            >
              <NavLink to="/store/catalog?category=Hair Care">
                Browse Services
              </NavLink>
            </Button>
          </div>
          <div className="flex flex-wrap items-center gap-6 pt-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-primary" />
              <span>Authentic TEJ techniques and in-house standards</span>
            </div>
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              <span>Salon appointments available within 24 hours</span>
            </div>
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              <span>Transparent pricing and tailored aftercare</span>
            </div>
          </div>
        </div>
        <div className="relative">
          <div className="aspect-[4/5] overflow-hidden rounded-3xl border border-border/40 bg-gradient-to-br from-primary/10 via-background to-background shadow-2xl">
            <img
              src={resolveImage(
                "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1400&q=80"
              )}
              alt="Luxury hair care kit arranged on marble tray"
              className="h-full w-full object-cover"
              loading="lazy"
              onError={(e) => {
                const t = e.target as HTMLImageElement;
                t.onerror = null;
                t.src = "/placeholder.svg";
              }}
            />
          </div>
          <div className="absolute -bottom-6 -left-6 hidden w-56 rounded-3xl border border-border/50 bg-background/90 p-4 shadow-lg lg:block">
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
              CONCIERGE SERVICE
            </p>
            <p className="mt-2 text-sm font-semibold">
              Walk-ins welcome in Lekki, Ikoyi, Victoria Island, and Ikeja.
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              Real-time updates within a 24-hour window.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold">Featured services</h2>
            <p className="text-sm text-muted-foreground">
              Handpicked favourites our guests rebook the most.
            </p>
          </div>
          <Button asChild variant="ghost">
            <NavLink to="/store/catalog">
              View all
              <ArrowRight className="ml-2 h-4 w-4" />
            </NavLink>
          </Button>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {(loading ? new Array(3).fill(null) : featuredServices).map(
            (service, index) =>
              service ? (
                <Card
                  key={service.id}
                  className="group cursor-pointer border-border/50 bg-background/60 shadow-elegant transition hover:-translate-y-1 hover:shadow-luxury focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  onClick={() => handleNavigateToDetails(service.id)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      handleNavigateToDetails(service.id);
                    }
                  }}
                  tabIndex={0}
                  role="link"
                >
                  <CardContent className="space-y-4 p-5">
                    <div className="overflow-hidden rounded-2xl border border-border/40">
                      <img
                        src={resolveImage(service.image)}
                        alt={service.name}
                        className="h-56 w-full object-cover transition duration-700 group-hover:scale-105"
                        loading="lazy"
                        onError={(e) => {
                          const t = e.target as HTMLImageElement;
                          t.onerror = null;
                          t.src = "/placeholder.svg";
                        }}
                      />
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs uppercase tracking-[0.2em] text-muted-foreground">
                        <span>{service.category}</span>
                        <span>{service.rating.toFixed(1)} rating</span>
                      </div>
                      <h3 className="text-lg font-semibold text-foreground">
                        {service.name}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {service.tagline}
                      </p>
                      <p className="text-base font-semibold text-primary">
                        {formatCurrency(service.price)}
                      </p>
                    </div>
                    <Button asChild variant="outline" className="w-full">
                      <NavLink to={`/store/product/${service.id}`}>
                        View Services
                      </NavLink>
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <Card
                  key={`placeholder-${index}`}
                  className="border-border/40 bg-muted/30 shadow-none"
                >
                  <CardContent className="p-5">
                    <div className="h-56 animate-pulse rounded-2xl bg-muted" />
                    <div className="mt-4 space-y-2">
                      <div className="h-3 w-24 animate-pulse rounded-full bg-muted" />
                      <div className="h-5 w-3/4 animate-pulse rounded-full bg-muted" />
                      <div className="h-4 w-1/2 animate-pulse rounded-full bg-muted" />
                    </div>
                  </CardContent>
                </Card>
              )
          )}
        </div>
      </section>

      <section className="grid gap-6 rounded-3xl border border-border/30 bg-gradient-to-br from-primary/5 via-background to-background/80 p-3 lg:p-8 md:grid-cols-2">
        <div className="space-y-4">
          <h2 className="text-2xl font-semibold">Visit our flagship lounges</h2>
          <p className="text-sm text-muted-foreground">
            Experience TEJ services in Lekki, Victoria Island, and Ikeja. Every
            in-salon service includes a curated product journey tailored to your
            hair or skin goals.
          </p>
          <div className="grid gap-4 text-sm text-muted-foreground sm:grid-cols-2">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-foreground">
                Lagos Island
              </p>
              <p className="mt-1 font-medium text-foreground">
                Lekki Signature Lounge
              </p>
              <p>Luxury styling suites & atelier concierge.</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-foreground">
                Mainland
              </p>
              <p className="mt-1 font-medium text-foreground">
                Ikeja Experience Center
              </p>
              <p>Express grooming, business lounge, and events.</p>
            </div>
          </div>
        </div>
        <div className="rounded-2xl border border-primary/20 bg-background/70 p-3 lg:p-6 shadow-lg">
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
            Concierge notes
          </p>
          <ul className="mt-3 space-y-3 text-sm text-muted-foreground">
            <li>- Complimentary care tips after every appointment.</li>
            <li>- Pre-book maintenance to keep your look runway-ready.</li>
            <li>
              - Members enjoy priority scheduling and same-day bike delivery for
              wig drop-offs and returns within select districts.
            </li>
          </ul>
          <Button
            asChild
            className="mt-6 w-full bg-primary text-primary-foreground"
          >
            <NavLink to="/store/catalog">Start Browsing Services</NavLink>
          </Button>
        </div>
      </section>

      <section className="space-y-6">
        <div>
          <h2 className="text-2xl font-semibold">Latest picks</h2>
          <p className="text-sm text-muted-foreground">
            Curated weekly by our lead stylists.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3">
          {topPicks.map((service) => (
            <Card
              key={service.id}
              className="cursor-pointer border-border/40 bg-background/70 shadow-elegant transition hover:-translate-y-1 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              onClick={() => handleNavigateToDetails(service.id)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  handleNavigateToDetails(service.id);
                }
              }}
              tabIndex={0}
              role="link"
            >
              <CardContent className="p-4">
                <div className="overflow-hidden rounded-2xl border border-border/40">
                  <img
                    src={resolveImage(service.image)}
                    alt={service.name}
                    className="h-48 w-full object-cover"
                    loading="lazy"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.onerror = null;
                      target.src = "/placeholder.svg";
                    }}
                  />
                </div>
                <div className="space-y-1 pt-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                    {service.category}
                  </p>
                  <h3 className="text-base font-semibold text-foreground">
                    {service.name}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {service.tagline}
                  </p>
                  <div className="flex items-center justify-between pt-2">
                    <span className="text-sm font-semibold text-primary">
                      {formatCurrency(service.price)}
                    </span>
                    <Button asChild size="sm" variant="ghost">
                      <NavLink to={`/store/product/${service.id}`}>
                        View
                      </NavLink>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
};
