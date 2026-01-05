import confetti from "canvas-confetti";
import type { StorefrontService } from "@/contexts/StorefrontContext";

export type PaymentLineItem = {
  serviceId: string;
  quantity: number;
  unitAmount: number;
  name: string;
};

export type PaymentIntentPayload = {
  amount: number;
  currency: string;
  customer: {
    id: string;
    email?: string;
    name?: string;
  };
  items: PaymentLineItem[];
  metadata?: Record<string, string>;
};

export type PaymentIntentDraft = {
  clientSecret: string;
  demo: true;
};

export type CheckoutLineSnapshot = {
  serviceId: string;
  name: string;
  category: string;
  quantity: number;
  formattedLineTotal: string;
};

export type CheckoutSummaryEntry = {
  label: string;
  value: string;
};

export type BookingSnapshot = {
  reference: string;
  serviceName: string;
  startTime: string;
  endTime: string;
  branch?: string;
  status: string;
};

export type CheckoutSuccessSnapshot = {
  completedAt: number;
  mode: "demo" | "clerk";
  totalDisplay: string;
  lines: CheckoutLineSnapshot[];
  summary: CheckoutSummaryEntry[];
  clientSecret?: string;
  booking?: {
    branch?: string;
    preferredStaff?: string;
    notes?: string;
    appointmentStart?: string;
    timezone?: string;
    bookings: BookingSnapshot[];
  };
  customerEmail?: string;
};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const SUCCESS_STORAGE_KEY = "tej_checkout_success_snapshot_v1";

/**
 * Simulates a backend call that would create a Stripe payment intent.
 * Replace this with a real fetch call when the backend is available.
 */
export const createPaymentIntentDemo = async (
  payload: PaymentIntentPayload,
): Promise<PaymentIntentDraft> => {
  console.info("[payments] demo create intent", payload);
  await sleep(1200);
  return {
    clientSecret: `demo_client_secret_${crypto.randomUUID()}`,
    demo: true,
  };
};

export const buildPaymentPayload = ({
  amount,
  currency,
  customer,
  bookingLines,
}: {
  amount: number;
  currency: string;
  customer: PaymentIntentPayload["customer"];
  bookingLines: Array<{
    quantity: number;
    service: StorefrontService;
  }>;
}): PaymentIntentPayload => ({
  amount,
  currency,
  customer,
  items: bookingLines.map((line) => ({
    serviceId: line.service.id,
    quantity: line.quantity,
    unitAmount: Math.round(line.service.price * 100),
    name: line.service.name,
  })),
  metadata: {
    source: "demo-storefront",
  },
});

export const persistCheckoutSuccess = (snapshot: CheckoutSuccessSnapshot) => {
  try {
    if (typeof window === "undefined") return;
    const store = window.sessionStorage ?? window.localStorage;
    store.setItem(SUCCESS_STORAGE_KEY, JSON.stringify(snapshot));
  } catch (error) {
    console.warn("Failed to persist checkout snapshot", error);
  }
};

export const consumeCheckoutSuccess = (): CheckoutSuccessSnapshot | null => {
  try {
    if (typeof window === "undefined") return null;
    const store = window.sessionStorage ?? window.localStorage;
    const raw = store.getItem(SUCCESS_STORAGE_KEY);
    if (!raw) return null;
    store.removeItem(SUCCESS_STORAGE_KEY);
    return JSON.parse(raw) as CheckoutSuccessSnapshot;
  } catch (error) {
    console.warn("Failed to read checkout snapshot", error);
    return null;
  }
};

export const launchCheckoutConfetti = () => {
  const defaults = {
    spread: 60,
    startVelocity: 30,
    ticks: 120,
    gravity: 0.8,
    colors: ["#1F8A5F", "#0B2132", "#FCEA8B", "#16A34A"],
    zIndex: 9999,
  };

  const shoots = [
    { origin: { x: 0.15, y: 0.65 }, particleCount: 120 },
    { origin: { x: 0.85, y: 0.65 }, particleCount: 120 },
    { origin: { x: 0.5, y: 0.6 }, particleCount: 80, spread: 100, startVelocity: 40 },
  ];

  shoots.forEach((config, index) => {
    setTimeout(() => confetti({ ...defaults, ...config }), index * 250);
  });
};

export const CURRENCY_CODE = "NGN";
