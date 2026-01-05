import type { Appearance } from "@clerk/types";

export const clerkAppearance: Appearance = {
  variables: {
    colorPrimary: "#1F8A5F",
    colorText: "#0B2132",
    colorTextSecondary: "#4D5A65",
    colorBackground: "#FFFFFF",
    colorInputBackground: "rgba(255, 255, 255, 0.9)",
    colorInputText: "#0B2132",
    borderRadius: "24px",
    fontFamily: '"Inter", -apple-system, "Segoe UI", sans-serif',
    fontSize: "15px",
  },
  layout: {
    helpPageUrl: "https://dashboard.clerk.com",
    showOptionalFields: true,
    socialButtonsPlacement: "bottom",
    logoPlacement: "none",
  },
  elements: {
    rootBox:
      "w-full max-w-md mx-auto bg-transparent shadow-none backdrop-blur-sm",
    card: "border border-primary/10 shadow-elegant bg-card/95 backdrop-blur-xl rounded-[28px]",
    header: "space-y-2 text-center",
    headerTitle: "text-2xl font-semibold tracking-tight text-foreground",
    headerSubtitle: "text-sm text-muted-foreground",
    socialButtons:
      "grid grid-cols-1 gap-2 [&>button]:h-11 [&>button]:rounded-xl",
    socialButtonsBlockButton:
      "border border-border/50 bg-background/80 text-foreground hover:border-primary/40 hover:bg-primary/5 transition",
    dividerLine: "bg-border/60",
    dividerText: "text-xs uppercase tracking-[0.2em] text-muted-foreground",
    formFieldLabel:
      "text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground",
    formFieldRow: "flex flex-col gap-3 sm:flex-col",
    formField:
      "w-full [&:has(input[type='tel'])]:hidden",
    formFieldInput:
      "h-12 w-full rounded-xl border border-border/60 bg-background/70 text-sm focus:border-primary focus:ring-primary/20",
    formButtonPrimary:
      "h-12 rounded-xl bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition shadow-glow",
    footer: "text-sm text-muted-foreground",
    formFieldInputShowPasswordButton: "text-primary",
    avatarImageActionsUpload: "text-primary",
    identityPreviewEditButton: "text-primary",
    otpCodeField:
      "rounded-2xl border border-border/40 bg-background/70 text-lg font-semibold tracking-widest",
  },
};
