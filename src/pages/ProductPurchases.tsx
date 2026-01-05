import { useMemo } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  ShoppingBag,
  Search,
  Package,
  PlusCircle,
  TrendingUp,
  Truck,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";

const catalog = [
  {
    name: "Argan Renewal Hair Serum",
    sku: "TEJ-PRD-001",
    category: "Hair",
    price: 18_500,
    demand: "High",
  },
  {
    name: "24K Glow Body Oil",
    sku: "TEJ-PRD-014",
    category: "Body",
    price: 22_000,
    demand: "Medium",
  },
  {
    name: "Cocoa Shea Butter Balm",
    sku: "TEJ-PRD-033",
    category: "Skin",
    price: 14_200,
    demand: "Low",
  },
];

const stats = [
  {
    label: "Monthly Orders",
    value: "312",
    trend: "+18%",
  },
  {
    label: "Average Basket Size",
    value: 48_900,
    trend: "+6%",
    formatOptions: { maximumFractionDigits: 0 },
  },
  {
    label: "Fulfilment SLA",
    value: "94%",
    trend: "+3%",
  },
];

export default function ProductPurchases() {
  const topCategories = useMemo(
    () => [
      { name: "Hair", share: "42%" },
      { name: "Skin", share: "33%" },
      { name: "Nails", share: "15%" },
      { name: "Body", share: "10%" },
    ],
    []
  );

  return (
    <div className="space-y-6 animate-luxury-slideUp">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
            <ShoppingBag className="h-8 w-8 text-primary" />
            Product Purchases
          </h1>
          <p className="text-muted-foreground mt-1 max-w-2xl">
            Enable guests to browse TEJ branded hair, body, skin, and nail
            products, capture orders, and orchestrate fulfilment within one
            continuous flow.
          </p>
        </div>
        <Button className="bg-gradient-hero text-primary-foreground shadow-elegant">
          <PlusCircle className="mr-2 h-4 w-4" />
          Launch new collection
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {stats.map((stat) => {
          const displayValue =
            typeof stat.value === "number"
              ? formatCurrency(stat.value, stat.formatOptions)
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
              <CardContent className="flex items-baseline justify-between">
                <span className="text-2xl font-semibold text-foreground">
                  {displayValue}
                </span>
                <Badge className="bg-success/15 text-success border-success/30">
                  {stat.trend}
                </Badge>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card className="bg-gradient-card border-border/60 shadow-elegant">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Search className="h-5 w-5 text-primary" />
            Catalog Intelligence
          </CardTitle>
          <CardDescription>
            Monitor demand for TEJ signature products and fine-tune launch
            calendars.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Input
              placeholder="Search SKU, product, or collection"
              className="bg-background/60"
            />
            <Select defaultValue="all">
              <SelectTrigger className="bg-background/60">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All categories</SelectItem>
                <SelectItem value="hair">Hair</SelectItem>
                <SelectItem value="skin">Skin</SelectItem>
                <SelectItem value="body">Body</SelectItem>
                <SelectItem value="nails">Nails</SelectItem>
              </SelectContent>
            </Select>
            <Select defaultValue="in-stock">
              <SelectTrigger className="bg-background/60">
                <SelectValue placeholder="Availability" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="in-stock">In stock</SelectItem>
                <SelectItem value="back-order">Backorder</SelectItem>
                <SelectItem value="pre-order">Pre-order</SelectItem>
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              className="border-primary/30 text-primary"
            >
              <TrendingUp className="mr-2 h-4 w-4" />
              Forecast demand
            </Button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {catalog.map((item) => (
              <Card
                key={item.sku}
                className="border-border/60 bg-background/70"
              >
                <CardContent className="space-y-4 p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">
                        {item.sku}
                      </p>
                      <h3 className="text-lg font-semibold">{item.name}</h3>
                    </div>
                    <Badge
                      variant="outline"
                      className="border-primary/30 text-primary"
                    >
                      {item.category}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Retail price</span>
                    <span className="font-semibold text-foreground">
                      {formatCurrency(item.price)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Demand status</span>
                    <Badge className="bg-primary/15 text-primary-foreground border-primary/20">
                      {item.demand}
                    </Badge>
                  </div>
                  <Button className="w-full bg-gradient-hero text-primary-foreground">
                    <Package className="mr-2 h-4 w-4" />
                    Add to order pipeline
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="bg-gradient-card border-border/60 shadow-elegant">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Truck className="h-5 w-5 text-primary" />
            Supplier readiness
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {topCategories.map((cat) => (
            <Card key={cat.name} className="border-border/50 bg-background/70">
              <CardContent className="p-4 space-y-1">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                  Category share
                </p>
                <p className="text-lg font-semibold text-foreground">
                  {cat.name}
                </p>
                <p className="text-sm text-muted-foreground">
                  {cat.share} of revenue
                </p>
              </CardContent>
            </Card>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
