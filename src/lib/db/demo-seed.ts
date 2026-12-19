import type {
  AccessibilityPreferences,
  ApprovalRequest,
  AssistantMemory,
  AssistantMessage,
  AssistantProfile,
  AuditLogEntry,
  CalendarEvent,
  DocumentRecord,
  FamilyMember,
  FinanceAccount,
  FinanceBudget,
  FinanceTransaction,
  MedicationRecord,
  MessageItem,
  PetProfile,
  ReadingRecord,
  ReminderItem,
  TaskItem,
  TripRecord,
  UsageRecord,
  UserModuleConfig,
  UserPreferences,
  UserProfile,
  VehicleRecord,
  WorkoutRecord,
} from "@/types/wassel";
import { MODULE_REGISTRY } from "@/lib/modules/registry";
import { currentMonthKey, nowIso, todayDateKey } from "./id";

export interface WorkspaceSnapshot {
  user: UserProfile;
  preferences: UserPreferences;
  assistant: AssistantProfile;
  accessibility: AccessibilityPreferences;
  modules: UserModuleConfig[];
  familyMembers: FamilyMember[];
  pets: PetProfile[];
  tasks: TaskItem[];
  reminders: ReminderItem[];
  calendarEvents: CalendarEvent[];
  accounts: FinanceAccount[];
  transactions: FinanceTransaction[];
  budgets: FinanceBudget[];
  medications: MedicationRecord[];
  vehicles: VehicleRecord[];
  trips: TripRecord[];
  documents: DocumentRecord[];
  readingRecords: ReadingRecord[];
  workouts: WorkoutRecord[];
  messages: MessageItem[];
  assistantMessages: AssistantMessage[];
  memories: AssistantMemory[];
  approvals: ApprovalRequest[];
  auditLogs: AuditLogEntry[];
  usage: UsageRecord;
}

export function createDefaultModules(userId: string, selectedIds?: string[]): UserModuleConfig[] {
  const ts = nowIso();
  return MODULE_REGISTRY.map((mod) => ({
    id: `mod_${userId}_${mod.id}`,
    userId,
    moduleId: mod.id,
    enabled: selectedIds ? selectedIds.includes(mod.id) : mod.recommended,
    notificationLevel: mod.recommended ? "important" : "none",
    soundEnabled: true,
    vibrationEnabled: true,
    createdAt: ts,
    updatedAt: ts,
  }));
}

export function createDemoWorkspaceData(): WorkspaceSnapshot {
  const userId = "demo_user_nour";
  const ts = nowIso();
  const today = todayDateKey();
  const monthKey = currentMonthKey();

  const tomorrowDate = new Date();
  tomorrowDate.setDate(tomorrowDate.getDate() + 1);
  const tomorrow = todayDateKey(tomorrowDate);

  const nextWeekDate = new Date();
  nextWeekDate.setDate(nextWeekDate.getDate() + 5);
  const nextWeek = todayDateKey(nextWeekDate);

  const user: UserProfile = {
    id: userId,
    userId,
    name: "Karim (Demo)",
    email: "demo@wassel.ai",
    phone: "+212 600 000 000",
    country: "Morocco",
    city: "Tangier",
    timezone: "Africa/Casablanca",
    currency: "MAD",
    profession: "engineer",
    additionalProfessions: [],
    authMethod: "demo",
    isDemo: true,
    createdAt: ts,
    updatedAt: ts,
  };

  const preferences: UserPreferences = {
    id: `pref_${userId}`,
    userId,
    language: "fr",
    interfaceMode: "intelligent",
    theme: "dark-emerald",
    autonomyLevel: "assisted",
    automationPaused: false,
    quietHoursStart: "23:00",
    quietHoursEnd: "07:00",
    lockScreenPrivacy: true,
    onboardingCompleted: true,
    cardOrder: [
      "greeting",
      "weather",
      "context",
      "actions",
      "schedule",
      "finance",
      "medications",
      "travel",
    ],
    hiddenCards: [],
    permissionsGranted: {
      microphone: false,
      camera: false,
      location: false,
      contacts: false,
      notifications: false,
    },
    religionEnabled: false,
    fridayPrayerEnabled: false,
    fridayPrayerTime: "13:20",
    rentReminderEnabled: true,
    createdAt: ts,
    updatedAt: ts,
  };

  const assistant: AssistantProfile = {
    id: `asst_${userId}`,
    userId,
    name: "Nour",
    voice: "warm",
    voiceSpeed: 1.0,
    dialect: "Français / Darija",
    communicationStyle: "warm",
    addressForm: "informal",
    userAddressName: "Karim",
    createdAt: ts,
    updatedAt: ts,
  };

  const accessibility: AccessibilityPreferences = {
    id: `a11y_${userId}`,
    userId,
    mode: "standard",
    highContrast: false,
    largeTextScale: 100,
    fullVoice: false,
    reducedMotion: false,
    screenReaderAnnouncements: true,
    hapticFeedback: true,
    createdAt: ts,
    updatedAt: ts,
  };

  const familyMembers: FamilyMember[] = [
    {
      id: "fam_sara",
      userId,
      name: "Sara",
      relation: "spouse",
      notes: "Conjointe — appels familiaux & logistique maison",
      isEmergencyContact: true,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: "fam_lina",
      userId,
      name: "Lina",
      relation: "child",
      birthDate: `${new Date().getFullYear() - 7}-${nextWeek.slice(5)}`,
      schoolSchedule: "Lun–Ven 08:30–16:00",
      notes: "Anniversaire la semaine prochaine",
      createdAt: ts,
      updatedAt: ts,
    },
  ];

  const pets: PetProfile[] = [
    {
      id: "pet_simba",
      userId,
      name: "Simba",
      species: "cat",
      breed: "Européen",
      veterinarian: "Clinique Vétérinaire Détroit (Démo)",
      feedingSchedule: "08:00 & 13:00",
      foodStockDays: 6,
      carePreferences: "Eau fraîche matin et soir",
      createdAt: ts,
      updatedAt: ts,
    },
  ];

  const tasks: TaskItem[] = [
    {
      id: "task_med_0900",
      userId,
      title: "Prise du médicament du matin (Vitamine D)",
      category: "Santé",
      moduleId: "health_prevention",
      status: "pending",
      priority: "important",
      dueDate: today,
      dueTime: "09:00",
      source: "Demo Health Schedule",
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: "task_family_1200",
      userId,
      title: "Appel familial avec Sara & maman",
      category: "Famille",
      moduleId: "family_social",
      status: "pending",
      priority: "normal",
      dueDate: today,
      dueTime: "12:00",
      relatedPersonOrPet: "Sara",
      source: "Demo Family Routine",
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: "task_pet_1300",
      userId,
      title: "Repas de Simba",
      category: "Animaux",
      moduleId: "pet_care",
      status: "pending",
      priority: "normal",
      dueDate: today,
      dueTime: "13:00",
      relatedPersonOrPet: "Simba",
      source: "Demo Pet Schedule",
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: "task_reading_2130",
      userId,
      title: "Session de lecture (20 pages)",
      category: "Lecture",
      moduleId: "reading_education",
      status: "pending",
      priority: "information",
      dueDate: today,
      dueTime: "21:30",
      source: "Demo Reading Plan",
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: "task_safety_2230",
      userId,
      title: "Vérification sécurité maison (gaz, fenêtres, porte)",
      category: "Maison",
      moduleId: "home_everyday",
      status: "pending",
      priority: "important",
      dueDate: today,
      dueTime: "22:30",
      source: "Demo Home Safety",
      createdAt: ts,
      updatedAt: ts,
    },
  ];

  const reminders: ReminderItem[] = [
    {
      id: "rem_med_0900",
      userId,
      title: "Médicament du matin",
      moduleId: "health_prevention",
      dueDate: today,
      dueTime: "09:00",
      recurrence: "daily",
      priority: "important",
      status: "pending",
      source: "Demo Schedule",
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: "rem_call_1200",
      userId,
      title: "Appel familial",
      moduleId: "family_social",
      dueDate: today,
      dueTime: "12:00",
      recurrence: "daily",
      priority: "normal",
      status: "pending",
      relatedPersonOrPet: "Sara",
      source: "Demo Schedule",
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: "rem_simba_1300",
      userId,
      title: "Nourrir Simba",
      moduleId: "pet_care",
      dueDate: today,
      dueTime: "13:00",
      recurrence: "daily",
      priority: "normal",
      status: "pending",
      relatedPersonOrPet: "Simba",
      source: "Demo Schedule",
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: "rem_read_2130",
      userId,
      title: "Lecture du soir",
      moduleId: "reading_education",
      dueDate: today,
      dueTime: "21:30",
      recurrence: "daily",
      priority: "information",
      status: "pending",
      source: "Demo Schedule",
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: "rem_home_2230",
      userId,
      title: "Checklist sécurité maison",
      moduleId: "home_everyday",
      dueDate: today,
      dueTime: "22:30",
      recurrence: "daily",
      priority: "important",
      status: "pending",
      source: "Demo Schedule",
      createdAt: ts,
      updatedAt: ts,
    },
  ];

  const calendarEvents: CalendarEvent[] = [
    {
      id: "evt_demo_1",
      userId,
      title: "Réunion projet architecture",
      startAt: `${today}T10:00:00`,
      endAt: `${today}T11:00:00`,
      category: "Travail",
      moduleId: "personal_org",
      location: "Tanger",
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: "evt_demo_2",
      userId,
      title: "Appel familial (Sara)",
      startAt: `${today}T12:00:00`,
      endAt: `${today}T12:30:00`,
      category: "Famille",
      moduleId: "family_social",
      relatedPersonOrPet: "Sara",
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: "evt_demo_3",
      userId,
      title: "Rendez-vous pédiatre Lina",
      startAt: `${tomorrow}T15:30:00`,
      endAt: `${tomorrow}T16:15:00`,
      category: "Santé enfant",
      moduleId: "child_health",
      relatedPersonOrPet: "Lina",
      location: "Tanger Centre",
      createdAt: ts,
      updatedAt: ts,
    },
  ];

  const accounts: FinanceAccount[] = [
    {
      id: "acc_bank_demo",
      userId,
      name: "Compte Principal",
      type: "bank",
      balance: 11250,
      currency: "MAD",
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: "acc_cash_demo",
      userId,
      name: "Espèces",
      type: "cash",
      balance: 850,
      currency: "MAD",
      createdAt: ts,
      updatedAt: ts,
    },
  ];

  // Recorded expenses total: 150 + 125 + 100 = 375 MAD
  const transactions: FinanceTransaction[] = [
    {
      id: "tx_demo_income",
      userId,
      type: "income",
      amount: 9500,
      currency: "MAD",
      category: "Salaire",
      description: "Revenu mensuel (Démo)",
      accountId: "acc_bank_demo",
      date: `${monthKey}-01`,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: "tx_demo_1",
      userId,
      type: "expense",
      amount: 150,
      currency: "MAD",
      category: "Santé",
      description: "Pharmacie — Médicaments",
      accountId: "acc_cash_demo",
      date: today,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: "tx_demo_2",
      userId,
      type: "expense",
      amount: 125,
      currency: "MAD",
      category: "Alimentation",
      description: "Courses marché Tanger",
      accountId: "acc_cash_demo",
      date: today,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: "tx_demo_3",
      userId,
      type: "expense",
      amount: 100,
      currency: "MAD",
      category: "Animaux",
      description: "Croquettes Simba",
      accountId: "acc_bank_demo",
      date: today,
      relatedPersonOrPet: "Simba",
      createdAt: ts,
      updatedAt: ts,
    },
  ];

  const budgets: FinanceBudget[] = [
    {
      id: "bud_demo_global",
      userId,
      category: "Global",
      monthlyLimit: 6500,
      currency: "MAD",
      monthKey,
      createdAt: ts,
      updatedAt: ts,
    },
  ];

  const medications: MedicationRecord[] = [
    {
      id: "med_demo_1",
      userId,
      name: "Vitamine D3",
      dosage: "1000 UI (selon ordonnance)",
      scheduleTimes: ["09:00"],
      stockUnits: 4,
      lowStockThreshold: 5,
      prescriber: "Dr. El Amrani",
      notes: "Stock bas — prévoir renouvellement pharmacie",
      createdAt: ts,
      updatedAt: ts,
    },
  ];

  const vehicles: VehicleRecord[] = [
    {
      id: "veh_demo_1",
      userId,
      name: "Dacia Duster (Démo)",
      type: "car",
      mileageKm: 64200,
      mechanicName: "Garage Détroit",
      repairStatus: "at_mechanic",
      repairQuoteAmount: 1400,
      repairAdvancePaid: 500,
      depositDate: today,
      expectedPickupDate: nextWeek,
      createdAt: ts,
      updatedAt: ts,
    },
  ];

  const trips: TripRecord[] = [
    {
      id: "trip_demo_1",
      userId,
      title: "Escapade à Madrid",
      origin: "Tangier",
      destination: "Madrid",
      startDate: nextWeek,
      endDate: nextWeek,
      budgetAmount: 3200,
      currency: "MAD",
      transportMode: "flight",
      checklist: [
        { id: "chk_1", label: "Passeport valide", done: true },
        { id: "chk_2", label: "Carte d'embarquement", done: false },
        { id: "chk_3", label: "Vêtements adaptés à la météo", done: false },
      ],
      createdAt: ts,
      updatedAt: ts,
    },
  ];

  const documents: DocumentRecord[] = [
    {
      id: "doc_demo_1",
      userId,
      title: "Passeport Karim (Démo)",
      category: "passport",
      expiresAt: "2028-06-15",
      summary: "Passeport biométrique valide — archivé localement",
      version: 1,
      tags: ["voyage", "identite"],
      encryptedNote: true,
      createdAt: ts,
      updatedAt: ts,
    },
  ];

  const readingRecords: ReadingRecord[] = [
    {
      id: "read_demo_1",
      userId,
      title: "Atomic Habits",
      author: "James Clear",
      totalPages: 320,
      currentPage: 145,
      dailyGoalMinutes: 20,
      notes: "Session prévue à 21:30",
      createdAt: ts,
      updatedAt: ts,
    },
  ];

  const workouts: WorkoutRecord[] = [
    {
      id: "work_demo_1",
      userId,
      title: "Marche rapide corniche Tanger",
      scheduleDay: "Mardi / Jeudi / Samedi",
      durationMinutes: 35,
      hydrationLitersGoal: 2.0,
      hydrationLitersToday: 1.2,
      completedToday: false,
      createdAt: ts,
      updatedAt: ts,
    },
  ];

  const messages: MessageItem[] = [
    {
      id: "msg_demo_1",
      userId,
      channel: "whatsapp",
      sender: "Sara",
      preview: "Peux-tu passer chercher le gâteau d'anniversaire de Lina samedi ?",
      receivedAt: ts,
      summary: "Demande logistique familiale pour l'anniversaire de Lina.",
      detectedCommitment: "Chercher le gâteau samedi",
      scamRisk: "low",
      draftReply: "Oui bien sûr, je l'ajoute à mon agenda pour samedi !",
      isDemoSimulated: true,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: "msg_demo_2",
      userId,
      channel: "gmail",
      sender: "Garage Détroit (Démo)",
      subject: "Devis révision véhicule",
      preview: "Bonjour, le véhicule est en cours de diagnostic. Retrait estimé vendredi.",
      receivedAt: ts,
      summary: "Suivi réparation véhicule — retrait prévu vendredi.",
      detectedCommitment: "Vérifier disponibilité vendredi pour récupérer la voiture",
      scamRisk: "low",
      draftReply: "Merci pour la mise à jour, je vous confirme avant vendredi.",
      isDemoSimulated: true,
      createdAt: ts,
      updatedAt: ts,
    },
  ];

  const assistantMessages: AssistantMessage[] = [
    {
      id: "amsg_demo_welcome",
      userId,
      role: "assistant",
      content:
        "Bonjour Karim ! Je suis Nour, votre assistant personnel (mode Démo). Vos 5 rappels du jour sont prêts et votre budget mensuel de 6 500 MAD compte 375 MAD dépensés à ce jour.",
      languageDetected: "fr",
      intent: "greeting",
      createdAt: ts,
      updatedAt: ts,
    },
  ];

  const memories: AssistantMemory[] = [
    {
      id: "mem_demo_1",
      userId,
      key: "Ville de résidence",
      value: "Tanger, Maroc",
      category: "preference",
      editable: true,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: "mem_demo_2",
      userId,
      key: "Animal de compagnie",
      value: "Simba (chat) — repas à 13:00",
      category: "family",
      editable: true,
      createdAt: ts,
      updatedAt: ts,
    },
  ];

  const approvals: ApprovalRequest[] = [];
  const auditLogs: AuditLogEntry[] = [
    {
      id: "aud_demo_init",
      userId,
      actor: "system",
      action: "DEMO_WORKSPACE_INITIALIZED",
      details: "Optional demo dataset loaded for Nour / Tangier / MAD.",
      status: "success",
      createdAt: ts,
      updatedAt: ts,
    },
  ];

  const usage: UsageRecord = {
    id: `usage_${userId}_${monthKey}`,
    userId,
    monthKey,
    aiRequests: 1,
    deterministicRequests: 4,
    tokensUsed: 0,
    estimatedCostUsd: 0,
    createdAt: ts,
    updatedAt: ts,
  };

  return {
    user,
    preferences,
    assistant,
    accessibility,
    modules: createDefaultModules(userId),
    familyMembers,
    pets,
    tasks,
    reminders,
    calendarEvents,
    accounts,
    transactions,
    budgets,
    medications,
    vehicles,
    trips,
    documents,
    readingRecords,
    workouts,
    messages,
    assistantMessages,
    memories,
    approvals,
    auditLogs,
    usage,
  };
}

export function createBlankWorkspaceData(partial?: {
  name?: string;
  email?: string;
  country?: string;
  city?: string;
  currency?: string;
  timezone?: string;
}): WorkspaceSnapshot {
  const userId = `user_${Date.now().toString(36)}`;
  const ts = nowIso();
  const monthKey = currentMonthKey();

  const user: UserProfile = {
    id: userId,
    userId,
    name: partial?.name || "User",
    email: partial?.email || "",
    phone: "",
    country: partial?.country || "Morocco",
    city: partial?.city || "Tangier",
    timezone: partial?.timezone || "Africa/Casablanca",
    currency: partial?.currency || "USD",
    profession: "other",
    additionalProfessions: [],
    authMethod: "local",
    isDemo: false,
    createdAt: ts,
    updatedAt: ts,
  };

  const preferences: UserPreferences = {
    id: `pref_${userId}`,
    userId,
    language: "en",
    interfaceMode: "intelligent",
    theme: "dark-emerald",
    autonomyLevel: "assisted",
    automationPaused: false,
    quietHoursStart: "23:00",
    quietHoursEnd: "07:00",
    lockScreenPrivacy: true,
    onboardingCompleted: false,
    cardOrder: [
      "greeting",
      "weather",
      "context",
      "actions",
      "schedule",
      "finance",
      "medications",
      "travel",
    ],
    hiddenCards: [],
    permissionsGranted: {
      microphone: false,
      camera: false,
      location: false,
      contacts: false,
      notifications: false,
    },
    religionEnabled: false,
    fridayPrayerEnabled: false,
    fridayPrayerTime: "13:20",
    rentReminderEnabled: false,
    createdAt: ts,
    updatedAt: ts,
  };

  const assistant: AssistantProfile = {
    id: `asst_${userId}`,
    userId,
    name: "Wassel",
    voice: "warm",
    voiceSpeed: 1.0,
    dialect: "Standard",
    communicationStyle: "warm",
    addressForm: "informal",
    userAddressName: partial?.name || "",
    createdAt: ts,
    updatedAt: ts,
  };

  const accessibility: AccessibilityPreferences = {
    id: `a11y_${userId}`,
    userId,
    mode: "standard",
    highContrast: false,
    largeTextScale: 100,
    fullVoice: false,
    reducedMotion: false,
    screenReaderAnnouncements: true,
    hapticFeedback: true,
    createdAt: ts,
    updatedAt: ts,
  };

  return {
    user,
    preferences,
    assistant,
    accessibility,
    modules: createDefaultModules(userId),
    familyMembers: [],
    pets: [],
    tasks: [],
    reminders: [],
    calendarEvents: [],
    accounts: [
      {
        id: `acc_cash_${userId}`,
        userId,
        name: "Main Account",
        type: "bank",
        balance: 0,
        currency: user.currency,
        createdAt: ts,
        updatedAt: ts,
      },
    ],
    transactions: [],
    budgets: [],
    medications: [],
    vehicles: [],
    trips: [],
    documents: [],
    readingRecords: [],
    workouts: [],
    messages: [],
    assistantMessages: [],
    memories: [],
    approvals: [],
    auditLogs: [],
    usage: {
      id: `usage_${userId}_${monthKey}`,
      userId,
      monthKey,
      aiRequests: 0,
      deterministicRequests: 0,
      tokensUsed: 0,
      estimatedCostUsd: 0,
      createdAt: ts,
      updatedAt: ts,
    },
  };
}
