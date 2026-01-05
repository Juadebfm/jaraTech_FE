import type { BillingSubscriptionPlanPeriod } from "@clerk/types";

const normalizeString = (value?: string | null) =>
  typeof value === "string" ? value.trim() : "";

const parsePlanPeriod = (
  raw?: string | null,
): BillingSubscriptionPlanPeriod | undefined => {
  const value = normalizeString(raw).toLowerCase();
  if (value === "month" || value === "monthly") {
    return "month";
  }
  if (value === "annual" || value === "year" || value === "yearly") {
    return "annual";
  }
  return undefined;
};

const publishableKey = normalizeString(
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY,
);
const signInUrl =
  normalizeString(import.meta.env.VITE_CLERK_SIGN_IN_URL) || "/store/sign-in";
const signUpUrl =
  normalizeString(import.meta.env.VITE_CLERK_SIGN_UP_URL) || "/store/sign-up";
const afterSignInUrl =
  normalizeString(import.meta.env.VITE_CLERK_AFTER_SIGN_IN_URL) || "/store";
const afterSignUpUrl =
  normalizeString(import.meta.env.VITE_CLERK_AFTER_SIGN_UP_URL) || "/store";

const paymentPlanId = normalizeString(
  import.meta.env.VITE_CLERK_PAYMENT_PLAN_ID,
);
const paymentPlanPeriod =
  parsePlanPeriod(import.meta.env.VITE_CLERK_PAYMENT_PLAN_PERIOD) ?? "month";

export const clerkEnv = {
  publishableKey,
  signInUrl,
  signUpUrl,
  afterSignInUrl,
  afterSignUpUrl,
  paymentPlanId,
  paymentPlanPeriod,
  get hasPublishableKey() {
    return publishableKey.length > 0;
  },
  get hasPaymentConfiguration() {
    return paymentPlanId.length > 0;
  },
};

export type ClerkEnv = typeof clerkEnv;
