import { useMemo } from "react";
import type { ReactNode } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { SignIn, SignUp } from "@clerk/clerk-react";
import { Crown, Sparkles } from "lucide-react";
import { clerkAppearance } from "@/lib/clerk";
import { clerkEnv } from "@/lib/env";

type AuthLayoutProps = {
  title: string;
  subtitle: string;
  helper: {
    text: string;
    actionLabel: string;
    actionHref: string;
  };
  children: ReactNode;
};

const StorefrontAuthLayout = ({
  title,
  subtitle,
  helper,
  children,
}: AuthLayoutProps) => (
  <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[hsl(var(--offwhite-surface))] px-4 py-12">
    <div className="pointer-events-none absolute inset-0">
      <div className="absolute -left-32 top-20 h-80 w-80 rounded-full bg-primary/15 blur-3xl" />
      <div className="absolute right-[-8rem] bottom-24 h-96 w-96 rounded-full bg-primary/10 blur-[120px]" />
      <div className="absolute inset-x-0 bottom-[-12rem] h-72 bg-gradient-to-t from-primary/15 to-transparent" />
    </div>

    <div className="relative z-10 grid w-full gap-12 lg:grid-cols-[1.05fr,0.95fr]">
      <div className="space-y-6 rounded-[32px] border border-primary/10 bg-card/80 p-8 shadow-luxury backdrop-blur-md lg:p-12">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/15 text-primary shadow-glow">
            <Crown className="h-7 w-7" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.36em] text-muted-foreground">
              The TEJ Experience
            </p>
            <p className="text-lg font-semibold text-foreground">
              Salon Boutique User
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <h1 className="text-3xl font-semibold leading-tight text-foreground md:text-4xl">
            {title}
          </h1>
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Sparkles className="h-4 w-4 text-primary" />
            {subtitle}
          </p>
        </div>

        <p className="border-l-2 border-primary/40 pl-4 text-sm text-muted-foreground">
          User members unlock priority bookings, launch previews, and complimentary delivery within Lagos
          metropolitan districts.
        </p>

        <div className="rounded-[28px] border border-primary/10 bg-gradient-to-br from-primary/5 via-background/90 to-primary/5 p-6 text-sm text-muted-foreground shadow-elegant">
          <p className="font-medium text-foreground">{helper.text}</p>
          <Link
            to={helper.actionHref}
            className="mt-2 inline-flex items-center gap-2 text-primary transition hover:text-primary/80"
          >
            <span className="text-sm font-semibold uppercase tracking-[0.18em]">
              {helper.actionLabel}
            </span>
            <Sparkles className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <div className="flex items-center justify-center">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  </div>
);

const buildRedirectUrl = (raw: string | null) => {
  if (!raw) return clerkEnv.afterSignInUrl;
  try {
    const url = decodeURIComponent(raw);
    return url.startsWith("/") ? url : clerkEnv.afterSignInUrl;
  } catch {
    return clerkEnv.afterSignInUrl;
  }
};

export const StorefrontSignIn = () => {
  const [params] = useSearchParams();
  const redirectUrl = useMemo(
    () => buildRedirectUrl(params.get("redirect")),
    [params],
  );

  return (
    <StorefrontAuthLayout
      title="Welcome back to the TEJ user"
      subtitle="Authenticate to continue managing boutique treatments, subscriptions, and deliveries."
      helper={{
        text: "New to the TEJ salon boutique? Reserve your seat among Lagos trendsetters.",
        actionLabel: "Create an account",
        actionHref: clerkEnv.signUpUrl,
      }}
    >
      <SignIn
        path="/store/sign-in"
        routing="path"
        signUpUrl={clerkEnv.signUpUrl}
        redirectUrl={redirectUrl}
        appearance={clerkAppearance}
      />
    </StorefrontAuthLayout>
  );
};

export const StorefrontSignUp = () => {
  const [params] = useSearchParams();
  const redirectUrl = useMemo(
    () => buildRedirectUrl(params.get("redirect")),
    [params],
  );

  return (
    <StorefrontAuthLayout
      title="Join the TEJ Experience"
      subtitle="Sign up to unlock saloon previews, launch events, and exclusive user perks."
      helper={{
        text: "Already curated your profile? Return to sign in and continue your boutique journey.",
        actionLabel: "Sign in instead",
        actionHref: clerkEnv.signInUrl,
      }}
    >
      <div className="space-y-4">
        <SignUp
          path="/store/sign-up"
          routing="path"
          signInUrl={clerkEnv.signInUrl}
          redirectUrl={redirectUrl}
          appearance={clerkAppearance}
        />
        <p className="text-center text-xs text-muted-foreground">
          After creating your account, add your user phone line from the Profile page.
        </p>
      </div>
    </StorefrontAuthLayout>
  );
};

