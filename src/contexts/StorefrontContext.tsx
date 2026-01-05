import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { formatCurrency } from "@/lib/utils";
import {
  storefrontServices,
  type StorefrontService,
} from "@/data/services";
import { STORE_ACTIVE_REWARD_CODES_STORAGE_KEY } from "@/lib/storefrontRewards";
import {
  canUseServiceImageApi,
  hydrateServicesWithImages,
} from "@/lib/serviceImages";

export type BookingSelection = {
  serviceId: string;
  quantity: number;
};

type PopulatedBookingSelection = BookingSelection & {
  service: StorefrontService;
  lineTotal: number;
  formattedLineTotal: string;
};

type DiscountDefinition = {
  code: string;
  label: string;
  type: "percentage" | "fixed";
  value: number;
  requiresUnlock?: boolean;
};

type DiscountApplyResult = {
  success: boolean;
  message: string;
  code?: string;
  label?: string;
};

type StorefrontContextValue = {
  services: StorefrontService[];
  categories: string[];
  loading: boolean;
  error?: string;
  addToBooking: (serviceId: string, quantity?: number) => void;
  updateBookingLine: (serviceId: string, quantity: number) => void;
  removeFromBooking: (serviceId: string) => void;
  clearBooking: () => void;
  bookingLines: PopulatedBookingSelection[];
  bookingCount: number;
  bookingSubtotal: number;
  bookingSubtotalDisplay: string;
  appliedDiscountCode?: string;
  appliedDiscountLabel?: string;
  discountAmount: number;
  discountAmountDisplay: string;
  totalWithDiscount: number;
  totalWithDiscountDisplay: string;
  applyDiscountCode: (code: string) => DiscountApplyResult;
  removeDiscountCode: () => void;
};

const StorefrontContext = createContext<StorefrontContextValue | null>(null);
const BOOKING_STORAGE_KEY = "tej_storefront_booking_lines";
const DISCOUNT_STORAGE_KEY = "tej_storefront_discount_code";

type RewardCodeEntry = {
  code: string;
  label: string;
  expiresAt: number;
  type: "percentage" | "fixed";
  value: number;
};

type RewardCodeIndex = Record<string, RewardCodeEntry>;

const normalizeRewardEntries = (input: unknown): RewardCodeEntry[] => {
  if (!Array.isArray(input)) return [];
  const now = Date.now();

  return input
    .map((entry) => {
      if (!entry || typeof entry !== "object") return undefined;
      const raw = entry as Record<string, unknown>;
      const code = String(raw.code ?? "").toUpperCase();
      if (!code) return undefined;
      const expiresAt = Number(raw.expiresAt ?? 0);
      if (!Number.isFinite(expiresAt) || expiresAt <= now) return undefined;
      const label = raw.label ? String(raw.label) : code;
      const type = raw.type === "fixed" ? "fixed" : "percentage";
      const value = Number(raw.value ?? 0) || 0;
      return {
        code,
        label,
        expiresAt,
        type,
        value,
      };
    })
    .filter((entry): entry is RewardCodeEntry => Boolean(entry));
};

const indexRewardEntries = (entries: RewardCodeEntry[]): RewardCodeIndex =>
  entries.reduce<RewardCodeIndex>((accumulator, entry) => {
    accumulator[entry.code] = entry;
    return accumulator;
  }, {});

const readRewardCodes = (): RewardCodeIndex => {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(STORE_ACTIVE_REWARD_CODES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    const validEntries = normalizeRewardEntries(parsed);
    localStorage.setItem(
      STORE_ACTIVE_REWARD_CODES_STORAGE_KEY,
      JSON.stringify(validEntries),
    );
    return indexRewardEntries(validEntries);
  } catch (error) {
    console.warn("Failed to load TEJ storefront reward codes", error);
    return {};
  }
};

const DISCOUNT_CODES: Record<string, DiscountDefinition> = {
  CONCIERGE15: {
    code: "CONCIERGE15",
    label: "Concierge member savings",
    type: "percentage",
    value: 0.15,
  },
  LAUNCH20: {
    code: "LAUNCH20",
    label: "Launch-week gift",
    type: "percentage",
    value: 0.2,
  },
  WELCOME10: {
    code: "WELCOME10",
    label: "Welcome back reward",
    type: "percentage",
    value: 0.1,
    requiresUnlock: true,
  },
  LOYAL15: {
    code: "LOYAL15",
    label: "Loyalty glow reward",
    type: "percentage",
    value: 0.15,
    requiresUnlock: true,
  },
  ELITE20: {
    code: "ELITE20",
    label: "Elite concierge reward",
    type: "percentage",
    value: 0.2,
    requiresUnlock: true,
  },
};

type ProviderProps = {
  children: ReactNode;
};

const parseSelectionsFromStorage = (): BookingSelection[] => {
  try {
    const raw = localStorage.getItem(BOOKING_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((entry) => ({
        serviceId: String(entry.serviceId),
        quantity: Number(entry.quantity) || 0,
      }))
      .filter((entry) => entry.quantity > 0);
  } catch (error) {
    console.warn("Failed to load TEJ storefront booking selections", error);
    return [];
  }
};

export const StorefrontProvider = ({ children }: ProviderProps) => {
  const [services, setServices] =
    useState<StorefrontService[]>(() => storefrontServices);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();
  const [activeDiscountCode, setActiveDiscountCode] = useState<string | null>(
    () => {
      if (typeof window === "undefined") return null;
      try {
        const stored = localStorage.getItem(DISCOUNT_STORAGE_KEY);
        if (!stored) return null;
        const normalized = stored.trim().toUpperCase();
        return DISCOUNT_CODES[normalized] ? normalized : null;
      } catch (discountError) {
        console.warn("Failed to load TEJ storefront discount code", discountError);
        return null;
      }
    },
  );
  const [rewardCodes, setRewardCodes] = useState<RewardCodeIndex>(() =>
    readRewardCodes(),
  );
  const [bookingLines, setBookingLines] = useState<BookingSelection[]>(() => {
    if (typeof window === "undefined") return [];
    return parseSelectionsFromStorage();
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!canUseServiceImageApi()) return;
    let cancelled = false;

    const loadImages = async () => {
      setLoading(true);
      try {
        const { services: hydrated, updated, error: imageryError } =
          await hydrateServicesWithImages(storefrontServices);
        if (cancelled) return;
        if (imageryError) {
          setError(imageryError);
        }
        if (updated) {
          setServices(hydrated);
        }
      } catch (err) {
        if (!cancelled) {
          console.warn("Failed to fetch service imagery", err);
          setError("Unable to load service imagery right now.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadImages();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(
      BOOKING_STORAGE_KEY,
      JSON.stringify(bookingLines),
    );
  }, [bookingLines]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleRewardUpdate = (event: Event) => {
      const detail = (event as CustomEvent<unknown>).detail;
      if (Array.isArray(detail)) {
        const normalized = normalizeRewardEntries(detail);
        setRewardCodes(indexRewardEntries(normalized));
      } else {
        setRewardCodes(readRewardCodes());
      }
    };
    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORE_ACTIVE_REWARD_CODES_STORAGE_KEY) {
        setRewardCodes(readRewardCodes());
      }
    };
    const rewardListener = handleRewardUpdate as EventListener;
    window.addEventListener("tej:reward-codes", rewardListener);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener("tej:reward-codes", rewardListener);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  useEffect(() => {
    if (!activeDiscountCode) return;
    const definition = DISCOUNT_CODES[activeDiscountCode];
    if (!definition) {
      setActiveDiscountCode(null);
      return;
    }
    if (!definition.requiresUnlock) return;
    const reward = rewardCodes[activeDiscountCode];
    if (!reward || reward.expiresAt <= Date.now()) {
      setActiveDiscountCode(null);
    }
  }, [activeDiscountCode, rewardCodes]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      if (activeDiscountCode) {
        localStorage.setItem(DISCOUNT_STORAGE_KEY, activeDiscountCode);
      } else {
        localStorage.removeItem(DISCOUNT_STORAGE_KEY);
      }
    } catch (discountError) {
      console.warn("Failed to persist TEJ storefront discount code", discountError);
    }
  }, [activeDiscountCode]);

  const categories = useMemo(() => {
    const unique = new Set<string>();
    services.forEach((service) => unique.add(service.category));
    return Array.from(unique).sort();
  }, [services]);

  const populatedSelections = useMemo<PopulatedBookingSelection[]>(() => {
    return bookingLines
      .map((line) => {
        const service = services.find((entry) => entry.id === line.serviceId);
        if (!service) return undefined;
        const lineTotal = service.price * line.quantity;
        return {
          ...line,
          service,
          lineTotal,
          formattedLineTotal: formatCurrency(lineTotal),
        };
      })
      .filter((entry): entry is PopulatedBookingSelection => Boolean(entry));
  }, [bookingLines, services]);

  const bookingSubtotal = useMemo(
    () => populatedSelections.reduce((sum, line) => sum + line.lineTotal, 0),
    [populatedSelections],
  );
  const bookingSubtotalDisplay = useMemo(
    () => formatCurrency(bookingSubtotal),
    [bookingSubtotal],
  );

  const activeDiscountDefinition = activeDiscountCode
    ? DISCOUNT_CODES[activeDiscountCode]
    : undefined;

  let activeDiscount: DiscountDefinition | undefined;
  if (activeDiscountDefinition) {
    if (activeDiscountDefinition.requiresUnlock) {
      const reward = rewardCodes[activeDiscountDefinition.code];
      if (reward && reward.expiresAt > Date.now()) {
        activeDiscount = {
          ...activeDiscountDefinition,
          label: reward.label || activeDiscountDefinition.label,
        };
      }
    } else {
      activeDiscount = activeDiscountDefinition;
    }
  }

  useEffect(() => {
    if (activeDiscountCode && !activeDiscount) {
      setActiveDiscountCode(null);
    }
  }, [activeDiscount, activeDiscountCode]);

  const discountAmount = useMemo(() => {
    if (!activeDiscount) return 0;
    if (bookingSubtotal <= 0) return 0;
    if (activeDiscount.type === "fixed") {
      return Math.max(0, Math.min(bookingSubtotal, Math.round(activeDiscount.value)));
    }
    return Math.max(
      0,
      Math.min(bookingSubtotal, Math.round(bookingSubtotal * activeDiscount.value)),
    );
  }, [activeDiscount, bookingSubtotal]);
  const discountAmountDisplay = useMemo(
    () => formatCurrency(discountAmount),
    [discountAmount],
  );

  const totalWithDiscount = useMemo(
    () => Math.max(bookingSubtotal - discountAmount, 0),
    [bookingSubtotal, discountAmount],
  );
  const totalWithDiscountDisplay = useMemo(
    () => formatCurrency(totalWithDiscount),
    [totalWithDiscount],
  );

  const applyDiscountCode = (code: string): DiscountApplyResult => {
    const normalized = code.trim().toUpperCase();
    if (!normalized) {
      return {
        success: false,
        message: "Enter a booking code to apply.",
      };
    }
    const definition = DISCOUNT_CODES[normalized];
    if (!definition) {
      return {
        success: false,
        message: "We couldn't find that booking code.",
      };
    }
    if (bookingSubtotal <= 0) {
      return {
        success: false,
        message: "Add a service to your booking before applying a code.",
      };
    }
    if (definition.requiresUnlock) {
      const reward = rewardCodes[normalized];
      if (!reward) {
        return {
          success: false,
          message: "This reward code is not active on your account yet.",
        };
      }
      if (reward.expiresAt <= Date.now()) {
        const nextRewards: RewardCodeIndex = { ...rewardCodes };
        delete nextRewards[normalized];
        setRewardCodes(nextRewards);
        if (typeof window !== "undefined") {
          const remaining = Object.values(nextRewards);
        localStorage.setItem(
          STORE_ACTIVE_REWARD_CODES_STORAGE_KEY,
          JSON.stringify(remaining),
        );
          window.dispatchEvent(
            new CustomEvent("tej:reward-codes", { detail: remaining }),
          );
        }
        return {
          success: false,
          message: "This reward code has expired. Unlock a new one with your next booking.",
        };
      }
    }
    const effectiveLabel = definition.requiresUnlock
      ? rewardCodes[definition.code]?.label ?? definition.label
      : definition.label;
    if (activeDiscount?.code === definition.code) {
      return {
        success: true,
        message: `${effectiveLabel} already applied.`,
        code: definition.code,
        label: effectiveLabel,
      };
    }
    setActiveDiscountCode(definition.code);
    return {
      success: true,
      message: `${effectiveLabel} applied.`,
      code: definition.code,
      label: effectiveLabel,
    };
  };

  const removeDiscountCode = () => {
    setActiveDiscountCode(null);
  };

  const addToBooking = (serviceId: string, quantity = 1) => {
    setBookingLines((prev) => {
      const existing = prev.find((line) => line.serviceId === serviceId);
      if (existing) {
        return prev.map((line) =>
          line.serviceId === serviceId
            ? { ...line, quantity: line.quantity + quantity }
            : line,
        );
      }
      return [...prev, { serviceId, quantity }];
    });
  };

  const updateBookingLine = (serviceId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromBooking(serviceId);
      return;
    }
    setBookingLines((prev) =>
      prev.map((line) =>
        line.serviceId === serviceId ? { ...line, quantity } : line,
      ),
    );
  };

  const removeFromBooking = (serviceId: string) => {
    setBookingLines((prev) =>
      prev.filter((line) => line.serviceId !== serviceId),
    );
  };

  const clearBooking = () => {
    setBookingLines([]);
    setActiveDiscountCode(null);
  };

  const value: StorefrontContextValue = {
    services,
    categories,
    loading,
    error,
    addToBooking,
    updateBookingLine,
    removeFromBooking,
    clearBooking,
    bookingLines: populatedSelections,
    bookingCount: populatedSelections.reduce(
      (sum, line) => sum + line.quantity,
      0,
    ),
    bookingSubtotal,
    bookingSubtotalDisplay,
    appliedDiscountCode: activeDiscount?.code,
    appliedDiscountLabel: activeDiscount?.label,
    discountAmount,
    discountAmountDisplay,
    totalWithDiscount,
    totalWithDiscountDisplay,
    applyDiscountCode,
    removeDiscountCode,
  };

  return (
    <StorefrontContext.Provider value={value}>
      {children}
    </StorefrontContext.Provider>
  );
};

export const useStorefront = () => {
  const context = useContext(StorefrontContext);
  if (!context) {
    throw new Error("useStorefront must be used within a StorefrontProvider");
  }
  return context;
};
