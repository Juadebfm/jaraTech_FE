import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { LineChart, Compass, BarChart2, Map, Lightbulb, FilePieChart, Layers } from "lucide-react";

const scenarios = [
  {
    title: "Lekki Mega Lounge",
    investment: "\u20A6145M",
    payback: "18 months",
    highlight: "Upscale bridal suites & augmented retail wing",
  },
  {
    title: "Ikeja Corporate Hub",
    investment: "\u20A696M",
    payback: "15 months",
    highlight: "Express grooming pods for business travelers",
  },
  {
    title: "Abuja Diplomatic Studio",
    investment: "\u20A6178M",
    payback: "21 months",
    highlight: "Spa experiences tailored to embassy clientele",
  },
];

export default function ExpansionPlanning() {
  return (
    <div className="space-y-6 animate-luxury-slideUp">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
            <LineChart className="h-8 w-8 text-primary" />
            Expansion Planning
          </h1>
          <p className="text-muted-foreground mt-1 max-w-2xl">
            Translate service demand, guest feedback, and franchise performance into data-backed decisions that propel
            TEJ into new cities and markets.
          </p>
        </div>
        <Button className="bg-gradient-hero text-primary-foreground shadow-elegant">
          Export strategy deck
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="bg-gradient-card border-border/60 shadow-elegant">
          <CardHeader className="flex items-center justify-between">
            <CardTitle className="text-sm text-muted-foreground">Target growth</CardTitle>
            <Compass className="h-5 w-5 text-primary" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold text-foreground">+3 new cities</p>
            <p className="text-sm text-muted-foreground">Pipeline for FY 2026 rollout.</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-card border-border/60 shadow-elegant">
          <CardHeader className="flex items-center justify-between">
            <CardTitle className="text-sm text-muted-foreground">Projected ARR</CardTitle>
            <BarChart2 className="h-5 w-5 text-primary" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold text-foreground">{"\u20A6"}1.3B</p>
            <p className="text-sm text-muted-foreground">If expansion scenarios hit planned cadence.</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-card border-border/60 shadow-elegant">
          <CardHeader className="flex items-center justify-between">
            <CardTitle className="text-sm text-muted-foreground">Capital readiness</CardTitle>
            <Layers className="h-5 w-5 text-primary" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold text-foreground">68%</p>
            <p className="text-sm text-muted-foreground">Funding lined up via strategic partners.</p>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-gradient-card border-border/60 shadow-elegant">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Map className="h-5 w-5 text-primary" />
            Scenario landscape
          </CardTitle>
          <CardDescription>Model demand, cost, and time-to-launch for upcoming TEJ experiences.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 lg:grid-cols-3">
          {scenarios.map((scenario) => (
            <Card key={scenario.title} className="border-border/50 bg-background/70">
              <CardContent className="space-y-3 p-5">
                <h3 className="text-lg font-semibold text-foreground">{scenario.title}</h3>
                <div className="space-y-1 text-sm text-muted-foreground">
                  <p className="flex items-center gap-1">
                    <span>Initial investment</span>
                    <span aria-hidden className="text-muted-foreground">{"\u00B7"}</span>
                    <span className="text-foreground font-medium">{scenario.investment}</span>
                  </p>
                  <p className="flex items-center gap-1">
                    <span>Payback period</span>
                    <span aria-hidden className="text-muted-foreground">{"\u00B7"}</span>
                    <span className="text-foreground font-medium">{scenario.payback}</span>
                  </p>
                </div>
                <p className="text-sm text-muted-foreground">{scenario.highlight}</p>
                <Button variant="outline" className="w-full border-primary/30 text-primary">
                  View pro forma
                </Button>
              </CardContent>
            </Card>
          ))}
        </CardContent>
      </Card>

      <Card className="bg-gradient-card border-border/60 shadow-elegant">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <FilePieChart className="h-5 w-5 text-primary" />
            Partner briefings
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <Card className="border-border/50 bg-background/70">
            <CardContent className="p-4 space-y-2">
              <h3 className="text-sm font-semibold text-foreground">Investor snapshot</h3>
              <p className="text-sm text-muted-foreground">
                Share the TEJ expansion thesis, growth milestones, and expected returns with stakeholders.
              </p>
              <Button size="sm" variant="outline" className="border-primary/30 text-primary">
                Download memo
              </Button>
            </CardContent>
          </Card>
          <Card className="border-border/50 bg-background/70">
            <CardContent className="p-4 space-y-2">
              <h3 className="text-sm font-semibold text-foreground">Talent requirements</h3>
              <p className="text-sm text-muted-foreground">
                Forecast stylists, aestheticians, and user hires needed to open each location flawlessly.
              </p>
              <Button size="sm" className="bg-gradient-hero text-primary-foreground">
                Share with HR
              </Button>
            </CardContent>
          </Card>
        </CardContent>
      </Card>

      <Card className="bg-gradient-card border-border/60 shadow-elegant">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Lightbulb className="h-5 w-5 text-primary" />
            Strategic notes
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Textarea
            placeholder="Capture board decisions, market intel, or partnership leads"
            className="bg-background/60 min-h-[160px]"
          />
          <div className="flex items-center justify-end gap-3">
            <Input placeholder="Add collaborator email" className="bg-background/60 max-w-xs" />
            <Button className="bg-gradient-hero text-primary-foreground">Save briefing</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

