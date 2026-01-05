import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Crown, Sparkles } from "lucide-react";
import type { UserRole } from "../types";
import { dataAdapter, seedSampleData } from "../lib/storage";
import { toast } from "../hooks/use-toast";

const roles: { value: UserRole; label: string; description: string }[] = [
  {
    value: "Administrator",
    label: "Administrator",
    description: "Full system access and management",
  },
  {
    value: "OperationsManager",
    label: "Operations Manager",
    description: "Inventory and operations oversight",
  },
  {
    value: "StoreClerk",
    label: "Store Clerk",
    description: "Read-only visibility into daily activity",
  },
];

export default function Login() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [role, setRole] = useState<UserRole>("StoreClerk");
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      toast({
        title: "Name Required",
        description: "Please enter your name to continue.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      // Seed sample data on first login
      await seedSampleData();

      // Mock login
      await dataAdapter.login(role, name.trim());

      toast({
        title: "Welcome to THE TEJ EXPERIENCE!",
        description: `Logged in successfully as ${role}`,
      });

      navigate("/", { replace: true });
    } catch (error) {
      toast({
        title: "Login Failed",
        description: "Unable to log in. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[hsl(var(--offwhite-surface))] px-4 py-12">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-32 top-24 h-72 w-72 rounded-full bg-primary/20 blur-3xl" />
        <div className="absolute right-[-6rem] bottom-16 h-80 w-80 rounded-full bg-primary/10 blur-3xl" />
      </div>

      <div className="relative w-full max-w-lg space-y-10 rounded-[2.5rem] border border-primary/5 bg-gradient-to-br from-card/95 via-card to-primary/5 p-8 shadow-luxury backdrop-blur-xl sm:max-w-md sm:p-10 animate-luxury-fadeIn">
        {/* Brand Header */}
        <div className="space-y-2 text-center">
          <div className="mx-auto mb-4 flex h-20 w-20 xs:h-16 xs:w-16 items-center justify-center rounded-2xl bg-primary/15 text-primary shadow-glow">
            <Crown className="h-10 w-10" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.4em] text-primary/70">
            Luxury Operations Suite
          </p>
          <h1 className="text-3xl font-semibold text-foreground">
            THE TEJ EXPERIENCE
          </h1>
          <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <Sparkles className="h-4 w-4 text-primary" />
            Luxury Salon Inventory System
            <Sparkles className="h-4 w-4 text-primary" />
          </div>
        </div>

        {/* Login Card */}
        <Card className="border border-primary/10 bg-card/95 shadow-elegant backdrop-blur">
          <CardHeader className="pb-4 text-center">
            <CardTitle className="text-xl font-semibold text-foreground">
              Welcome Back
            </CardTitle>
            <CardDescription className="text-muted-foreground">
              Sign in to access your salon inventory system
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="name" className="text-sm font-medium">
                  Your Name
                </label>
                <Input
                  id="name"
                  type="text"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full border border-border/60 bg-background/70 focus:border-primary focus:ring-primary/30"
                  required
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="role" className="text-sm font-medium">
                  Your Role
                </label>
                <Select
                  value={role}
                  onValueChange={(value: UserRole) => setRole(value)}
                >
                  <SelectTrigger className="w-full border border-border/60 bg-background/70 focus:border-primary focus:ring-primary/30">
                    <SelectValue placeholder="Select your role" />
                  </SelectTrigger>
                  <SelectContent>
                    {roles.map((roleOption) => (
                      <SelectItem
                        key={roleOption.value}
                        value={roleOption.value}
                        className="data-[state=checked]:bg-primary/15 data-[state=checked]:text-primary focus:bg-primary/10 focus:text-foreground"
                      >
                        <div className="flex flex-col items-start">
                          <span className="font-medium">
                            {roleOption.label}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {roleOption.description}
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Button
                type="submit"
                variant="primary"
                className="w-full justify-center shadow-glow transition-transform hover:-translate-y-0.5"
                disabled={isLoading}
              >
                {isLoading ? "Signing In..." : "Sign In to TEJ Experience"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Demo Notice */}
        <div className="text-center text-xs text-muted-foreground">
          <p>Demo mode: this is a mock authentication system.</p>
          <p>Sample data loads automatically after sign in.</p>
        </div>
      </div>
    </div>
  );
}
