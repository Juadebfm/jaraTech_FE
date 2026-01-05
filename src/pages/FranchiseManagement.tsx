import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Building2,
  MapPinned,
  Users,
  ArrowUpRight,
  Target,
  BarChart3,
  Globe2,
} from "lucide-react";

const outlets = [
  {
    code: "TEJ-LKK",
    name: "Lekki Signature Lounge",
    manager: "Bisi Falola",
    performance: "+14%",
    bookings: "482",
    satisfaction: "4.8\u2605",
    notes: "Top-selling outlet for the 24K Glow series.",
  },
  {
    code: "TEJ-IKJ",
    name: "Ikeja Experience Center",
    manager: "Kunle Adewole",
    performance: "+8%",
    bookings: "365",
    satisfaction: "4.5\u2605",
    notes: "Strong corporate clientele, opportunity to extend opening hours.",
  },
  {
    code: "TEJ-VI",
    name: "Victoria Island Flagship",
    manager: "Adunni Okafor",
    performance: "+22%",
    bookings: "528",
    satisfaction: "4.9\u2605",
    notes: "Anchor location for bridal experiences and influencer events.",
  },
];

export default function FranchiseManagement() {
  return (
    <div className="space-y-6 animate-luxury-slideUp">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
            <Building2 className="h-8 w-8 text-primary" />
            Franchise Management
          </h1>
          <p className="text-muted-foreground mt-1 max-w-2xl">
            Orchestrate every TEJ outlet-from Lekki to Ikeja-with unified
            insights, territory growth plans, and brand compliance dashboards.
          </p>
        </div>
        <Button className="bg-gradient-hero text-primary-foreground shadow-elegant">
          Add new outlet
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="bg-gradient-card border-border/60 shadow-elegant">
          <CardHeader className="flex items-center justify-between">
            <CardTitle className="text-sm text-muted-foreground">
              System-wide occupancy
            </CardTitle>
            <Target className="h-5 w-5 text-primary" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold text-foreground">86%</p>
            <p className="text-sm text-muted-foreground">
              Peak utilization across active franchises this week.
            </p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-card border-border/60 shadow-elegant">
          <CardHeader className="flex items-center justify-between">
            <CardTitle className="text-sm text-muted-foreground">
              Revenue lift
            </CardTitle>
            <ArrowUpRight className="h-5 w-5 text-primary" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold text-foreground">
              {"\u20A6"}42.8M
            </p>
            <p className="text-sm text-muted-foreground">
              Monthly revenue across Lagos franchise network.
            </p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-card border-border/60 shadow-elegant">
          <CardHeader className="flex items-center justify-between">
            <CardTitle className="text-sm text-muted-foreground">
              Team strength
            </CardTitle>
            <Users className="h-5 w-5 text-primary" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold text-foreground">
              94 stylists
            </p>
            <p className="text-sm text-muted-foreground">
              Certified across colour, spa, hair therapy, and nails.
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-gradient-card border-border/60 shadow-elegant">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <MapPinned className="h-5 w-5 text-primary" />
            Outlet portfolio
          </CardTitle>
          <CardDescription>
            Audit brand health, performance, and local market priorities.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 lg:grid-cols-3">
          {outlets.map((outlet) => (
            <Card
              key={outlet.code}
              className="border-border/50 bg-background/70"
            >
              <CardContent className="space-y-3 p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">
                      {outlet.code}
                    </p>
                    <h3 className="text-lg font-semibold text-foreground">
                      {outlet.name}
                    </h3>
                  </div>
                  <Badge className="bg-primary/15 text-primary-foreground border-primary/25">
                    {outlet.performance}
                  </Badge>
                </div>
                <div className="space-y-1 text-sm text-muted-foreground">
                  <p className="flex items-center gap-1">
                    <span>Manager</span>
                    <span aria-hidden className="text-muted-foreground">
                      {"\u00B7"}
                    </span>
                    <span className="text-foreground font-medium">
                      {outlet.manager}
                    </span>
                  </p>
                  <p className="flex items-center gap-1">
                    <span>Monthly bookings</span>
                    <span aria-hidden className="text-muted-foreground">
                      {"\u00B7"}
                    </span>
                    <span className="text-foreground font-medium">
                      {outlet.bookings}
                    </span>
                  </p>
                  <p className="flex items-center gap-1">
                    <span>Guest satisfaction</span>
                    <span aria-hidden className="text-muted-foreground">
                      {"\u00B7"}
                    </span>
                    <span className="text-foreground font-medium">
                      {outlet.satisfaction}
                    </span>
                  </p>
                </div>
                <p className="text-sm text-muted-foreground">{outlet.notes}</p>
                <Button
                  variant="outline"
                  className="w-full border-primary/30 text-primary"
                >
                  View outlet playbook
                </Button>
              </CardContent>
            </Card>
          ))}
        </CardContent>
      </Card>

      <Card className="bg-gradient-card border-border/60 shadow-elegant">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <BarChart3 className="h-5 w-5 text-primary" />
            Growth roadmap
          </CardTitle>
          <CardDescription>
            Align territory expansion, training cadences, and capital
            investments across the TEJ collective.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          <Card className="border-border/50 bg-background/70">
            <CardContent className="p-4 space-y-2">
              <h3 className="text-sm font-semibold text-foreground">
                Lekki 2.0
              </h3>
              <p className="text-sm text-muted-foreground">
                Introduce a dedicated bridal user floor and boost product
                retail space by 22%.
              </p>
            </CardContent>
          </Card>
          <Card className="border-border/50 bg-background/70">
            <CardContent className="p-4 space-y-2">
              <h3 className="text-sm font-semibold text-foreground">
                Ikeja express lounge
              </h3>
              <p className="text-sm text-muted-foreground">
                Pilot express manicure stations for corporate guests with
                30-minute service guarantees.
              </p>
            </CardContent>
          </Card>
          <Card className="border-border/50 bg-background/70">
            <CardContent className="p-4 space-y-2">
              <h3 className="text-sm font-semibold text-foreground">
                Abuja market study
              </h3>
              <p className="text-sm text-muted-foreground">
                Evaluate diplomatic quarter demand, flag potential franchise
                partners, and model ROI.
              </p>
            </CardContent>
          </Card>
        </CardContent>
      </Card>

      <Card className="bg-gradient-card border-border/60 shadow-elegant">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Globe2 className="h-5 w-5 text-primary" />
            Compliance & brand standards
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          <Card className="border-border/50 bg-background/70">
            <CardContent className="p-4 space-y-2">
              <h3 className="text-sm font-semibold text-foreground">
                Experience standards
              </h3>
              <p className="text-sm text-muted-foreground">
                Ensure every outlet delivers the champagne welcome and scented
                towel ceremony.
              </p>
            </CardContent>
          </Card>
          <Card className="border-border/50 bg-background/70">
            <CardContent className="p-4 space-y-2">
              <h3 className="text-sm font-semibold text-foreground">
                Talent certification
              </h3>
              <p className="text-sm text-muted-foreground">
                Track stylist certification renewals and masterclass
                participation.
              </p>
            </CardContent>
          </Card>
          <Card className="border-border/50 bg-background/70">
            <CardContent className="p-4 space-y-2">
              <h3 className="text-sm font-semibold text-foreground">
                Brand storytelling
              </h3>
              <p className="text-sm text-muted-foreground">
                Align seasonal campaigns and social media assets with central
                creative direction.
              </p>
            </CardContent>
          </Card>
        </CardContent>
      </Card>
    </div>
  );
}

