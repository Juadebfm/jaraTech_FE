import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import {
  FileSpreadsheet,
  Calculator,
  ShieldCheck,
  ReceiptText,
  PiggyBank,
  CheckCircle2,
} from "lucide-react";
import { ChartContainer } from "@/components/ui/chart";
import { formatCurrency } from "@/lib/utils";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const financialSnapshots = [
  {
    label: "Payables",
    value: 8_600_000,
    note: "Vendor invoices due in the next 7 days",
  },
  {
    label: "Payroll ready",
    value: 4_200_000,
    note: "Covers stylists, user, and spa alchemists",
  },
  {
    label: "Inventory valuation",
    value: 23_900_000,
    note: "Luxury stock across Lekki, Ikeja, and VI",
  },
];

function AdminPage() {
  const revenueData = [
    { month: "Jan", value: 420000 },
    { month: "Feb", value: 520000 },
    { month: "Mar", value: 610000 },
    { month: "Apr", value: 730000 },
    { month: "May", value: 690000 },
    { month: "Jun", value: 760000 },
    { month: "Jul", value: 810000 },
    { month: "Aug", value: 840000 },
  ];

  return (
    <div className="space-y-6 animate-luxury-slideUp">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
            <FileSpreadsheet className="h-8 w-8 text-primary" />
            Admin Access
          </h1>
          <p className="text-muted-foreground mt-1 max-w-2xl">
            Deliver accurate accounting, payroll, inventory governance, and
            executive reporting without leaving the TEJ console.
          </p>
        </div>
        <Button className="bg-gradient-hero text-primary-foreground shadow-elegant">
          Close month-end books
        </Button>
      </div>

      <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card className="bg-gradient-card border-border/60 shadow-elegant">
            <CardHeader>
              <CardTitle className="text-lg">Revenue trend</CardTitle>
              <CardDescription>Monthly revenue (NGN)</CardDescription>
            </CardHeader>
            <CardContent className="h-56 md:h-72 lg:h-80">
              <ChartContainer
                id="admin-revenue"
                config={{ revenue: { color: "hsl(var(--primary))" } }}
                className="h-full"
              >
                <AreaChart
                  data={revenueData}
                  margin={{ top: 10, right: 20, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="0%"
                        // use token-based hsla so the gradient follows theme tokens
                        stopColor={`hsla(var(--sidebar-border) / 0.28)`}
                      />
                      <stop
                        offset="100%"
                        stopColor={`hsla(var(--sidebar-border) / 0.05)`}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.06} />
                  <XAxis
                    dataKey="month"
                    tick={{ fill: "var(--muted-foreground)" }}
                  />
                  <YAxis
                    tickFormatter={(v) => `${(v / 1000).toLocaleString()}k`}
                    tick={{ fill: "var(--muted-foreground)" }}
                  />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke="hsl(var(--primary))"
                    fill="url(#grad)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-1 flex flex-col gap-4">
          {financialSnapshots.map((snap) => (
            <Card
              key={snap.label}
              className="bg-gradient-card border-border/60 shadow-elegant"
            >
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-muted-foreground">
                  {snap.label}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-semibold text-foreground">
                  {formatCurrency(snap.value, {
                    notation: "compact",
                    maximumFractionDigits: 1,
                  })}
                </p>
                <p className="text-sm text-muted-foreground">{snap.note}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <Card className="bg-gradient-card border-border/60 shadow-elegant">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Calculator className="h-5 w-5 text-primary" />
            Finance control room
          </CardTitle>
          <CardDescription>
            Approve payouts, review expense claims, and sync general ledger
            exports.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 lg:grid-cols-3">
          <Card className="border-border/50 bg-background/70">
            <CardContent className="p-4 space-y-2">
              <h3 className="text-sm font-semibold text-foreground">
                Payroll approvals
              </h3>
              <p className="text-sm text-muted-foreground">
                Stylists bonuses and incentive plans auto-calc from bookings and
                product upsells.
              </p>
              <Button
                size="sm"
                variant="outline"
                className="border-primary/30 text-primary"
              >
                Review payroll
              </Button>
            </CardContent>
          </Card>
          <Card className="border-border/50 bg-background/70">
            <CardContent className="p-4 space-y-2">
              <h3 className="text-sm font-semibold text-foreground">
                Inventory ledger sync
              </h3>
              <p className="text-sm text-muted-foreground">
                Map product movements from Product Purchases to finance using
                weighted average costing.
              </p>
              <Button
                size="sm"
                className="bg-gradient-hero text-primary-foreground"
              >
                Export ledger
              </Button>
            </CardContent>
          </Card>
          <Card className="border-border/50 bg-background/70">
            <CardContent className="p-4 space-y-2">
              <h3 className="text-sm font-semibold text-foreground">
                Executive summaries
              </h3>
              <p className="text-sm text-muted-foreground">
                Generate board-ready snapshots featuring bookings, revenues, and
                loyalty metrics.
              </p>
              <Button
                size="sm"
                variant="outline"
                className="border-primary/30 text-primary"
              >
                Schedule report
              </Button>
            </CardContent>
          </Card>
        </CardContent>
      </Card>

      <Card className="bg-gradient-card border-border/60 shadow-elegant">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <ReceiptText className="h-5 w-5 text-primary" />
            Compliance center
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <Card className="border-border/50 bg-background/70">
            <CardContent className="p-4 space-y-2">
              <h3 className="text-sm font-semibold text-foreground">
                Audit log
              </h3>
              <p className="text-sm text-muted-foreground">
                Trace every update across bookings, payments, and franchise
                operations with user context.
              </p>
              <Button
                size="sm"
                variant="outline"
                className="border-primary/30 text-primary"
              >
                View history
              </Button>
            </CardContent>
          </Card>
          <Card className="border-border/50 bg-background/70">
            <CardContent className="p-4 space-y-2">
              <h3 className="text-sm font-semibold text-foreground">
                Policy center
              </h3>
              <p className="text-sm text-muted-foreground">
                Centralize SOPs, HR guidelines, and brand governance for
                franchises.
              </p>
              <Button
                size="sm"
                className="bg-gradient-hero text-primary-foreground"
              >
                Publish update
              </Button>
            </CardContent>
          </Card>
        </CardContent>
      </Card>

      <Card className="bg-gradient-card border-border/60 shadow-elegant">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <PiggyBank className="h-5 w-5 text-primary" />
            Cash flow notes
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Textarea
            placeholder="Document key finance decisions, risk watch items, or board follow-ups"
            className="bg-background/60 min-h-[160px]"
          />
          <div className="flex items-center justify-end gap-3">
            <Button
              variant="outline"
              className="border-primary/30 text-primary"
            >
              Share with CFO
            </Button>
            <Button className="bg-gradient-hero text-primary-foreground">
              Mark as reviewed
            </Button>
          </div>
        </CardContent>
      </Card>

      <Separator className="bg-border/60" />
      <div className="flex items-center gap-3 text-sm text-success">
        <CheckCircle2 className="h-4 w-4" />
        Automated backups run hourly and archive to redundant storage in Lagos &
        London.
      </div>
    </div>
  );
}

export default AdminPage;

