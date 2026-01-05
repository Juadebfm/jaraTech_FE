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
import { Input } from "@/components/ui/input";
import {
  CreditCard,
  ShieldCheck,
  RefreshCw,
  Wallet,
  Zap,
  AlertTriangle,
  History,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";

const paymentStats = [
  {
    label: "Processed today",
    value: 5_200_000,
    formatOptions: { notation: "compact", maximumFractionDigits: 1 },
    description: "Across POS, transfers, and virtual terminals.",
  },
  {
    label: "Success rate",
    value: "97.4%",
    description: "Confirmed settlements via secure partners.",
  },
  {
    label: "Chargebacks",
    value: "0",
    description: "Active dispute prevention holding strong.",
  },
];

const settlementRuns = [
  {
    batch: "STL-2025-09-26-A",
    amount: 2_480_000,
    method: "Paystack",
    status: "Completed",
    eta: "Settled",
  },
  {
    batch: "STL-2025-09-26-B",
    amount: 1_330_000,
    method: "Flutterwave",
    status: "Processing",
    eta: "In 2 hrs",
  },
  {
    batch: "STL-2025-09-25-C",
    amount: 918_500,
    method: "Bank Transfer",
    status: "Pending",
    eta: "Requires attention",
  },
];

export default function PaymentProcessing() {
  return (
    <div className="space-y-6 animate-luxury-slideUp">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
            <CreditCard className="h-8 w-8 text-primary" />
            Payment Processing
          </h1>
          <p className="text-muted-foreground mt-1 max-w-2xl">
            Integrate secure collection for bookings, product purchases, and
            memberships while giving finance total visibility into settlements
            and risk.
          </p>
        </div>
        <Button className="bg-gradient-hero text-primary-foreground shadow-elegant">
          Generate payment link
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {paymentStats.map((stat) => {
          const displayValue =
            typeof stat.value === "number"
              ? formatCurrency(
                  stat.value,
                  stat.formatOptions as Intl.NumberFormatOptions
                )
              : stat.value;

          return (
            <Card
              key={stat.label}
              className="bg-gradient-card border-border/60 shadow-elegant"
            >
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-muted-foreground">
                  {stat.label}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-semibold text-foreground">
                  {displayValue}
                </p>
                <p className="text-sm text-muted-foreground">
                  {stat.description}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card className="bg-gradient-card border-border/60 shadow-elegant">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <ShieldCheck className="h-5 w-5 text-primary" />
            Trusted rails
          </CardTitle>
          <CardDescription>
            Blend multiple processors for redundancy and speed without losing
            control.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 lg:grid-cols-3">
          <Card className="border-border/50 bg-background/70">
            <CardContent className="p-4 space-y-2">
              <h3 className="text-sm font-semibold text-foreground">
                Card & transfer orchestration
              </h3>
              <p className="text-sm text-muted-foreground">
                Automatically route high-value payments through the most
                reliable channel in real time.
              </p>
            </CardContent>
          </Card>
          <Card className="border-border/50 bg-background/70">
            <CardContent className="p-4 space-y-2">
              <h3 className="text-sm font-semibold text-foreground">
                PCI-compliant vault
              </h3>
              <p className="text-sm text-muted-foreground">
                Store guest cards securely for repeat visits with tokenized
                authorization.
              </p>
            </CardContent>
          </Card>
          <Card className="border-border/50 bg-background/70">
            <CardContent className="p-4 space-y-2">
              <h3 className="text-sm font-semibold text-foreground">
                Automated reconciliations
              </h3>
              <p className="text-sm text-muted-foreground">
                Sync payout batches to admin access for finance approvals in
                seconds.
              </p>
            </CardContent>
          </Card>
        </CardContent>
      </Card>

      <Card className="bg-gradient-card border-border/60 shadow-elegant">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Wallet className="h-5 w-5 text-primary" />
            Settlement tracker
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {settlementRuns.map((run) => (
            <Card key={run.batch} className="border-border/50 bg-background/70">
              <CardContent className="grid gap-3 p-5 sm:grid-cols-4">
                <div>
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">
                    Batch
                  </p>
                  <p className="text-sm font-semibold text-foreground">
                    {run.batch}
                  </p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">
                    Amount
                  </p>
                  <p className="text-sm font-semibold text-foreground">
                    {formatCurrency(run.amount)}
                  </p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">
                    Method
                  </p>
                  <p className="text-sm font-semibold text-foreground">
                    {run.method}
                  </p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">
                    Status
                  </p>
                  <Badge
                    className={
                      run.status === "Completed"
                        ? "bg-success/15 text-success border-success/30"
                        : run.status === "Processing"
                        ? "bg-primary/15 text-primary-foreground border-primary/30"
                        : "bg-destructive/15 text-destructive border-destructive/30"
                    }
                  >
                    <span>{run.status}</span>
                    <span className="px-1 text-xs text-current/70">
                      {"\u2022"}
                    </span>
                    <span>{run.eta}</span>
                  </Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </CardContent>
      </Card>

      <Card className="bg-gradient-card border-border/60 shadow-elegant">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <RefreshCw className="h-5 w-5 text-primary" />
            Refund & dispute center
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Input
              placeholder="Search receipt, phone number, or reference"
              className="bg-background/60"
            />
            <Button
              variant="outline"
              className="border-primary/30 text-primary"
            >
              <History className="mr-2 h-4 w-4" />
              View audit log
            </Button>
          </div>
          <Card className="border-border/50 bg-background/70">
            <CardContent className="p-5 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    Invoice #INV-728912
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Issued to Sarah B. • POS Lekki
                  </p>
                </div>
                <Badge className="bg-destructive/15 text-destructive border-destructive/30">
                  Pending action
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                Card was declined during add-on purchase. Team needs to retry
                via secure card-on-file token or send payment link.
              </p>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  className="bg-gradient-hero text-primary-foreground"
                >
                  Retry capture
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="border-destructive/30 text-destructive"
                >
                  Issue refund
                </Button>
              </div>
            </CardContent>
          </Card>
          <Separator className="bg-border/60" />
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <AlertTriangle className="h-4 w-4 text-destructive" />
            Fraud alerts automatically pause linked payment methods and notify
            Admin Access for review.
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
