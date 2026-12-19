import type { LanguageCode, ModuleDomainId } from "@/types/wassel";

export type ModuleCategory =
  | "Daily Organization"
  | "Family, Pets & Home"
  | "Health & Wellness"
  | "Money & Documents"
  | "Mobility, Travel & Weather"
  | "Knowledge & Culture";

export interface ModuleDefinition {
  id: ModuleDomainId;
  code: string; // A - T
  name: string;
  nameFr: string;
  category: ModuleCategory;
  categoryFr: string;
  description: string;
  descriptionFr: string;
  recommended: boolean;
  keywords: string[];
  routeKey: string;
  optionalByDefault?: boolean;
}

export const MODULE_CATEGORIES_ORDER: ModuleCategory[] = [
  "Daily Organization",
  "Family, Pets & Home",
  "Health & Wellness",
  "Money & Documents",
  "Mobility, Travel & Weather",
  "Knowledge & Culture",
];

export const MODULE_REGISTRY: ModuleDefinition[] = [
  {
    id: "personal_org",
    code: "A",
    name: "Tasks & Action Center",
    nameFr: "Tâches & Actions",
    category: "Daily Organization",
    categoryFr: "Organisation quotidienne",
    description: "Agenda, tasks, reminders, goals, habits, and quick capture.",
    descriptionFr: "Agenda, tâches, rappels, objectifs et capture rapide.",
    recommended: true,
    keywords: ["tasks", "todo", "reminders", "goals", "habits", "journal", "agenda", "taches", "rappel"],
    routeKey: "tasks",
  },
  {
    id: "communication",
    code: "F",
    name: "Messages & Inbox",
    nameFr: "Messages & Boîte unifiée",
    category: "Daily Organization",
    categoryFr: "Organisation quotidienne",
    description: "Message summaries, draft replies, commitment & scam checks.",
    descriptionFr: "Résumés de messages, brouillons et détection d'arnaques.",
    recommended: true,
    keywords: ["messages", "email", "whatsapp", "sms", "inbox", "draft", "reply"],
    routeKey: "messages",
  },
  {
    id: "professional_life",
    code: "Q",
    name: "Work & Profession",
    nameFr: "Vie professionnelle",
    category: "Daily Organization",
    categoryFr: "Organisation quotidienne",
    description: "Work shifts, clients, projects, invoices, and job workflows.",
    descriptionFr: "Horaires, clients, projets, factures et suivi pro.",
    recommended: false,
    keywords: ["work", "job", "client", "invoice", "shift", "profession", "travail"],
    routeKey: "tasks",
  },
  {
    id: "family_social",
    code: "B",
    name: "Family & Birthdays",
    nameFr: "Famille & Anniversaires",
    category: "Family, Pets & Home",
    categoryFr: "Famille, Animaux & Maison",
    description: "Spouse, children, parents, birthdays, and family commitments.",
    descriptionFr: "Conjoint, enfants, parents, anniversaires et engagements.",
    recommended: true,
    keywords: ["family", "spouse", "child", "birthday", "anniversary", "parents", "famille", "enfant"],
    routeKey: "family",
  },
  {
    id: "child_health",
    code: "C",
    name: "Child Health & School",
    nameFr: "Santé enfant & École",
    category: "Family, Pets & Home",
    categoryFr: "Famille, Animaux & Maison",
    description: "Pediatric visits, vaccinations, growth records, and allergies.",
    descriptionFr: "Pédiatre, vaccins, croissance, allergies et école.",
    recommended: true,
    keywords: ["pediatric", "vaccine", "growth", "child health", "baby", "allergies"],
    routeKey: "family",
  },
  {
    id: "pet_care",
    code: "D",
    name: "Pet Care",
    nameFr: "Animaux de compagnie",
    category: "Family, Pets & Home",
    categoryFr: "Famille, Animaux & Maison",
    description: "Named pet profiles, feeding times, food stock, and vet visits.",
    descriptionFr: "Profils nommés, repas, stock croquettes et vétérinaire.",
    recommended: true,
    keywords: ["pet", "dog", "cat", "vet", "feeding", "simba", "animal", "veterinaire"],
    routeKey: "pets",
  },
  {
    id: "home_everyday",
    code: "H",
    name: "Home Safety & Chores",
    nameFr: "Sécurité Maison",
    category: "Family, Pets & Home",
    categoryFr: "Famille, Animaux & Maison",
    description: "Gas, doors, windows, appliances, groceries, and home checks.",
    descriptionFr: "Gaz, portes, fenêtres, appareils, courses et entretien.",
    recommended: true,
    keywords: ["home", "safety", "gas", "grocery", "shopping", "kitchen", "checklist", "maison"],
    routeKey: "home-safety",
  },
  {
    id: "health_prevention",
    code: "G",
    name: "Medications & Health",
    nameFr: "Médicaments & Santé",
    category: "Health & Wellness",
    categoryFr: "Santé & Bien-être",
    description: "Medication reminders, stock alerts, prescriptions, and checkups.",
    descriptionFr: "Rappels de prise, stock pharmacie et ordonnances.",
    recommended: true,
    keywords: ["medication", "medicine", "doctor", "pharmacy", "health", "prescription", "medicament"],
    routeKey: "medications",
  },
  {
    id: "sport_nutrition",
    code: "M",
    name: "Sport & Hydration",
    nameFr: "Sport & Hydratation",
    category: "Health & Wellness",
    categoryFr: "Santé & Bien-être",
    description: "Workouts, daily water intake, recovery, and nutrition goals.",
    descriptionFr: "Entraînements, hydratation quotidienne et nutrition.",
    recommended: true,
    keywords: ["sport", "workout", "fitness", "gym", "hydration", "nutrition", "exercise"],
    routeKey: "sport",
  },
  {
    id: "personal_finance",
    code: "E",
    name: "Personal Finance",
    nameFr: "Finances & Budget",
    category: "Money & Documents",
    categoryFr: "Finances & Documents",
    description: "Income, expenses, monthly budgets, accounts, and transfers.",
    descriptionFr: "Revenus, dépenses, budget mensuel, comptes et virements.",
    recommended: true,
    keywords: ["money", "finance", "budget", "expense", "income", "bank", "savings", "mad", "usd", "depense"],
    routeKey: "finances",
  },
  {
    id: "admin_documents",
    code: "R",
    name: "Documents Vault",
    nameFr: "Documents & Papiers",
    category: "Money & Documents",
    categoryFr: "Finances & Documents",
    description: "IDs, passports, licenses, expiration alerts, and renewal history.",
    descriptionFr: "CNIE, passeport, permis, expirations et renouvellements.",
    recommended: true,
    keywords: ["documents", "passport", "id", "license", "contract", "renewal", "vault", "papiers"],
    routeKey: "documents",
  },
  {
    id: "mobility_garage",
    code: "I",
    name: "Vehicles & Garage",
    nameFr: "Véhicules & Garage",
    category: "Mobility, Travel & Weather",
    categoryFr: "Mobilité, Voyages & Météo",
    description: "Cars, mileage, oil changes, insurance, and mechanic tracking.",
    descriptionFr: "Voitures, kilométrage, vidange, assurance et mécanicien.",
    recommended: true,
    keywords: ["car", "vehicle", "garage", "mechanic", "oil", "fuel", "tire", "voiture", "mecanicien"],
    routeKey: "garage",
  },
  {
    id: "travel_tourism",
    code: "J",
    name: "Travel & Trips",
    nameFr: "Voyages & Billets",
    category: "Mobility, Travel & Weather",
    categoryFr: "Mobilité, Voyages & Météo",
    description: "Trips, packing checklists, travel budgets, and transport links.",
    descriptionFr: "Voyages, listes de bagages, budget et transports.",
    recommended: true,
    keywords: ["travel", "flight", "trip", "hotel", "passport", "visa", "voyage", "vol"],
    routeKey: "travel",
  },
  {
    id: "weather_safety",
    code: "K",
    name: "Weather & Safety",
    nameFr: "Météo & Alertes",
    category: "Mobility, Travel & Weather",
    categoryFr: "Mobilité, Voyages & Météo",
    description: "Forecasts, clothing tips, rain alerts, and safety advisories.",
    descriptionFr: "Prévisions, conseils tenue, pluie et vigilance.",
    recommended: true,
    keywords: ["weather", "rain", "storm", "forecast", "temperature", "meteo", "pluie"],
    routeKey: "weather",
  },
  {
    id: "marine_fishing",
    code: "L",
    name: "Marine & Fishing",
    nameFr: "Mer & Pêche",
    category: "Mobility, Travel & Weather",
    categoryFr: "Mobilité, Voyages & Météo",
    description: "Tides, swell, wind, port notices, and boat maintenance.",
    descriptionFr: "Marées, houle, vent, avis portuaires et entretien bateau.",
    recommended: false,
    keywords: ["marine", "fishing", "sea", "tide", "wave", "boat", "port"],
    routeKey: "weather",
  },
  {
    id: "reading_education",
    code: "N",
    name: "Reading & Study",
    nameFr: "Lecture & Études",
    category: "Knowledge & Culture",
    categoryFr: "Culture & Apprentissage",
    description: "Personal library, page progress, reading goals, and notes.",
    descriptionFr: "Bibliothèque, suivi de pages, objectifs et notes.",
    recommended: true,
    keywords: ["reading", "book", "study", "course", "exam", "library", "lecture", "livre"],
    routeKey: "reading",
  },
  {
    id: "news_tech",
    code: "O",
    name: "News & Science",
    nameFr: "Actualités & Tech",
    category: "Knowledge & Culture",
    categoryFr: "Culture & Apprentissage",
    description: "Curated feeds, science watch, and tech news preferences.",
    descriptionFr: "Flux d'actualités, veille scientifique et tech.",
    recommended: false,
    keywords: ["news", "science", "tech", "ai", "podcast", "rss", "actualites"],
    routeKey: "news",
  },
  {
    id: "sports_live",
    code: "P",
    name: "Sports Live",
    nameFr: "Sport en direct",
    category: "Knowledge & Culture",
    categoryFr: "Culture & Apprentissage",
    description: "Favorite teams, match schedules, and spoiler protection.",
    descriptionFr: "Équipes favorites, matchs et mode sans spoiler.",
    recommended: false,
    keywords: ["football", "soccer", "match", "scores", "team", "sports"],
    routeKey: "news",
  },
  {
    id: "religion_cultural",
    code: "S",
    name: "Religion & Cultural",
    nameFr: "Religion & Culture",
    category: "Knowledge & Culture",
    categoryFr: "Culture & Apprentissage",
    description: "Optional prayer times and Friday prayer calendar block.",
    descriptionFr: "Horaires de prière et blocage prière du vendredi (optionnel).",
    recommended: false,
    optionalByDefault: true,
    keywords: ["prayer", "friday", "ramadan", "religion", "cultural", "jumuah", "priere"],
    routeKey: "calendar",
  },
  {
    id: "accessibility_tools",
    code: "T",
    name: "Accessibility",
    nameFr: "Accessibilité",
    category: "Knowledge & Culture",
    categoryFr: "Culture & Apprentissage",
    description: "Voice mode, screen reader announcements, high-contrast & 200% text.",
    descriptionFr: "Contrôle vocal, contraste élevé et texte jusqu'à 200%.",
    recommended: true,
    keywords: ["accessibility", "voice", "screen reader", "contrast", "braille", "talkback"],
    routeKey: "settings",
  },
];

export function getLocalizedModule(mod: ModuleDefinition, lang: LanguageCode) {
  const isFr = lang === "fr" || lang === "ary-latn";
  return {
    name: isFr ? mod.nameFr : mod.name,
    category: isFr ? mod.categoryFr : mod.category,
    description: isFr ? mod.descriptionFr : mod.description,
  };
}

export function searchModulesNaturalLanguage(query: string): ModuleDefinition[] {
  const q = query.trim().toLowerCase();
  if (!q) return MODULE_REGISTRY;
  return MODULE_REGISTRY.filter((m) => {
    const haystack = `${m.name} ${m.nameFr} ${m.description} ${m.descriptionFr} ${m.category} ${m.categoryFr} ${m.keywords.join(
      " "
    )}`.toLowerCase();
    return q.split(/\s+/).some((token) => token.length > 1 && haystack.includes(token));
  });
}
