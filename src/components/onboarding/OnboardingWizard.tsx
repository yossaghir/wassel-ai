"use client";

import React, { useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Globe,
  Eye,
  Bot,
  User,
  Users,
  PawPrint,
  LayoutGrid,
  Bell,
  ShieldCheck,
  Sparkles,
  Plus,
  Trash2,
} from "lucide-react";
import { useWassel } from "@/components/providers/WasselProvider";
import { SUPPORTED_LANGUAGES } from "@/lib/i18n";
import { COUNTRY_PACKS, getCountryPack } from "@/lib/country-packs";
import { MODULE_REGISTRY } from "@/lib/modules/registry";
import type {
  AccessibilityMode,
  FamilyRelation,
  NotificationFrequency,
  PetProfile,
  ProfessionType,
} from "@/types/wassel";
import {
  EmeraldCard,
  EmeraldSelectableRow,
  PrimaryButton,
} from "@/components/ui/EmeraldPrimitives";

const SUGGESTED_ASSISTANT_NAMES = [
  "Wassel",
  "Adam",
  "Nour",
  "Sofia",
  "Lina",
  "Alex",
  "Sara",
  "Amine",
];

const PROFESSIONS: { id: ProfessionType; label: string }[] = [
  { id: "doctor", label: "Doctor" },
  { id: "engineer", label: "Engineer" },
  { id: "teacher", label: "Teacher" },
  { id: "student", label: "Student" },
  { id: "fisherman", label: "Fisherman" },
  { id: "farmer", label: "Farmer" },
  { id: "driver", label: "Driver" },
  { id: "merchant", label: "Merchant" },
  { id: "artisan", label: "Artisan" },
  { id: "entrepreneur", label: "Entrepreneur" },
  { id: "employee", label: "Employee" },
  { id: "freelancer", label: "Freelancer" },
  { id: "retiree", label: "Retiree" },
  { id: "other", label: "Other" },
];

export function OnboardingWizard() {
  const {
    workspace,
    updatePreferences,
    updateAccessibility,
    updateAssistantProfile,
    updateUserProfile,
    addFamilyMember,
    removeFamilyMember,
    addPet,
    removePet,
    toggleModule,
    setAllModules,
    updateModuleNotification,
    announce,
  } = useWassel();

  const [step, setStep] = useState(1);

  // Step 5 local state (Family)
  const [famName, setFamName] = useState("");
  const [famRel, setFamRel] = useState<FamilyRelation>("spouse");
  const [famBirth, setFamBirth] = useState("");

  // Step 6 local state (Pets)
  const [petName, setPetName] = useState("");
  const [petSpecies, setPetSpecies] = useState<PetProfile["species"]>("cat");
  const [petBreed, setPetBreed] = useState("");
  const [petVet, setPetVet] = useState("");
  const [petCare, setPetCare] = useState("");
  const [petError, setPetError] = useState("");

  if (!workspace) return null;

  const { user, preferences, assistant, accessibility, modules, familyMembers, pets } =
    workspace;

  const totalSteps = 10;
  const goNext = () => {
    const next = Math.min(totalSteps, step + 1);
    setStep(next);
    announce(`Step ${next} of ${totalSteps}`);
  };
  const goPrev = () => {
    const prev = Math.max(1, step - 1);
    setStep(prev);
    announce(`Step ${prev} of ${totalSteps}`);
  };

  const handleFinish = async () => {
    await updatePreferences({ onboardingCompleted: true });
    announce("Onboarding completed. Welcome to your personalized Home dashboard.");
  };

  const handleSelectAccessibility = async (mode: AccessibilityMode) => {
    await updateAccessibility({
      mode,
      highContrast: mode === "high-contrast",
      fullVoice: mode === "full-voice",
      largeTextScale: mode === "large-text" ? 150 : mode === "low-vision" ? 125 : 100,
    });
  };

  const handleAddFamily = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!famName.trim()) return;
    await addFamilyMember({
      name: famName.trim(),
      relation: famRel,
      birthDate: famBirth || undefined,
    });
    setFamName("");
    setFamBirth("");
  };

  const handleAddPet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!petName.trim()) {
      setPetError("Please enter your pet's name before creating a pet profile.");
      return;
    }
    setPetError("");
    await addPet({
      name: petName.trim(),
      species: petSpecies,
      breed: petBreed.trim() || undefined,
      veterinarian: petVet.trim() || undefined,
      carePreferences: petCare.trim() || undefined,
    });
    setPetName("");
    setPetBreed("");
    setPetVet("");
    setPetCare("");
  };

  const requestBrowserPermission = async (
    perm: keyof typeof preferences.permissionsGranted
  ) => {
    let granted = false;
    try {
      if (perm === "notifications" && typeof Notification !== "undefined") {
        const res = await Notification.requestPermission();
        granted = res === "granted";
      } else if (perm === "microphone" && navigator.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((t) => t.stop());
        granted = true;
      } else if (perm === "camera" && navigator.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        stream.getTracks().forEach((t) => t.stop());
        granted = true;
      } else if (perm === "location" && navigator.geolocation) {
        await new Promise<void>((resolve, reject) =>
          navigator.geolocation.getCurrentPosition(() => resolve(), reject, { timeout: 4000 })
        );
        granted = true;
      } else {
        granted = true;
      }
    } catch {
      granted = false;
    }
    await updatePreferences({
      permissionsGranted: {
        ...preferences.permissionsGranted,
        [perm]: granted,
      },
    });
  };

  const stepMeta = [
    { num: 1, title: "Language & Layout", icon: Globe },
    { num: 2, title: "Accessibility", icon: Eye },
    { num: 3, title: "Assistant Identity", icon: Bot },
    { num: 4, title: "Personal Profile", icon: User },
    { num: 5, title: "Family Identity", icon: Users },
    { num: 6, title: "Pets", icon: PawPrint },
    { num: 7, title: "Module Selection", icon: LayoutGrid },
    { num: 8, title: "Notification Preferences", icon: Bell },
    { num: 9, title: "Permissions", icon: ShieldCheck },
    { num: 10, title: "Personalized Home", icon: Sparkles },
  ];

  const CurrentIcon = stepMeta[step - 1].icon;

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[460px] flex-col justify-between px-4 py-6 safe-top safe-bottom">
      <div className="space-y-5">
        {/* Progress Header */}
        <header className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#48E5B4]">
              Step {step} of {totalSteps}
            </span>
            <button
              type="button"
              onClick={handleFinish}
              className="touch-target rounded-lg px-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              Skip & configure later
            </button>
          </div>
          <div
            className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-card)]"
            role="progressbar"
            aria-valuenow={step}
            aria-valuemin={1}
            aria-valuemax={totalSteps}
          >
            <div
              className="h-full rounded-full bg-[#48E5B4] transition-all"
              style={{ width: `${(step / totalSteps) * 100}%` }}
            />
          </div>
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#103C32] text-[#48E5B4]">
              <CurrentIcon className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-[var(--text-primary)]">
                {stepMeta[step - 1].title}
              </h1>
              <p className="text-xs text-[var(--text-secondary)]">
                All preferences remain editable anytime in Settings.
              </p>
            </div>
          </div>
        </header>

        {/* STEP 1: LANGUAGE */}
        {step === 1 && (
          <section aria-label="Language selection" className="space-y-2.5 max-h-[58vh] overflow-y-auto pr-1">
            {SUPPORTED_LANGUAGES.map((lang) => (
              <EmeraldSelectableRow
                key={lang.code}
                selected={preferences.language === lang.code}
                onToggle={() => updatePreferences({ language: lang.code })}
                title={lang.nativeLabel}
                subtitle={`${lang.label} • ${lang.dir.toUpperCase()}`}
                stateLabel={preferences.language === lang.code ? "Selected" : undefined}
              />
            ))}
          </section>
        )}

        {/* STEP 2: ACCESSIBILITY */}
        {step === 2 && (
          <section aria-label="Accessibility setup" className="space-y-2.5">
            {(
              [
                {
                  id: "standard",
                  title: "Standard Mode",
                  sub: "Balanced Dark Emerald interface with screen-reader landmarks",
                },
                {
                  id: "low-vision",
                  title: "Low-Vision Mode",
                  sub: "125% text scale, strong contrast and focus rings",
                },
                {
                  id: "full-voice",
                  title: "Full Voice Mode",
                  sub: "Voice-first controls with spoken confirmations when supported",
                },
                {
                  id: "high-contrast",
                  title: "High-Contrast Mode",
                  sub: "Maximum luminance separation and pure borders",
                },
                {
                  id: "large-text",
                  title: "Large-Text Mode",
                  sub: "150%–200% scalable typography without clipping",
                },
              ] as const
            ).map((opt) => (
              <EmeraldSelectableRow
                key={opt.id}
                selected={accessibility.mode === opt.id}
                onToggle={() => handleSelectAccessibility(opt.id)}
                title={opt.title}
                subtitle={opt.sub}
                stateLabel={accessibility.mode === opt.id ? "Active" : undefined}
              />
            ))}
          </section>
        )}

        {/* STEP 3: ASSISTANT IDENTITY */}
        {step === 3 && (
          <section aria-label="Personal assistant identity" className="space-y-4">
            <EmeraldCard className="space-y-3">
              <label
                htmlFor="asst-name"
                className="block text-sm font-semibold text-[var(--text-primary)]"
              >
                What would you like to call your personal assistant?
              </label>
              <input
                id="asst-name"
                type="text"
                value={assistant.name}
                onChange={(e) => updateAssistantProfile({ name: e.target.value || "Wassel" })}
                className="touch-target w-full rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
              />
              <div className="flex flex-wrap gap-2">
                {SUGGESTED_ASSISTANT_NAMES.map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => updateAssistantProfile({ name: n })}
                    className={`rounded-full border px-3 py-1.5 text-xs font-medium ${
                      assistant.name === n
                        ? "border-[#48E5B4] bg-[#103C32] text-[#48E5B4]"
                        : "border-[var(--border-default)] bg-[var(--bg-primary)] text-[var(--text-secondary)]"
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </EmeraldCard>

            <EmeraldCard className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="asst-voice"
                  className="mb-1 block text-xs text-[var(--text-secondary)]"
                >
                  Voice tone
                </label>
                <select
                  id="asst-voice"
                  value={assistant.voice}
                  onChange={(e) =>
                    updateAssistantProfile({
                      voice: e.target.value as typeof assistant.voice,
                    })
                  }
                  className="touch-target w-full rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
                >
                  <option value="warm">Warm</option>
                  <option value="clear">Clear</option>
                  <option value="calm">Calm</option>
                  <option value="energetic">Energetic</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="asst-style"
                  className="mb-1 block text-xs text-[var(--text-secondary)]"
                >
                  Communication style
                </label>
                <select
                  id="asst-style"
                  value={assistant.communicationStyle}
                  onChange={(e) =>
                    updateAssistantProfile({
                      communicationStyle: e.target.value as typeof assistant.communicationStyle,
                    })
                  }
                  className="touch-target w-full rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
                >
                  <option value="friendly">Friendly</option>
                  <option value="professional">Professional</option>
                  <option value="warm">Warm</option>
                  <option value="direct">Direct</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="asst-address-form"
                  className="mb-1 block text-xs text-[var(--text-secondary)]"
                >
                  Address form
                </label>
                <select
                  id="asst-address-form"
                  value={assistant.addressForm}
                  onChange={(e) =>
                    updateAssistantProfile({
                      addressForm: e.target.value as "informal" | "formal",
                    })
                  }
                  className="touch-target w-full rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
                >
                  <option value="informal">Informal (Tu)</option>
                  <option value="formal">Formal (Vous)</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="asst-speed"
                  className="mb-1 block text-xs text-[var(--text-secondary)]"
                >
                  Voice speed ({assistant.voiceSpeed}x)
                </label>
                <input
                  id="asst-speed"
                  type="range"
                  min={0.75}
                  max={1.5}
                  step={0.25}
                  value={assistant.voiceSpeed}
                  onChange={(e) =>
                    updateAssistantProfile({ voiceSpeed: Number(e.target.value) })
                  }
                  className="mt-3 w-full accent-[#48E5B4]"
                />
              </div>
              <div className="col-span-2">
                <label
                  htmlFor="asst-call-user"
                  className="mb-1 block text-xs text-[var(--text-secondary)]"
                >
                  How should {assistant.name} address you?
                </label>
                <input
                  id="asst-call-user"
                  type="text"
                  value={assistant.userAddressName}
                  onChange={(e) =>
                    updateAssistantProfile({ userAddressName: e.target.value })
                  }
                  placeholder={user.name}
                  className="touch-target w-full rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
                />
              </div>
            </EmeraldCard>
          </section>
        )}

        {/* STEP 4: PERSONAL PROFILE */}
        {step === 4 && (
          <section aria-label="Personal profile" className="space-y-3">
            <EmeraldCard className="space-y-3">
              <div>
                <label htmlFor="prof-name" className="mb-1 block text-xs text-[var(--text-secondary)]">
                  Full name
                </label>
                <input
                  id="prof-name"
                  type="text"
                  value={user.name}
                  onChange={(e) => updateUserProfile({ name: e.target.value })}
                  className="touch-target w-full rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="prof-country" className="mb-1 block text-xs text-[var(--text-secondary)]">
                    Residence Country
                  </label>
                  <select
                    id="prof-country"
                    value={user.country}
                    onChange={(e) => {
                      const pack = getCountryPack(e.target.value);
                      updateUserProfile({
                        country: pack.name,
                        currency: pack.currency,
                        timezone: pack.defaultTimezone,
                      });
                    }}
                    className="touch-target w-full rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
                  >
                    {COUNTRY_PACKS.map((p) => (
                      <option key={p.code} value={p.name}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="prof-city" className="mb-1 block text-xs text-[var(--text-secondary)]">
                    City
                  </label>
                  <input
                    id="prof-city"
                    type="text"
                    value={user.city}
                    onChange={(e) => updateUserProfile({ city: e.target.value })}
                    className="touch-target w-full rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="prof-currency" className="mb-1 block text-xs text-[var(--text-secondary)]">
                    Currency
                  </label>
                  <input
                    id="prof-currency"
                    type="text"
                    value={user.currency}
                    onChange={(e) => updateUserProfile({ currency: e.target.value.toUpperCase() })}
                    className="touch-target w-full rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="prof-job" className="mb-1 block text-xs text-[var(--text-secondary)]">
                    Profession
                  </label>
                  <select
                    id="prof-job"
                    value={user.profession}
                    onChange={(e) =>
                      updateUserProfile({ profession: e.target.value as ProfessionType })
                    }
                    className="touch-target w-full rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
                  >
                    {PROFESSIONS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="prof-tz" className="mb-1 block text-xs text-[var(--text-secondary)]">
                  Timezone
                </label>
                <input
                  id="prof-tz"
                  type="text"
                  value={user.timezone}
                  onChange={(e) => updateUserProfile({ timezone: e.target.value })}
                  className="touch-target w-full rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
                />
              </div>
            </EmeraldCard>
          </section>
        )}

        {/* STEP 5: FAMILY IDENTITY */}
        {step === 5 && (
          <section aria-label="Family identity" className="space-y-3">
            <EmeraldCard>
              <form onSubmit={handleAddFamily} className="space-y-3">
                <p className="text-xs text-[var(--text-secondary)]">
                  Optional: Add your spouse/partner, children, parents, or important relatives.
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="First name"
                    aria-label="Family member first name"
                    value={famName}
                    onChange={(e) => setFamName(e.target.value)}
                    className="touch-target rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
                  />
                  <select
                    aria-label="Relationship"
                    value={famRel}
                    onChange={(e) => setFamRel(e.target.value as FamilyRelation)}
                    className="touch-target rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
                  >
                    <option value="spouse">Spouse / Partner</option>
                    <option value="child">Child</option>
                    <option value="parent">Parent</option>
                    <option value="grandparent">Grandparent</option>
                    <option value="sibling">Sibling</option>
                    <option value="other">Other relative</option>
                  </select>
                </div>
                <div className="flex gap-2">
                  <input
                    type="date"
                    aria-label="Optional birth date"
                    value={famBirth}
                    onChange={(e) => setFamBirth(e.target.value)}
                    className="touch-target flex-1 rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
                  />
                  <PrimaryButton type="submit" variant="secondary">
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Add
                  </PrimaryButton>
                </div>
              </form>
            </EmeraldCard>

            <div className="space-y-2">
              {familyMembers.map((m) => (
                <EmeraldCard key={m.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm font-semibold">{m.name}</p>
                    <p className="text-xs text-[var(--text-secondary)] capitalize">
                      {m.relation} {m.birthDate ? `• ${m.birthDate}` : ""}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label={`Remove ${m.name}`}
                    onClick={() => removeFamilyMember(m.id)}
                    className="touch-target flex items-center justify-center rounded-xl text-[var(--status-error)]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </EmeraldCard>
              ))}
            </div>
          </section>
        )}

        {/* STEP 6: PETS */}
        {step === 6 && (
          <section aria-label="Pet setup" className="space-y-3">
            <EmeraldCard>
              <form onSubmit={handleAddPet} className="space-y-3">
                <p className="text-xs text-[var(--text-secondary)]">
                  Do you have pets? Enter the pet&apos;s name first (always required when adding a
                  pet).
                </p>
                {petError && (
                  <p role="alert" className="text-xs font-medium text-[#EF4444]">
                    {petError}
                  </p>
                )}
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Pet's name *"
                    aria-label="Pet name"
                    value={petName}
                    onChange={(e) => setPetName(e.target.value)}
                    className="touch-target rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
                  />
                  <select
                    aria-label="Species"
                    value={petSpecies}
                    onChange={(e) => setPetSpecies(e.target.value as PetProfile["species"])}
                    className="touch-target rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
                  >
                    <option value="cat">Cat</option>
                    <option value="dog">Dog</option>
                    <option value="bird">Bird</option>
                    <option value="fish">Fish</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Breed (optional)"
                    value={petBreed}
                    onChange={(e) => setPetBreed(e.target.value)}
                    className="touch-target rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Veterinarian (optional)"
                    value={petVet}
                    onChange={(e) => setPetVet(e.target.value)}
                    className="touch-target rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
                  />
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Care preferences (optional)"
                    value={petCare}
                    onChange={(e) => setPetCare(e.target.value)}
                    className="touch-target flex-1 rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
                  />
                  <PrimaryButton type="submit" variant="secondary">
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Add Pet
                  </PrimaryButton>
                </div>
              </form>
            </EmeraldCard>

            {pets.map((p) => (
              <EmeraldCard key={p.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm font-semibold">{p.name}</p>
                  <p className="text-xs text-[var(--text-secondary)] capitalize">
                    {p.species} {p.breed ? `• ${p.breed}` : ""}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label={`Remove ${p.name}`}
                  onClick={() => removePet(p.id)}
                  className="touch-target flex items-center justify-center rounded-xl text-[#EF4444]"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </EmeraldCard>
            ))}
          </section>
        )}

        {/* STEP 7: MODULE SELECTION */}
        {step === 7 && (
          <section aria-label="Module selection" className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <PrimaryButton
                variant="secondary"
                className="px-3 py-2 text-xs"
                onClick={() => setAllModules("recommended")}
              >
                Recommended
              </PrimaryButton>
              <PrimaryButton
                variant="secondary"
                className="px-3 py-2 text-xs"
                onClick={() => setAllModules("all")}
              >
                Select all
              </PrimaryButton>
              <PrimaryButton
                variant="secondary"
                className="px-3 py-2 text-xs"
                onClick={() => setAllModules("none")}
              >
                Deselect all
              </PrimaryButton>
            </div>
            <div className="max-h-[48vh] space-y-2 overflow-y-auto pr-1">
              {MODULE_REGISTRY.map((mod) => {
                const cfg = modules.find((m) => m.moduleId === mod.id);
                const enabled = cfg?.enabled ?? false;
                return (
                  <EmeraldSelectableRow
                    key={mod.id}
                    selected={enabled}
                    onToggle={() => toggleModule(mod.id, !enabled)}
                    title={mod.name}
                    subtitle={mod.description}
                    stateLabel={enabled ? "Active" : "Disabled"}
                  />
                );
              })}
            </div>
          </section>
        )}

        {/* STEP 8: NOTIFICATION PREFERENCES */}
        {step === 8 && (
          <section aria-label="Notification preferences" className="space-y-3">
            <EmeraldCard className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="quiet-start" className="mb-1 block text-xs text-[var(--text-secondary)]">
                  Quiet hours start
                </label>
                <input
                  id="quiet-start"
                  type="time"
                  value={preferences.quietHoursStart}
                  onChange={(e) => updatePreferences({ quietHoursStart: e.target.value })}
                  className="touch-target w-full rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="quiet-end" className="mb-1 block text-xs text-[var(--text-secondary)]">
                  Quiet hours end
                </label>
                <input
                  id="quiet-end"
                  type="time"
                  value={preferences.quietHoursEnd}
                  onChange={(e) => updatePreferences({ quietHoursEnd: e.target.value })}
                  className="touch-target w-full rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
                />
              </div>
            </EmeraldCard>

            <div className="max-h-[42vh] space-y-2 overflow-y-auto pr-1">
              {modules
                .filter((m) => m.enabled)
                .map((m) => {
                  const def = MODULE_REGISTRY.find((r) => r.id === m.moduleId);
                  return (
                    <EmeraldCard key={m.moduleId} className="flex items-center justify-between gap-2 py-3">
                      <span className="text-xs font-semibold">{def?.name}</span>
                      <select
                        aria-label={`Notification preference for ${def?.name}`}
                        value={m.notificationLevel}
                        onChange={(e) =>
                          updateModuleNotification(
                            m.moduleId,
                            e.target.value as NotificationFrequency
                          )
                        }
                        className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-primary)] px-2 py-1.5 text-xs"
                      >
                        <option value="all">All alerts</option>
                        <option value="important">Important only</option>
                        <option value="daily_digest">Daily digest</option>
                        <option value="weekly_digest">Weekly digest</option>
                        <option value="none">No notifications</option>
                      </select>
                    </EmeraldCard>
                  );
                })}
            </div>
          </section>
        )}

        {/* STEP 9: PERMISSIONS */}
        {step === 9 && (
          <section aria-label="Permissions" className="space-y-2.5">
            {(
              [
                {
                  key: "notifications",
                  title: "Notifications",
                  why: "Needed only to deliver scheduled browser alerts when permitted.",
                },
                {
                  key: "microphone",
                  title: "Microphone",
                  why: "Used only when you tap the emerald Assistant microphone for voice capture.",
                },
                {
                  key: "location",
                  title: "Location",
                  why: "Optional for city weather & nearby pharmacies on duty.",
                },
                {
                  key: "camera",
                  title: "Camera",
                  why: "Optional for scanning receipts or documents.",
                },
              ] as const
            ).map((p) => {
              const granted = preferences.permissionsGranted[p.key];
              return (
                <EmeraldSelectableRow
                  key={p.key}
                  selected={granted}
                  onToggle={() => requestBrowserPermission(p.key)}
                  title={p.title}
                  subtitle={p.why}
                  stateLabel={granted ? "Allowed" : "Tap to request"}
                />
              );
            })}
          </section>
        )}

        {/* STEP 10: PERSONALIZED HOME SUMMARY */}
        {step === 10 && (
          <section aria-label="Summary" className="space-y-3">
            <EmeraldCard selected className="space-y-2">
              <div className="flex items-center gap-2 text-[#48E5B4]">
                <Check className="h-5 w-5" aria-hidden="true" />
                <h2 className="text-base font-bold">Your WASSEL AI Space is Ready</h2>
              </div>
              <p className="text-sm text-[var(--text-primary)]">
                Assistant <strong>{assistant.name}</strong> is configured in{" "}
                <strong>{preferences.language.toUpperCase()}</strong> for{" "}
                <strong>
                  {user.city}, {user.country}
                </strong>{" "}
                ({user.currency}).
              </p>
              <ul className="space-y-1 text-xs text-[var(--text-secondary)]">
                <li>
                  • Active modules: {modules.filter((m) => m.enabled).length} of{" "}
                  {modules.length}
                </li>
                <li>• Family members: {familyMembers.length}</li>
                <li>• Pets: {pets.length}</li>
                <li>• Accessibility: {accessibility.mode}</li>
              </ul>
            </EmeraldCard>
          </section>
        )}
      </div>

      {/* Bottom Step Controls */}
      <footer className="mt-6 flex items-center gap-3 pt-4 border-t border-[var(--border-default)]">
        {step > 1 && (
          <PrimaryButton variant="secondary" onClick={goPrev} className="flex-1">
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </PrimaryButton>
        )}
        {step < totalSteps ? (
          <PrimaryButton onClick={goNext} className="flex-1">
            Continue
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </PrimaryButton>
        ) : (
          <PrimaryButton onClick={handleFinish} className="flex-1">
            Launch WASSEL AI
          </PrimaryButton>
        )}
      </footer>
    </main>
  );
}
