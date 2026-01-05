export const STORE_REWARD_STORAGE_PREFIX = "tej_storefront_rewards";
export const STORE_ACTIVE_REWARD_CODES_STORAGE_KEY = "tej_storefront_reward_codes_active";

export type StorefrontRewardEntry = {
  code: string;
  label: string;
  description: string;
  unlockedAt: number;
  expiresAt: number;
  type: "percentage" | "fixed";
  value: number;
};

export const buildStorefrontRewardKey = (userId: string) =>
  `${STORE_REWARD_STORAGE_PREFIX}:${userId}`;

const safeParseRewards = (raw: string | null): StorefrontRewardEntry[] => {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((entry) => {
        if (!entry || typeof entry !== "object") return undefined;
        const record = entry as Partial<StorefrontRewardEntry>;
        const code = typeof record.code === "string" ? record.code : "";
        if (!code) return undefined;
        const label = typeof record.label === "string" ? record.label : code;
        const description =
          typeof record.description === "string" ? record.description : "";
        const unlockedAt =
          typeof record.unlockedAt === "number" ? record.unlockedAt : Date.now();
        const expiresAt =
          typeof record.expiresAt === "number" ? record.expiresAt : Date.now();
        const type =
          record.type === "fixed" || record.type === "percentage"
            ? record.type
            : "percentage";
        const value =
          typeof record.value === "number" && Number.isFinite(record.value)
            ? record.value
            : 0;
        return {
          code,
          label,
          description,
          unlockedAt,
          expiresAt,
          type,
          value,
        };
      })
      .filter((entry): entry is StorefrontRewardEntry => Boolean(entry));
  } catch (error) {
    console.warn("[storefront] Failed to parse reward entries", error);
    return [];
  }
};

export const readRewardEntriesForUser = (userId: string): StorefrontRewardEntry[] => {
  if (typeof window === "undefined") return [];
  const key = buildStorefrontRewardKey(userId);
  const raw = window.localStorage.getItem(key);
  return safeParseRewards(raw);
};

export const writeRewardEntriesForUser = (
  userId: string,
  entries: StorefrontRewardEntry[],
) => {
  if (typeof window === "undefined") return;
  const key = buildStorefrontRewardKey(userId);
  window.localStorage.setItem(key, JSON.stringify(entries));
};

export const readActiveRewardEntries = (): StorefrontRewardEntry[] => {
  if (typeof window === "undefined") return [];
  const raw = window.localStorage.getItem(STORE_ACTIVE_REWARD_CODES_STORAGE_KEY);
  return safeParseRewards(raw);
};

export const writeActiveRewardEntries = (entries: StorefrontRewardEntry[]) => {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(
    STORE_ACTIVE_REWARD_CODES_STORAGE_KEY,
    JSON.stringify(entries),
  );
  window.dispatchEvent(
    new CustomEvent("tej:reward-codes", { detail: entries }),
  );
};

export const removeRewardCodeFromStorage = (
  code: string,
  userId?: string,
) => {
  if (typeof window === "undefined") return;
  const normalized = code.trim().toUpperCase();
  if (!normalized) return;

  const active = readActiveRewardEntries();
  const filteredActive = active.filter((entry) => entry.code !== normalized);
  if (filteredActive.length !== active.length) {
    writeActiveRewardEntries(filteredActive);
  }

  if (userId) {
    const userEntries = readRewardEntriesForUser(userId);
    const filteredUser = userEntries.filter((entry) => entry.code !== normalized);
    if (filteredUser.length !== userEntries.length) {
      writeRewardEntriesForUser(userId, filteredUser);
    }
  }
};
