import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { MessageCircle, SendHorizonal, Users2, Radio } from "lucide-react";

const conversations = [
  {
    id: "thread-001",
    guest: "Ifunanya O.",
    channel: "WhatsApp",
    status: "Awaiting stylist",
    lastMessage:
      "Hi team, can I upgrade tomorrow's booking to include the signature scalp massage?",
    timestamp: "3 minutes ago",
  },
  {
    id: "thread-002",
    guest: "Julius A.",
    channel: "Instagram DM",
    status: "Replied",
    lastMessage:
      "Thanks for the product list! Will drop by Lekki to pick up the Argan oil.",
    timestamp: "15 minutes ago",
  },
  {
    id: "thread-003",
    guest: "Sarah B.",
    channel: "SMS",
    status: "Escalated",
    lastMessage: "My payment link failed twice. Can someone call me?",
    timestamp: "43 minutes ago",
  },
];

export default function DirectMessaging() {
  return (
    <div className="space-y-6 animate-luxury-slideUp">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
            <MessageCircle className="h-8 w-8 text-primary" />
            Direct Messaging
          </h1>
          <p className="text-muted-foreground mt-1 max-w-2xl">
            Facilitate rich, real-time conversations between guests and salon
            talent across WhatsApp, Instagram, and SMS without leaving the TEJ
            command center.
          </p>
        </div>
        <Button className="bg-gradient-hero text-primary-foreground shadow-elegant">
          Compose broadcast
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="bg-gradient-card border-border/60 shadow-elegant">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">
              Live conversations
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-baseline justify-between">
            <span className="text-2xl font-semibold text-foreground">28</span>
            <Badge className="bg-success/15 text-success border-success/30">
              +6 today
            </Badge>
          </CardContent>
        </Card>
        <Card className="bg-gradient-card border-border/60 shadow-elegant">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">
              Average response
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-baseline justify-between">
            <span className="text-2xl font-semibold text-foreground">
              2m 45s
            </span>
            <Badge className="bg-primary/15 text-primary-foreground border-primary/30">
              Target &lt; 3m
            </Badge>
          </CardContent>
        </Card>
        <Card className="bg-gradient-card border-border/60 shadow-elegant">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">
              Open escalations
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-baseline justify-between">
            <span className="text-2xl font-semibold text-foreground">4</span>
            <Badge className="bg-destructive/15 text-destructive border-destructive/30">
              Action needed
            </Badge>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-gradient-card border-border/60 shadow-elegant">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Users2 className="h-5 w-5 text-primary" />
            Inbox overview
          </CardTitle>
          <CardDescription>
            Assign stylists, track sentiment, and centralize every guest
            request.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 lg:grid-cols-[280px,1fr]">
          <div className="space-y-3">
            <Input
              placeholder="Search guest or channel"
              className="bg-background/60"
            />
            <div className="space-y-3">
              {conversations.map((conversation) => (
                <Card
                  key={conversation.id}
                  className="border-border/50 bg-background/70"
                >
                  <CardContent className="space-y-2 p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm font-semibold text-foreground">
                          {conversation.guest}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {conversation.channel}
                        </p>
                      </div>
                      <Badge
                        className={
                          conversation.status === "Replied"
                            ? "bg-success/15 text-success border-success/25"
                            : conversation.status === "Escalated"
                            ? "bg-destructive/15 text-destructive border-destructive/25"
                            : "bg-primary/15 text-primary-foreground border-primary/25"
                        }
                      >
                        {conversation.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {conversation.lastMessage}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {conversation.timestamp}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
          <div className="flex flex-col rounded-xl border border-border/60 bg-background/70">
            <div className="flex items-center justify-between border-b border-border/60 px-4 py-3">
              <div>
                <p className="text-sm font-semibold text-foreground">
                  Ifunanya O.
                </p>
                <p className="text-xs text-muted-foreground">
                  WhatsApp {"\u00B7"} Assigned to Chioma
                </p>
              </div>
              <Badge className="bg-primary/15 text-primary-foreground border-primary/30">
                High value
              </Badge>
            </div>
            <div className="flex-1 space-y-4 p-4">
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">10:24 AM</p>
                <div className="max-w-sm rounded-lg bg-primary/10 px-3 py-2 text-sm text-primary-foreground/90">
                  Good morning, can I upgrade tomorrow's booking to include the
                  signature scalp massage package?
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">
                  10:26 AM {"\u00B7"} Chioma
                </p>
                <div className="max-w-sm rounded-lg bg-background/90 border border-border/60 px-3 py-2 text-sm text-foreground">
                  Absolutely! I can add the scalp massage for {"\u20A6"}12,000.
                  Shall I confirm and send an updated invoice?
                </div>
              </div>
            </div>
            <Separator className="bg-border/60" />
            <div className="flex items-center gap-3 p-4">
              <Textarea
                placeholder="Type your reply..."
                className="bg-background/60 min-h-[80px] focus-visible:ring-primary"
              />
              <Button className="h-full bg-gradient-hero text-primary-foreground">
                <SendHorizonal className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-gradient-card border-border/60 shadow-elegant">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Radio className="h-5 w-5 text-primary" />
            Automation studio
          </CardTitle>
          <CardDescription>
            Design drip campaigns and reduce manual follow-ups.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          <Card className="border-border/50 bg-background/70">
            <CardContent className="p-4 space-y-2">
              <h3 className="text-sm font-semibold text-foreground">
                Booking reminders
              </h3>
              <p className="text-sm text-muted-foreground">
                Automated nudges go out 24 hours before each appointment with
                dynamic add-on offers.
              </p>
            </CardContent>
          </Card>
          <Card className="border-border/50 bg-background/70">
            <CardContent className="p-4 space-y-2">
              <h3 className="text-sm font-semibold text-foreground">
                Product drop alerts
              </h3>
              <p className="text-sm text-muted-foreground">
                Segment loyalists and tease new TEJ collections with
                conversion-ready CTAs.
              </p>
            </CardContent>
          </Card>
          <Card className="border-border/50 bg-background/70">
            <CardContent className="p-4 space-y-2">
              <h3 className="text-sm font-semibold text-foreground">
                Payment recovery
              </h3>
              <p className="text-sm text-muted-foreground">
                Trigger smart follow-ups when invoices bounce, linking straight
                to secure payment links.
              </p>
            </CardContent>
          </Card>
        </CardContent>
      </Card>
    </div>
  );
}
