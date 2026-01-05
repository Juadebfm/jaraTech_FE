import type { StorefrontService } from "@/data/services";

const UNSPLASH_ACCESS_KEY =
  (import.meta.env.VITE_UNSPLASH_ACCESS_KEY ?? "").trim();
const SERVICE_IMAGE_CACHE_KEY = "tej_service_image_cache_v2";
const CACHE_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days
const UNSPLASH_ENDPOINT = "https://api.unsplash.com/search/photos";

type CachedServiceImage = {
  hero: string;
  gallery: string[];
  fetchedAt: number;
  query: string;
};

type ServiceImageCache = Record<string, CachedServiceImage>;

const readCache = (): ServiceImageCache => {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(SERVICE_IMAGE_CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return {};
    return parsed as ServiceImageCache;
  } catch (error) {
    console.warn("Failed to read service image cache", error);
    return {};
  }
};

const writeCache = (cache: ServiceImageCache) => {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      SERVICE_IMAGE_CACHE_KEY,
      JSON.stringify(cache),
    );
  } catch (error) {
    console.warn("Failed to persist service image cache", error);
  }
};

const isCacheEntryValid = (entry?: CachedServiceImage) => {
  if (!entry) return false;
  if (!entry.hero) return false;
  return Date.now() - entry.fetchedAt < CACHE_TTL_MS;
};

const buildQueries = (service: StorefrontService) => {
  const sanitizedName = service.name.replace(/&/g, "and");
  return [
    `${sanitizedName} salon service`,
    `${service.category} beauty treatment`,
    `${sanitizedName} professional styling`,
  ].map((query) => query.trim()).filter(Boolean);
};

const normaliseUrl = (candidate: any) => {
  if (!candidate || typeof candidate !== "object") return undefined;
  const urls = candidate.urls ?? {};
  return (
    urls.regular ??
    urls.full ??
    urls.small ??
    urls.raw ??
    undefined
  );
};

class UnsplashUnauthorizedError extends Error {
  constructor() {
    super("UNSPLASH_UNAUTHORIZED");
  }
}

const fetchFromUnsplash = async (query: string) => {
  const url = `${UNSPLASH_ENDPOINT}?query=${encodeURIComponent(
    query,
  )}&orientation=portrait&content_filter=high&per_page=6`;
  const response = await fetch(url, {
    headers: {
      Authorization: `Client-ID ${UNSPLASH_ACCESS_KEY}`,
      "Accept-Version": "v1",
    },
  });

  if (response.status === 401) {
    throw new UnsplashUnauthorizedError();
  }

  if (!response.ok) {
    throw new Error(`Unsplash request failed (${response.status})`);
  }

  const payload = (await response.json()) as {
    results?: Array<Record<string, unknown>>;
  };

  const candidates = (payload.results ?? []).map(normaliseUrl).filter(Boolean);

  if (candidates.length === 0) {
    return null;
  }

  const hero = candidates[0] as string;
  const gallery = candidates.slice(0, 3) as string[];

  return {
    hero,
    gallery: gallery.length > 0 ? gallery : [hero],
    fetchedAt: Date.now(),
    query,
  };
};

export const canUseServiceImageApi = () => UNSPLASH_ACCESS_KEY.length > 0;

export type HydratedServiceImagesResult = {
  services: StorefrontService[];
  updated: boolean;
  error?: string;
};

export const hydrateServicesWithImages = async (
  services: StorefrontService[],
): Promise<HydratedServiceImagesResult> => {
  if (!canUseServiceImageApi()) {
    return {
      services,
      updated: false,
      error: undefined,
    };
  }

  const cache = readCache();
  const hydrated: StorefrontService[] = [];
  let didUpdate = false;

  try {
    for (const service of services) {
      if (service.autoImage === false) {
        hydrated.push(service);
        continue;
      }
      let hero = service.image;
      let gallery = service.gallery;
      const cached = cache[service.id];

      if (isCacheEntryValid(cached)) {
        hero = cached.hero ?? hero;
        gallery = cached.gallery?.length ? cached.gallery : gallery;
        if (
          hero !== service.image ||
          gallery.length !== service.gallery.length ||
          gallery.some((item, index) => item !== service.gallery[index])
        ) {
          didUpdate = true;
        }
        hydrated.push({ ...service, image: hero, gallery });
        continue;
      }

      const queries = buildQueries(service);
      let fetched: CachedServiceImage | null = null;

      for (const query of queries) {
        try {
          const result = await fetchFromUnsplash(query);
          if (result) {
            fetched = result;
            cache[service.id] = result;
            break;
          }
        } catch (error) {
          if (error instanceof UnsplashUnauthorizedError) {
            return {
              services,
              updated: false,
              error:
                "Unsplash access key is invalid. Update VITE_UNSPLASH_ACCESS_KEY to enable service imagery.",
            };
          }
          console.warn(
            `Unsplash query failed for "${service.name}" with "${query}"`,
            error,
          );
        }
      }

      if (fetched) {
        hero = fetched.hero ?? hero;
        gallery = fetched.gallery?.length ? fetched.gallery : gallery;
        didUpdate = true;
      }

      hydrated.push({ ...service, image: hero, gallery });
    }
  } finally {
    if (didUpdate) {
      writeCache(cache);
    }
  }

  return {
    services: didUpdate ? hydrated : services,
    updated: didUpdate,
      error: undefined,
  };
};
