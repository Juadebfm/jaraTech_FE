import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  MessageSquare,
  Star,
  Sparkles,
  TrendingUp,
  ShieldCheck,
} from "lucide-react";

const latestFeedback = [
  {
    guest: "Ifunanya O.",
    rating: 5,
    service: "Luxury Scalp Therapy",
    summary: "Best service ever!",
    detail:
      "Chioma and the team made my birthday treatment magical. Please bring back the jasmine oil blend!",
    submitted: "12 minutes ago",
  },
  {
    guest: "Lola M.",
    rating: 4,
    service: "Glass Skin Facial",
    summary: "Loved the glow",
    detail:
      "I adore the results but the wait time was 15 minutes. Would love a quicker pre-check-in process.",
    submitted: "1 hour ago",
  },
  {
    guest: "Amara K.",
    rating: 3,
    service: "Express Mani-Pedi",
    summary: "Room for improvement",
    detail:
      "Friendly staff but card terminal was glitchy. A backup would help.",
    submitted: "Yesterday",
  },
];

const insightTiles = [
  {
    label: "NPS",
    value: "+64",
    icon: Sparkles,
    description: "Weekly Net Promoter Score across all channels",
  },
  {
    label: "5★ responses",
    value: "72%",
    icon: Star,
    description: "Guests rating their experience exceptional",
  },
  {
    label: "Resolved",
    value: "91%",
    icon: ShieldCheck,
    description: "Feedback tickets closed within 48 hours",
  },
];

export default function ReviewsFeedback() {
  const loyaltyBoosts = [
    "Surprise-and-delight upgrades convert 3★ guests to 5★ in two visits.",
    "Digital thank-you notes sent within 2 hours drive repeat bookings by 24%.",
    "Featuring user stories on Instagram doubles organic referral volume.",
  ];
  return (
    <div className="space-y-6 animate-luxury-slideUp">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
            <MessageSquare className="h-8 w-8 text-primary" />
            Reviews & Feedback
          </h1>
          <p className="text-muted-foreground mt-1 max-w-2xl">
            Capture qualitative insights, amplify rave reviews, and close the
            loop on service recovery across every TEJ touchpoint.
          </p>
        </div>
        <Button className="bg-gradient-hero text-primary-foreground shadow-elegant">
          Launch feedback campaign
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {insightTiles.map((tile) => (
          <Card
            key={tile.label}
            className="bg-gradient-card border-border/60 shadow-elegant"
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {tile.label}
              </CardTitle>
              <tile.icon className="h-5 w-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-semibold text-foreground">
                {tile.value}
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                {tile.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-gradient-card border-border/60 shadow-elegant">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <TrendingUp className="h-5 w-5 text-primary" />
            Experience pulse
          </CardTitle>
          <CardDescription>
            Track real-time sentiment trends and surface opportunities to
            surprise and delight.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-4">
            {latestFeedback.map((feedback) => (
              <Card
                key={feedback.guest}
                className="border-border/50 bg-background/70"
              >
                <CardContent className="space-y-3 p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {feedback.guest}
                      </p>
                      <p className="text-xs uppercase tracking-wide text-muted-foreground">
                        {feedback.service}
                      </p>
                    </div>
                    <Badge className="bg-primary/15 text-primary-foreground border-primary/30">
                      {"★".repeat(feedback.rating)}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {feedback.summary}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {feedback.detail}
                    </p>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {feedback.submitted}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="space-y-4">
            <Card className="border-border/50 bg-background/70">
              <CardHeader>
                <CardTitle className="text-base">Coach the team</CardTitle>
                <CardDescription>
                  Store actionable coaching points for stylists and front desk
                  legends.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  placeholder="Capture kudos, service recovery actions, or process changes"
                  className="bg-background/60 min-h-[160px]"
                />
                <div className="flex justify-end">
                  <Button className="bg-gradient-hero text-primary-foreground">
                    Log insight
                  </Button>
                </div>
              </CardContent>
            </Card>
            <Separator className="bg-border/60" />
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-foreground uppercase tracking-wide">
                Loyalty boosts
              </h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {loyaltyBoosts.map((boost) => (
                  <li key={boost} className="flex items-start gap-2">
                    <Sparkles className="mt-0.5 h-4 w-4 text-primary" />
                    <span>{boost}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
