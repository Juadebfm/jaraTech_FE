import { useEffect, useMemo, useState } from "react";
import { NavLink, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Clock } from "lucide-react";
import { useStorefront } from "@/contexts/StorefrontContext";
import { cn, formatCurrency, formatDurationMinutes } from "@/lib/utils";

const sortOptions = [
  { value: "recommended", label: "Recommended" },
  { value: "price-low-high", label: "Price: Low to High" },
  { value: "price-high-low", label: "Price: High to Low" },
  { value: "name", label: "Alphabetical" },
];

export const StorefrontCatalog = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const queryCategory = searchParams.get("category");
  const querySearch = searchParams.get("search") ?? "";
  const [searchTerm, setSearchTerm] = useState(querySearch);
  const [activeCategory, setActiveCategory] = useState(queryCategory ?? "All");
  const [sortOrder, setSortOrder] = useState("recommended");
  const [focusedService, setFocusedService] = useState<string | null>(null);
  const { services, categories, addToBooking, loading } = useStorefront();

  useEffect(() => {
    setSearchTerm(querySearch);
  }, [querySearch]);

  const filteredServices = useMemo(() => {
    const categoryFilter =
      activeCategory === "All" ? undefined : activeCategory;
    const lowerSearch = searchTerm.toLowerCase();

    let collection = services.filter((service) => {
      const matchesCategory = categoryFilter
        ? service.category === categoryFilter
        : true;
      const matchesSearch =
        service.name.toLowerCase().includes(lowerSearch) ||
        service.tagline.toLowerCase().includes(lowerSearch) ||
        service.slug.toLowerCase().includes(lowerSearch) ||
        service.category.toLowerCase().includes(lowerSearch);
      return matchesCategory && matchesSearch;
    });

    switch (sortOrder) {
      case "price-low-high":
        collection = [...collection].sort((a, b) => a.price - b.price);
        break;
      case "price-high-low":
        collection = [...collection].sort((a, b) => b.price - a.price);
        break;
      case "name":
        collection = [...collection].sort((a, b) =>
          a.name.localeCompare(b.name)
        );
        break;
      default:
        collection = [...collection].sort(
          (a, b) => Number(b.isFeatured) - Number(a.isFeatured)
        );
        break;
    }

    return collection;
  }, [services, activeCategory, searchTerm, sortOrder]);
  const resolveImage = (src?: string | null) =>
    src && src.trim().length > 0 ? src : "/placeholder.svg";

  const updateSearchParam = (value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value.trim().length > 0) {
      params.set("search", value.trim());
    } else {
      params.delete("search");
    }
    setSearchParams(params, { replace: true });
  };

  const handleNavigateToDetails = (serviceId: string) => {
    navigate(`/store/product/${serviceId}`, {
      state: {
        from: `${location.pathname}${location.search}`,
      },
    });
  };

  return (
    <div className="mx-auto w-full space-y-12 px-4 sm:px-6 lg:px-8 xl:px-12 pb-16 pt-10">
      <header className="space-y-4">
        <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
          Service Menu
        </p>
        <h1 className="text-3xl font-semibold">Beauty saloon catalogue</h1>
        <p className="text-sm text-muted-foreground">
          Discover our hair, skin, nail, and wellness rituals. Filter by
          specialty, duration, or desired finish.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex w-full max-w-xl items-center gap-2 rounded-full border border-border/60 bg-background/60 px-4 py-2 text-sm text-muted-foreground">
            <Input
              type="search"
              value={searchTerm}
              onChange={(event) => {
                const value = event.target.value;
                setSearchTerm(value);
                updateSearchParam(value);
              }}
              placeholder="Search by service, technique, or keyword"
              className="border-none bg-transparent p-0 focus-visible:ring-0"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge
              onClick={() => setSortOrder("recommended")}
              variant={sortOrder === "recommended" ? "default" : "secondary"}
              className="cursor-pointer rounded-full px-3 py-1"
            >
              Recommended
            </Badge>
            {sortOptions
              .filter((option) => option.value !== "recommended")
              .map((option) => (
                <Badge
                  key={option.value}
                  onClick={() => setSortOrder(option.value)}
                  variant={sortOrder === option.value ? "default" : "secondary"}
                  className="cursor-pointer rounded-full px-3 py-1"
                >
                  {option.label}
                </Badge>
              ))}
          </div>
        </div>
      </header>

      <div className="space-y-6">
        <div className="flex flex-wrap gap-3">
          <Button
            variant={activeCategory === "All" ? "default" : "outline"}
            className={cn(
              "rounded-full border border-primary/20",
              activeCategory === "All" && "bg-primary text-primary-foreground"
            )}
            onClick={() => setActiveCategory("All")}
          >
            All treatments
          </Button>
          {categories.map((category) => (
            <Button
              key={category}
              variant={activeCategory === category ? "default" : "outline"}
              className={cn(
                "rounded-full border border-primary/10 bg-background/80",
                activeCategory === category &&
                  "bg-primary text-primary-foreground"
              )}
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </Button>
          ))}
        </div>

        <p className="text-sm text-muted-foreground">
          Showing {filteredServices.length}{" "}
          {filteredServices.length === 1 ? "service" : "services"}{" "}
          {activeCategory !== "All" && (
            <span>
              in{" "}
              <span className="font-medium text-foreground">
                {activeCategory}
              </span>
            </span>
          )}
        </p>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <Card
                key={`catalog-skeleton-${index}`}
                className="border-border/40 bg-muted/30"
              >
                <CardContent className="space-y-4 p-5">
                  <div className="h-56 animate-pulse rounded-2xl bg-muted" />
                  <div className="space-y-2">
                    <div className="h-3 w-24 animate-pulse rounded-full bg-muted" />
                    <div className="h-5 w-3/4 animate-pulse rounded-full bg-muted" />
                    <div className="h-4 w-1/2 animate-pulse rounded-full bg-muted" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredServices.length === 0 ? (
          <Card className="border-border/40 bg-muted/20">
            <CardContent className="space-y-3 p-10 text-center text-muted-foreground">
              <p className="text-lg font-semibold text-foreground">
                No services match your filters yet.
              </p>
              <p>
                Try a different keyword or browse all to explore the full TEJ
                Experience service menu.
              </p>
              <Button onClick={() => setActiveCategory("All")}>
                Reset filters
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredServices.map((service) => (
              <Card
                key={service.id}
                className="group cursor-pointer border-border/40 bg-background/60 shadow-elegant transition hover:-translate-y-1 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                onMouseEnter={() => setFocusedService(service.id)}
                onMouseLeave={() => setFocusedService(null)}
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
                        const target = e.target as HTMLImageElement;
                        target.onerror = null;
                        target.src = "/placeholder.svg";
                      }}
                    />
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs uppercase tracking-[0.2em] text-muted-foreground">
                      <span>{service.category}</span>
                      <span>{service.rating.toFixed(1)} rating</span>
                    </div>
                    <h3 className="text-lg font-semibold">{service.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      {service.tagline}
                    </p>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-base font-semibold text-primary">
                      {formatCurrency(service.price)}
                    </p>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={(event) => {
                          event.stopPropagation();
                          addToBooking(service.id, 1);
                        }}
                      >
                        Add to booking
                      </Button>
                      <Button asChild size="sm" variant="outline">
                        <NavLink
                          to={`/store/product/${service.id}`}
                          state={{
                            from: `${location.pathname}${location.search}`,
                          }}
                          onClick={(event) => event.stopPropagation()}
                        >
                          View
                        </NavLink>
                      </Button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs uppercase tracking-[0.2em] text-muted-foreground">
                    <span className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Clock className="h-3.5 w-3.5 text-primary" />
                      {formatDurationMinutes(service.durationMinutes)}
                    </span>
                    <span>{service.reviews} reviews</span>
                  </div>
                  {focusedService === service.id && (
                    <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4 text-xs text-muted-foreground">
                      {service.benefits[0]}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
