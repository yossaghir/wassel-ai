import type { ModuleDomainId } from "@/types/wassel";

export type ModuleCategory =
  | "Core & Organization"
  | "Family, Health & Home"
  | "Finance & Documents"
  | "Mobility, Travel & Environment"
  | "Lifestyle, Learning & Culture";

export interface ModuleDefinition {
  id: ModuleDomainId;
  code: string; // A - T
  name: string;
  category: ModuleCategory;
  description: string;
  recommended: boolean;
  keywords: string[];
  routeKey: string;
  optionalByDefault?: boolean;
}

export const MODULE_REGISTRY: ModuleDefinition[] = [
  {
    id: "personal_org",
    code: "A",
    name: "Personal Organization",
    category: "Core & Organization",
    description: "Agenda, tasks, reminders, goals, habits, journal, and quick capture.",
    recommended: true,
    keywords: ["tasks", "todo", "reminders", "goals", "habits", "journal", "agenda", "taches", "rappel"],
    routeKey: "tasks",
  },
  {
    id: "family_social",
    code: "B",
    name: "Family & Social Life",
    category: "Family, Health & Home",
    description: "Spouse, children, parents, birthdays, anniversaries, school schedules, and commitments.",
    recommended: true,
    keywords: ["family", "spouse", "child", "birthday", "anniversary", "parents", "famille", "enfant"],
    routeKey: "family",
  },
  {
    id: "child_health",
    code: "C",
    name: "Child Health",
    category: "Family, Health & Home",
    description: "Pediatric appointments, vaccinations, growth records, sleep, allergies, and feeding.",
    recommended: false,
    keywords: ["pediatric", "vaccine", "growth", "child health", "baby", "allergies"],
    routeKey: "family",
  },
  {
    id: "pet_care",
    code: "D",
    name: "Pet Care",
    category: "Family, Health & Home",
    description: "Named pet profiles, feeding, food inventory, vaccinations, and vet visits.",
    recommended: true,
    keywords: ["pet", "dog", "cat", "vet", "feeding", "simba", "animal", "veterinaire"],
    routeKey: "pets",
  },
  {
    id: "personal_finance",
    code: "E",
    name: "Personal Finance",
    category: "Finance & Documents",
    description: "Income, expenses, budgets, accounts, transfers, savings goals, and multi-currency reports.",
    recommended: true,
    keywords: ["money", "finance", "budget", "expense", "income", "bank", "savings", "mad", "usd", "depense"],
    routeKey: "finances",
  },
  {
    id: "communication",
    code: "F",
    name: "Communication",
    category: "Core & Organization",
    description: "Universal inbox, message summaries, draft replies, commitment & scam detection.",
    recommended: true,
    keywords: ["messages", "email", "whatsapp", "sms", "inbox", "draft", "reply"],
    routeKey: "messages",
  },
  {
    id: "health_prevention",
    code: "G",
    name: "Health & Prevention",
    category: "Family, Health & Home",
    description: "Medication reminders, stock alerts, prescriptions, appointments, and pharmacy info.",
    recommended: true,
    keywords: ["medication", "medicine", "doctor", "pharmacy", "health", "prescription", "medicament"],
    routeKey: "medications",
  },
  {
    id: "home_everyday",
    code: "H",
    name: "Home & Everyday Life",
    category: "Family, Health & Home",
    description: "Home safety checklist (gas, doors, appliances), groceries, deliveries, and maintenance.",
    recommended: true,
    keywords: ["home", "safety", "gas", "grocery", "shopping", "kitchen", "checklist", "maison"],
    routeKey: "home-safety",
  },
  {
    id: "mobility_garage",
    code: "I",
    name: "Mobility & Garage",
    category: "Mobility, Travel & Environment",
    description: "Vehicles, fuel, mileage, oil changes, insurance, and mechanic repair tracking.",
    recommended: true,
    keywords: ["car", "vehicle", "garage", "mechanic", "oil", "fuel", "tire", "voiture", "mecanicien"],
    routeKey: "garage",
  },
  {
    id: "travel_tourism",
    code: "J",
    name: "Travel & Tourism",
    category: "Mobility, Travel & Environment",
    description: "Flights, trains, ferries, checklists, travel budget, and Travel Guardian.",
    recommended: true,
    keywords: ["travel", "flight", "trip", "hotel", "passport", "visa", "voyage", "vol"],
    routeKey: "travel",
  },
  {
    id: "weather_safety",
    code: "K",
    name: "Weather & Safety",
    category: "Mobility, Travel & Environment",
    description: "Forecasts vs observed weather, rain alerts, air quality, and official emergency alerts.",
    recommended: true,
    keywords: ["weather", "rain", "storm", "forecast", "temperature", "meteo", "pluie"],
    routeKey: "weather",
  },
  {
    id: "marine_fishing",
    code: "L",
    name: "Marine & Fishing",
    category: "Mobility, Travel & Environment",
    description: "Tides, swell, wind, port closures, boat maintenance, and catch logs.",
    recommended: false,
    keywords: ["marine", "fishing", "sea", "tide", "wave", "boat", "port"],
    routeKey: "weather",
  },
  {
    id: "sport_nutrition",
    code: "M",
    name: "Sport & Nutrition",
    category: "Lifestyle, Learning & Culture",
    description: "Exercise plans, hydration, weight tracking, recovery, and meal prep.",
    recommended: false,
    keywords: ["sport", "workout", "fitness", "gym", "hydration", "nutrition", "exercise"],
    routeKey: "sport",
  },
  {
    id: "reading_education",
    code: "N",
    name: "Reading & Education",
    category: "Lifestyle, Learning & Culture",
    description: "Personal library, page tracking, reading goals, book notes, and learning plans.",
    recommended: true,
    keywords: ["reading", "book", "study", "course", "exam", "library", "lecture", "livre"],
    routeKey: "reading",
  },
  {
    id: "news_tech",
    code: "O",
    name: "News, Science & Tech",
    category: "Lifestyle, Learning & Culture",
    description: "Curated news, source comparison, AI & medical research watch, podcasts.",
    recommended: false,
    keywords: ["news", "science", "tech", "ai", "podcast", "rss", "actualites"],
    routeKey: "news",
  },
  {
    id: "sports_live",
    code: "P",
    name: "Sports Live",
    category: "Lifestyle, Learning & Culture",
    description: "Favorite teams, match schedules, live scores, and spoiler protection.",
    recommended: false,
    keywords: ["football", "soccer", "match", "scores", "team", "sports"],
    routeKey: "news",
  },
  {
    id: "professional_life",
    code: "Q",
    name: "Professional Life",
    category: "Core & Organization",
    description: "Shifts, clients, projects, invoices, stock, and profession-specific workflows.",
    recommended: false,
    keywords: ["work", "job", "client", "invoice", "shift", "profession", "travail"],
    routeKey: "tasks",
  },
  {
    id: "admin_documents",
    code: "R",
    name: "Administration & Docs",
    category: "Finance & Documents",
    description: "IDs, passports, licenses, expiration alerts, renewal history, and vault.",
    recommended: true,
    keywords: ["documents", "passport", "id", "license", "contract", "renewal", "vault", "papiers"],
    routeKey: "documents",
  },
  {
    id: "religion_cultural",
    code: "S",
    name: "Religion & Cultural Life",
    category: "Lifestyle, Learning & Culture",
    description: "Optional cultural & Islamic calendars, prayer times, and Friday prayer availability rule.",
    recommended: false,
    optionalByDefault: true,
    keywords: ["prayer", "friday", "ramadan", "religion", "cultural", "jumuah", "priere"],
    routeKey: "calendar",
  },
  {
    id: "accessibility_tools",
    code: "T",
    name: "Accessibility",
    category: "Core & Organization",
    description: "Voice control, screen reader guidance, document readout, high-contrast & 200% text.",
    recommended: true,
    keywords: ["accessibility", "voice", "screen reader", "contrast", "braille", "talkback"],
    routeKey: "settings",
  },
];

export function searchModulesNaturalLanguage(query: string): ModuleDefinition[] {
  const q = query.trim().toLowerCase();
  if (!q) return MODULE_REGISTRY;
  return MODULE_REGISTRY.filter((m) => {
    const haystack = `${m.name} ${m.description} ${m.category} ${m.keywords.join(" ")}`.toLowerCase();
    return q.split(/\s+/).some((token) => token.length > 1 && haystack.includes(token));
  });
}
