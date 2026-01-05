import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Menu, ShoppingBag, Search, ShoppingCart, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useEffect, useState } from "react";
import { SignedIn, SignedOut, UserButton, useUser } from "@clerk/clerk-react";
import { useStorefront } from "@/contexts/StorefrontContext";
import { cn } from "@/lib/utils";

const navigation = [
  { to: "/store", label: "Home", exact: true },
  { to: "/store/catalog", label: "Shop" },
  { to: "/store/booking-management", label: "Booking Management" },
  { to: "/store/cart", label: "Cart" },
];

export const StorefrontLayout = () => {
  const { bookingCount } = useStorefront();
  const hasBookingSelections = bookingCount > 0;
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const navigate = useNavigate();
  const bookingDestination = hasBookingSelections
    ? "/store/checkout"
    : "/store/catalog";
  const signInForBooking = `/store/sign-in?redirect=${encodeURIComponent(
    "/store/catalog"
  )}`;
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const { user } = useUser();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setSearchValue(params.get("search") ?? "");
  }, [location.search]);

  useEffect(() => {
    setMobileNavOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (mobileNavOpen) {
      const previous = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = previous;
      };
    }
    document.body.style.overflow = "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileNavOpen]);

  const handleSearchSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = searchValue.trim();
    const params = new URLSearchParams();
    if (trimmed.length > 0) {
      params.set("search", trimmed);
    }
    navigate(
      `/store/catalog${params.toString() ? `?${params.toString()}` : ""}`
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-background/80 text-foreground">
      <header
        className={cn(
          "sticky top-0 z-30 border-b transition-colors duration-300",
          "backdrop-blur supports-[backdrop-filter]:backdrop-blur",
          scrolled ? "border-primary/20" : "border-border/40"
        )}
        style={{
          backgroundColor: scrolled
            ? "hsla(var(--primary) / 0.16)"
            : "transparent",
          WebkitBackdropFilter: scrolled
            ? "saturate(125%) blur(10px)"
            : undefined,
          backdropFilter: scrolled ? "saturate(125%) blur(10px)" : undefined,
        }}
      >
        <div className="mx-auto flex h-24 w-full items-center justify-between px-6 md:px-10 lg:px-20">
          <NavLink
            to="/store"
            className="flex items-center gap-3 sm:gap-4"
            aria-label="The TEJ Experience Salon Boutique home"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/15 text-primary">
              <ShoppingBag className="h-6 w-6" />
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-semibold uppercase tracking-[0.25em] text-foreground sm:hidden">
                TEJ
              </span>
              <div className="hidden sm:block">
                <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">
                  The TEJ Experience
                </p>
                <p className="text-lg font-semibold text-foreground">
                  Salon Boutique
                </p>
              </div>
            </div>
          </NavLink>
          <nav className="hidden items-center gap-6 text-sm font-medium sm:flex">
            {navigation.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  cn(
                    "transition-colors hover:text-primary",
                    (isActive ||
                      (link.exact && location.pathname === link.to)) &&
                      "text-primary"
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-3 sm:gap-4">
            <form
              className="relative hidden sm:flex items-center"
              onSubmit={handleSearchSubmit}
            >
              <Search className="pointer-events-none absolute left-4 h-4 w-4 text-muted-foreground/80" />
              <Input
                type="search"
                value={searchValue}
                onChange={(event) => setSearchValue(event.target.value)}
                placeholder="Search treatments"
                className="h-12 w-72 rounded-full border border-border/50 bg-background/80 pl-11 pr-4 text-sm shadow-sm focus-visible:ring-0 focus-visible:ring-offset-0"
              />
            </form>
            <SignedIn>
              <Button
                asChild
                className="hidden md:inline-flex h-12 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90"
              >
                <NavLink to={bookingDestination}>
                  {hasBookingSelections
                    ? "Book appointment"
                    : "Book an appointment"}
                </NavLink>
              </Button>
            </SignedIn>
            <SignedOut>
              <Button
                asChild
                className="hidden md:inline-flex h-12 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90"
              >
                <NavLink to={signInForBooking}>Book an appointment</NavLink>
              </Button>
            </SignedOut>
            <Button
              asChild
              variant="outline"
              className="relative flex h-12 w-12 items-center justify-center rounded-full border-primary/40 bg-primary/10 text-primary hover:bg-primary/20 hover:text-primary-foreground"
            >
              <NavLink
                to="/store/cart"
                aria-label="View cart"
                className="relative flex h-full w-full items-center justify-center"
              >
                <ShoppingCart className="h-5 w-5" aria-hidden />
                {bookingCount > 0 && (
                  <span className="absolute -top-1 -right-2 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                    {bookingCount}
                  </span>
                )}
              </NavLink>
            </Button>
            <SignedIn>
              <div className="hidden md:flex">
                <UserButton
                  afterSignOutUrl="/store"
                  appearance={{
                    elements: {
                      avatarBox: "h-10 w-10",
                    },
                  }}
                />
              </div>
            </SignedIn>
            <SignedOut>
              <div className="hidden md:flex">
                <Button
                  asChild
                  variant="ghost"
                  className="h-10 items-center rounded-full px-4 text-sm font-semibold text-primary hover:text-primary-foreground"
                >
                  <NavLink to="/store/sign-in">Sign in</NavLink>
                </Button>
              </div>
            </SignedOut>
            <Button
              type="button"
              variant="outline"
              className="flex h-12 w-12 items-center justify-center rounded-full border-border/60 bg-background text-foreground shadow-sm hover:bg-background md:hidden"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open menu"
              aria-expanded={mobileNavOpen}
            >
              <Menu className="h-5 w-5" aria-hidden />
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full px-6 md:px-10 lg:px-20">
        <Outlet />
      </main>

      <footer className="border-t border-border/40 bg-background/70">
        <div className="mx-auto flex w-full flex-col gap-8 px-6 md:px-10 lg:px-20 py-12 md:flex-row md:justify-between">
          <div className="max-w-sm space-y-3">
            <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
              The TEJ Experience
            </p>
            <p className="text-2xl font-semibold">
              Luxury salon treatments crafted for Lagos tastemakers.
            </p>
            <p className="text-sm text-muted-foreground">
              Visit our flagship lounges or enjoy concierge delivery across
              Lekki, Victoria Island, and Ikeja.
            </p>
          </div>
          <div className="grid gap-6 text-sm text-muted-foreground md:grid-cols-2">
            <div>
              <p className="mb-3 text-xs uppercase tracking-[0.2em] text-foreground">
                Concierge
              </p>
              <ul className="space-y-2">
                <li>Lekki: +234 802 000 4000</li>
                <li>Victoria Island: +234 803 777 8800</li>
                <li>Ikeja: +234 809 555 1200</li>
              </ul>
            </div>
            <div>
              <p className="mb-3 text-xs uppercase tracking-[0.2em] text-foreground">
                Stay in the glow
              </p>
              <p className="text-sm text-muted-foreground">
                Receive launch previews and atelier invites.
              </p>
              <form className="mt-3 flex gap-2">
                <Input
                  type="email"
                  placeholder="Email address"
                  className="bg-background/60"
                />
                <Button
                  type="submit"
                  className="bg-primary text-primary-foreground"
                >
                  Join
                </Button>
              </form>
            </div>
          </div>
        </div>
      </footer>

      <div
        className={cn(
          "fixed inset-0 z-40 overflow-hidden bg-background/60 backdrop-blur-sm transition-opacity duration-300 md:hidden",
          mobileNavOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        )}
        onClick={() => setMobileNavOpen(false)}
        aria-hidden
      />
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-80 max-w-[calc(100%-3rem)] flex-col overflow-hidden bg-background px-6 py-6 shadow-2xl transition-transform duration-300 md:hidden",
          mobileNavOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex items-center justify-between">
          <NavLink
            to="/store"
            className="flex items-center gap-3"
            onClick={() => setMobileNavOpen(false)}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/15 text-primary">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
                The TEJ Experience
              </p>
              <p className="text-base font-semibold text-foreground">
                Salon Boutique
              </p>
            </div>
          </NavLink>
          <Button
            type="button"
            variant="ghost"
            className="h-10 w-10 rounded-full text-muted-foreground hover:text-foreground"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Close menu"
          >
            <X className="h-6 w-6" aria-hidden />
          </Button>
        </div>
        <div className="mt-6 space-y-6 overflow-y-auto overflow-x-hidden pb-6">
          <SignedIn>
            <div className="rounded-2xl border border-border/40 bg-background/70 p-3 shadow-sm">
              <div className="flex flex-col gap-2">
                <UserButton
                  afterSignOutUrl="/store"
                  appearance={{
                    elements: {
                      rootBox: "m-0 p-0",
                      userButtonBox: "m-0 p-0",
                      userButtonTrigger: "m-0 p-0",
                      avatarBox: "h-14 w-14", // 56px avatar
                    },
                  }}
                />
                <div className="min-w-0 space-y-0.5">
                  <p className="break-words text-sm font-semibold leading-tight text-foreground">
                    {user?.fullName || user?.username || "Account"}
                  </p>
                  <p className="break-words text-xs leading-snug text-muted-foreground">
                    {user?.primaryEmailAddress?.emailAddress ?? "Signed in"}
                  </p>
                  <Button
                    asChild
                    variant="link"
                    className="h-auto p-0 text-xs font-semibold text-primary"
                    onClick={() => setMobileNavOpen(false)}
                  >
                    <NavLink to="/store/profile">View profile</NavLink>
                  </Button>
                </div>
              </div>
            </div>
          </SignedIn>

          <SignedOut>
            <div className="space-y-3 rounded-2xl border border-border/40 bg-background/70 p-4 shadow-sm">
              <p className="text-sm font-semibold text-foreground">
                Welcome to TEJ Experience
              </p>
              <p className="text-xs text-muted-foreground">
                Sign in to access your bookings, rewards, and concierge delivery
                updates.
              </p>
              <Button
                asChild
                className="w-full bg-primary text-primary-foreground"
                onClick={() => setMobileNavOpen(false)}
              >
                <NavLink to="/store/sign-in">Sign in</NavLink>
              </Button>
              <Button
                asChild
                variant="outline"
                className="w-full"
                onClick={() => setMobileNavOpen(false)}
              >
                <NavLink to="/store/sign-up">Create account</NavLink>
              </Button>
            </div>
          </SignedOut>

          <nav className="space-y-2">
            {navigation.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  cn(
                    "flex items-center justify-between rounded-xl border border-transparent px-4 py-3 text-sm font-medium transition-colors",
                    isActive
                      ? "border-primary/30 bg-primary/10 text-primary"
                      : "text-muted-foreground hover:border-border/60 hover:bg-background/70 hover:text-foreground"
                  )
                }
                onClick={() => setMobileNavOpen(false)}
              >
                <span>{link.label}</span>
                <span className="text-xs uppercase tracking-[0.2em]">
                  {link.to.replace("/store/", "") || "Home"}
                </span>
              </NavLink>
            ))}
          </nav>

          <div className="space-y-3">
            <Button
              asChild
              className="w-full bg-primary text-primary-foreground"
              onClick={() => setMobileNavOpen(false)}
            >
              <NavLink
                to={hasBookingSelections ? "/store/checkout" : "/store/catalog"}
              >
                {hasBookingSelections
                  ? "Book appointment"
                  : "Book an appointment"}
              </NavLink>
            </Button>
            <Button
              asChild
              variant="outline"
              className="w-full"
              onClick={() => setMobileNavOpen(false)}
            >
              <NavLink to="/store/cart">
                View booking bag ({bookingCount})
              </NavLink>
            </Button>
          </div>
        </div>
      </aside>
    </div>
  );
};
