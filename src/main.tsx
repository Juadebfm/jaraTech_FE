import { createRoot } from "react-dom/client";
import { ClerkProvider } from "@clerk/clerk-react";
import App from "./App.tsx";
import "./index.css";
import ErrorBoundary from "./components/ErrorBoundary";
import { clerkEnv } from "./lib/env";
import { clerkAppearance } from "./lib/clerk";

const MissingClerkConfiguration = () => (
  <div className="flex min-h-screen flex-col items-center justify-center bg-[hsl(var(--background))] px-6 text-center text-foreground">
    <div className="max-w-md space-y-4">
      <h1 className="text-2xl font-semibold">Clerk configuration required</h1>
      <p className="text-sm text-muted-foreground">
        Add a valid <code className="rounded bg-muted px-1 py-0.5 text-xs">VITE_CLERK_PUBLISHABLE_KEY</code> to your
        environment before running the storefront authentication flow.
      </p>
      <p className="text-xs text-muted-foreground">
        Clerk is now the source of truth for the storefront sign-in, sign-up, and payment experiences.
      </p>
    </div>
  </div>
);

const Root = () => {
  if (!clerkEnv.hasPublishableKey) {
    return (
      <ErrorBoundary>
        <MissingClerkConfiguration />
      </ErrorBoundary>
    );
  }

  return (
    <ClerkProvider
      publishableKey={clerkEnv.publishableKey}
      signInUrl={clerkEnv.signInUrl}
      signUpUrl={clerkEnv.signUpUrl}
      afterSignInUrl={clerkEnv.afterSignInUrl}
      afterSignUpUrl={clerkEnv.afterSignUpUrl}
      appearance={clerkAppearance}
    >
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </ClerkProvider>
  );
};

createRoot(document.getElementById("root")!).render(<Root />);
