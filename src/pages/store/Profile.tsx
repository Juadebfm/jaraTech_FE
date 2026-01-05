import { useCallback, useEffect, useMemo, useState } from "react";
import {
  RedirectToSignIn,
  SignedIn,
  SignedOut,
  useUser,
} from "@clerk/clerk-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { toast } from "@/hooks/use-toast";
import { dataAdapter } from "@/lib/storage";
import {
  STORE_ACTIVE_REWARD_CODES_STORAGE_KEY,
  buildStorefrontRewardKey,
  type StorefrontRewardEntry,
} from "@/lib/storefrontRewards";

const PROFILE_STORAGE_PREFIX = "tej_profile_details";
const REWARD_DURATION_MS = 14 * 24 * 60 * 60 * 1000;

const branches = [
  "Lekki Signature Lounge",
  "Victoria Island Saloon",
  "Ikeja Experience Center",
];

const contactPreferences = [
  { value: "phone", label: "Phone call" },
  { value: "whatsapp", label: "WhatsApp" },
  { value: "email", label: "Email" },
];

const hairFocusOptions = [
  "Protective styling",
  "Colour & highlights",
  "Hair health & recovery",
  "Luxury wig maintenance",
  "Makeup & glam",
];

const rewardTiers = [
  {
    threshold: 1,
    code: "WELCOME10",
    label: "Welcome glow reward",
    description: "10% off your next saloon booking.",
    type: "percentage" as const,
    value: 0.1,
  },
  {
    threshold: 3,
    code: "LOYAL15",
    label: "Loyalty glow reward",
    description: "15% off after your third confirmed appointment.",
    type: "percentage" as const,
    value: 0.15,
  },
  {
    threshold: 5,
    code: "ELITE20",
    label: "Elite saloon reward",
    description: "20% off to celebrate five TEJ experiences.",
    type: "percentage" as const,
    value: 0.2,
  },
];

type ProfileDetails = {
  phone: string;
  secondaryPhone: string;
  contactPreference: string;
  preferredBranch: string;
  preferredStylist: string;
  address: string;
  birthday: string;
  hairGoals: string;
  allergies: string;
  instagram: string;
  notes: string;
};

type RewardEntry = StorefrontRewardEntry;

type RewardState = {
  loading: boolean;
  bookingCount: number;
  active: RewardEntry[];
  expired: RewardEntry[];
  error?: string;
};

const defaultProfile: ProfileDetails = {
  phone: "",
  secondaryPhone: "",
  contactPreference: contactPreferences[0].value,
  preferredBranch: branches[0],
  preferredStylist: "",
  address: "",
  birthday: "",
  hairGoals: "",
  allergies: "",
  instagram: "",
  notes: "",
};

const buildProfileKey = (userId: string) =>
  `${PROFILE_STORAGE_PREFIX}:${userId}`;
const buildRewardKey = (userId: string) => buildStorefrontRewardKey(userId);

const normalizeProfile = (
  input: ProfileDetails | undefined
): ProfileDetails => {
  if (!input) return { ...defaultProfile };
  return {
    ...defaultProfile,
    ...input,
    phone: input.phone?.trim() ?? "",
    secondaryPhone: input.secondaryPhone?.trim() ?? "",
    preferredBranch: input.preferredBranch || defaultProfile.preferredBranch,
    preferredStylist: input.preferredStylist?.trim() ?? "",
    address: input.address?.trim() ?? "",
    hairGoals: input.hairGoals?.trim() ?? "",
    allergies: input.allergies?.trim() ?? "",
    instagram: input.instagram?.trim() ?? "",
    notes: input.notes?.trim() ?? "",
  };
};

const useStoredProfile = (userId?: string) => {
  const [profile, setProfile] = useState<ProfileDetails>({ ...defaultProfile });
  const [initialProfile, setInitialProfile] = useState<ProfileDetails>({
    ...defaultProfile,
  });

  useEffect(() => {
    if (!userId || typeof window === "undefined") {
      setProfile({ ...defaultProfile });
      setInitialProfile({ ...defaultProfile });
      return;
    }
    try {
      const stored = localStorage.getItem(buildProfileKey(userId));
      if (!stored) {
        setProfile({ ...defaultProfile });
        setInitialProfile({ ...defaultProfile });
        return;
      }
      const parsed = JSON.parse(stored) as ProfileDetails;
      const normalized = normalizeProfile(parsed);
      setProfile(normalized);
      setInitialProfile(normalized);
    } catch (error) {
      console.warn("Failed to load TEJ saloon profile", error);
      setProfile({ ...defaultProfile });
      setInitialProfile({ ...defaultProfile });
    }
  }, [userId]);

  const save = (next: ProfileDetails) => {
    if (!userId || typeof window === "undefined") return;
    const sanitized = normalizeProfile(next);
    localStorage.setItem(buildProfileKey(userId), JSON.stringify(sanitized));
    setProfile(sanitized);
    setInitialProfile(sanitized);
  };

  return {
    profile,
    setProfile,
    initialProfile,
    save,
  };
};

const useRewardCodes = (userId?: string, email?: string, name?: string) => {
  const [state, setState] = useState<RewardState>({
    loading: Boolean(userId),
    bookingCount: 0,
    active: [],
    expired: [],
  });

  const loweredEmail = email?.toLowerCase();
  const loweredName = name?.toLowerCase();

  const syncRewards = useCallback(async () => {
    if (!userId) {
      setState({
        loading: false,
        bookingCount: 0,
        active: [],
        expired: [],
      });
      if (typeof window !== "undefined") {
        localStorage.setItem(
          STORE_ACTIVE_REWARD_CODES_STORAGE_KEY,
          JSON.stringify([])
        );
        window.dispatchEvent(
          new CustomEvent("tej:reward-codes", { detail: [] })
        );
      }
      return;
    }

    if (typeof window === "undefined") {
      setState({
        loading: false,
        bookingCount: 0,
        active: [],
        expired: [],
      });
      return;
    }

    setState((prev) => ({ ...prev, loading: true, error: undefined }));

    try {
      const bookings = await dataAdapter.listBookings();
      const relevant = bookings.filter((booking) => {
        const matchesEmail = loweredEmail
          ? booking.customer_email?.toLowerCase() === loweredEmail
          : false;
        const matchesName = loweredName
          ? booking.customer_name?.toLowerCase() === loweredName
          : false;
        return matchesEmail || (!loweredEmail && matchesName);
      });
      const confirmed = relevant.filter(
        (booking) => booking.status === "Confirmed"
      );
      const bookingCount = confirmed.length;

      const rewardKey = buildRewardKey(userId);
      let previous: RewardEntry[] = [];
      if (typeof window !== "undefined") {
        try {
          const stored = localStorage.getItem(rewardKey);
          if (stored) {
            previous = JSON.parse(stored) as RewardEntry[];
          }
        } catch (error) {
          console.warn("Failed to parse stored reward codes", error);
        }
      }
      const previousIndex = new Map(
        previous.map((entry) => [entry.code, entry])
      );
      const now = Date.now();

      const nextEntries = rewardTiers
        .filter((tier) => bookingCount >= tier.threshold)
        .map<RewardEntry>((tier) => {
          const prior = previousIndex.get(tier.code);
          if (prior && prior.expiresAt > now) {
            return {
              ...prior,
              label: tier.label,
              description: tier.description,
            };
          }
          return {
            code: tier.code,
            label: tier.label,
            description: tier.description,
            unlockedAt: now,
            expiresAt: now + REWARD_DURATION_MS,
            type: tier.type,
            value: tier.value,
          };
        });

      const activeEntries = nextEntries.filter(
        (entry) => entry.expiresAt > now
      );
      const expiredEntries = nextEntries.filter(
        (entry) => entry.expiresAt <= now
      );

      if (typeof window !== "undefined") {
        localStorage.setItem(rewardKey, JSON.stringify(nextEntries));
        localStorage.setItem(
          STORE_ACTIVE_REWARD_CODES_STORAGE_KEY,
          JSON.stringify(activeEntries)
        );
        window.dispatchEvent(
          new CustomEvent("tej:reward-codes", { detail: activeEntries })
        );
      }

      setState({
        loading: false,
        bookingCount,
        active: activeEntries,
        expired: expiredEntries,
      });
    } catch (error) {
      console.error("[storefront] reward sync error", error);
      setState({
        loading: false,
        bookingCount: 0,
        active: [],
        expired: [],
        error: "Unable to load booking rewards right now.",
      });
    }
  }, [loweredEmail, loweredName, userId]);

  useEffect(() => {
    void syncRewards();
  }, [syncRewards]);

  return {
    ...state,
    refresh: syncRewards,
  };
};

const formatDate = (timestamp: number) =>
  new Date(timestamp).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

const ProfileDetailsForm = ({
  userName,
  userEmail,
  profile,
  setProfile,
  initialProfile,
  saveProfile,
}: {
  userName: string;
  userEmail: string;
  profile: ProfileDetails;
  setProfile: React.Dispatch<React.SetStateAction<ProfileDetails>>;
  initialProfile: ProfileDetails;
  saveProfile: (details: ProfileDetails) => void;
}) => {
  const [isSaving, setIsSaving] = useState(false);

  const hasChanges = useMemo(() => {
    return JSON.stringify(profile) !== JSON.stringify(initialProfile);
  }, [profile, initialProfile]);

  const handleChange = <Key extends keyof ProfileDetails>(
    key: Key,
    value: ProfileDetails[Key]
  ) => {
    setProfile((prev) => ({
      ...prev,
      [key]: typeof value === "string" ? value : value ?? "",
    }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    try {
      saveProfile(profile);
      toast({
        title: "Profile updated",
        description: "Your saloon preferences have been saved.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = () => {
    setProfile(initialProfile);
  };

  return (
    <Card className="border border-border/40 bg-background/85 shadow-elegant backdrop-blur">
      <CardHeader>
        <CardTitle className="text-xl font-semibold text-foreground">
          saloon profile
        </CardTitle>
        <CardDescription className="text-sm text-muted-foreground">
          Share the details our salon team needs to tailor every visit and
          saloon delivery.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-6" onSubmit={handleSubmit}>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
                Name
              </Label>
              <p className="rounded-xl border border-border/50 bg-muted/10 px-4 py-3 text-sm font-medium text-foreground shadow-sm">
                {userName}
              </p>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
                Email
              </Label>
              <p className="rounded-xl border border-border/50 bg-muted/10 px-4 py-3 text-sm font-medium text-foreground shadow-sm">
                {userEmail}
              </p>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label
                htmlFor="profile-phone"
                className="text-xs uppercase tracking-[0.24em] text-muted-foreground"
              >
                Primary phone
              </Label>
              <Input
                id="profile-phone"
                type="tel"
                placeholder="Preferred saloon number"
                value={profile.phone}
                onChange={(event) => handleChange("phone", event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label
                htmlFor="profile-alt-phone"
                className="text-xs uppercase tracking-[0.24em] text-muted-foreground"
              >
                Secondary phone (optional)
              </Label>
              <Input
                id="profile-alt-phone"
                type="tel"
                placeholder="Backup contact line"
                value={profile.secondaryPhone}
                onChange={(event) =>
                  handleChange("secondaryPhone", event.target.value)
                }
              />
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
                Contact preference
              </Label>
              <Select
                value={profile.contactPreference}
                onValueChange={(value) =>
                  handleChange("contactPreference", value)
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select preference" />
                </SelectTrigger>
                <SelectContent>
                  {contactPreferences.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
                Preferred branch
              </Label>
              <Select
                value={profile.preferredBranch}
                onValueChange={(value) =>
                  handleChange("preferredBranch", value)
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select lounge" />
                </SelectTrigger>
                <SelectContent>
                  {branches.map((branch) => (
                    <SelectItem key={branch} value={branch}>
                      {branch}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label
                htmlFor="profile-stylist"
                className="text-xs uppercase tracking-[0.24em] text-muted-foreground"
              >
                Preferred stylist (optional)
              </Label>
              <Input
                id="profile-stylist"
                placeholder="e.g. Chioma, Folake"
                value={profile.preferredStylist}
                onChange={(event) =>
                  handleChange("preferredStylist", event.target.value)
                }
              />
            </div>
            <div className="space-y-2">
              <Label
                htmlFor="profile-birthday"
                className="text-xs uppercase tracking-[0.24em] text-muted-foreground"
              >
                Birthday (optional)
              </Label>
              <Input
                id="profile-birthday"
                type="date"
                value={profile.birthday}
                onChange={(event) =>
                  handleChange("birthday", event.target.value)
                }
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="profile-address"
              className="text-xs uppercase tracking-[0.24em] text-muted-foreground"
            >
              saloon delivery address
            </Label>
            <Textarea
              id="profile-address"
              placeholder="Apartment, estate, access instructions"
              value={profile.address}
              onChange={(event) => handleChange("address", event.target.value)}
              rows={3}
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
                Hair or beauty focus
              </Label>
              <Select
                value={profile.hairGoals || hairFocusOptions[0]}
                onValueChange={(value) => handleChange("hairGoals", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select focus" />
                </SelectTrigger>
                <SelectContent>
                  {hairFocusOptions.map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label
                htmlFor="profile-instagram"
                className="text-xs uppercase tracking-[0.24em] text-muted-foreground"
              >
                Instagram handle (optional)
              </Label>
              <Input
                id="profile-instagram"
                placeholder="@tejexperience"
                value={profile.instagram}
                onChange={(event) =>
                  handleChange("instagram", event.target.value)
                }
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="profile-allergies"
              className="text-xs uppercase tracking-[0.24em] text-muted-foreground"
            >
              Allergies or sensitivities
            </Label>
            <Textarea
              id="profile-allergies"
              placeholder="List any allergies, sensitivities, or ingredient preferences."
              value={profile.allergies}
              onChange={(event) =>
                handleChange("allergies", event.target.value)
              }
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="profile-notes"
              className="text-xs uppercase tracking-[0.24em] text-muted-foreground"
            >
              saloon notes
            </Label>
            <Textarea
              id="profile-notes"
              placeholder="Tell us how to prepare your suite, beverages, or music preferences."
              value={profile.notes}
              onChange={(event) => handleChange("notes", event.target.value)}
              rows={4}
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="submit"
              className="rounded-full bg-primary px-6 text-primary-foreground hover:bg-primary/90"
              disabled={!hasChanges || isSaving}
            >
              {isSaving ? "Saving..." : "Save saloon profile"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={handleReset}
              disabled={!hasChanges || isSaving}
            >
              Reset
            </Button>
            <span className="text-xs text-muted-foreground">
              Stored on this device until the full saloon directory launches.
            </span>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

const RewardCodesCard = ({
  state,
  onRefresh,
}: {
  state: RewardState;
  onRefresh: () => Promise<void>;
}) => {
  const { loading, error, bookingCount, active, expired } = state;

  return (
    <Card className="border border-border/40 bg-background/80 shadow-elegant backdrop-blur">
      <CardHeader>
        <CardTitle className="text-xl font-semibold text-foreground">
          Complimentary reward codes
        </CardTitle>
        <CardDescription className="text-sm text-muted-foreground">
          Unlock member savings as you confirm appointments. Codes expire
          fourteen days after they appear here.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
          <span>
            Confirmed bookings:{" "}
            <span className="font-semibold text-foreground">
              {bookingCount}
            </span>
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void onRefresh()}
            disabled={loading}
          >
            Refresh rewards
          </Button>
        </div>

        <Separator className="bg-border/40" />

        {error ? (
          <p className="rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {error}
          </p>
        ) : active.length === 0 && !loading ? (
          <p className="text-sm text-muted-foreground">
            No complimentary codes yet. Confirm a booking to unlock your first
            reward.
          </p>
        ) : null}

        {loading && (
          <p className="text-sm text-muted-foreground">Checking rewards...</p>
        )}

        {active.length > 0 && (
          <div className="space-y-3">
            {active.map((reward) => (
              <div
                key={reward.code}
                className="rounded-2xl border border-primary/20 bg-primary/5 px-4 py-3 text-sm text-muted-foreground"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <Badge className="border border-primary/40 bg-primary/15 text-primary">
                    {reward.code}
                  </Badge>
                  <span className="text-xs uppercase tracking-[0.2em] text-primary">
                    Expires {formatDate(reward.expiresAt)}
                  </span>
                </div>
                <p className="mt-2 font-medium text-foreground">
                  {reward.label}
                </p>
                <p>{reward.description}</p>
              </div>
            ))}
          </div>
        )}

        {expired.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
              Expired codes
            </p>
            <div className="space-y-2">
              {expired.map((reward) => (
                <div
                  key={`${reward.code}-expired`}
                  className="rounded-2xl border border-border/30 bg-muted/10 px-4 py-3 text-xs text-muted-foreground"
                >
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{reward.code}</Badge>
                    <span>Expired {formatDate(reward.expiresAt)}</span>
                  </div>
                  <p className="mt-1 text-sm">{reward.label}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export const StorefrontProfile = () => {
  const { user } = useUser();
  const userId = user?.id;
  const primaryEmail =
    user?.primaryEmailAddress?.emailAddress ??
    user?.emailAddresses?.[0]?.emailAddress ??
    "";
  const derivedNameParts = [user?.firstName ?? "", user?.lastName ?? ""].filter(
    Boolean
  );
  const displayName =
    user?.fullName ??
    (derivedNameParts.length
      ? derivedNameParts.join(" ")
      : user?.username ?? "TEJ Guest");

  const { profile, setProfile, initialProfile, save } =
    useStoredProfile(userId);
  const rewardState = useRewardCodes(userId, primaryEmail, displayName);

  return (
    <div className="mx-auto w-full space-y-10 px-4 pb-16 pt-10 sm:px-6 lg:px-8 xl:px-12">
      <div className="space-y-2">
        <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
          Profile
        </p>
        <h1 className="text-3xl font-semibold text-foreground">
          saloon preferences
        </h1>
        <p className="text-sm text-muted-foreground">
          Keep your saloon contact information and preferences up to date so
          every visit feels bespoke.
        </p>
      </div>

      <SignedOut>
        <RedirectToSignIn redirectUrl="/store/profile" />
      </SignedOut>

      <SignedIn>
        <div className="space-y-8">
          <ProfileDetailsForm
            userName={displayName}
            userEmail={primaryEmail}
            profile={profile}
            setProfile={setProfile}
            initialProfile={initialProfile}
            saveProfile={save}
          />
          <RewardCodesCard
            state={rewardState}
            onRefresh={rewardState.refresh}
          />
        </div>
      </SignedIn>
    </div>
  );
};
