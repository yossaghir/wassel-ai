export type LanguageCode =
  | "en"
  | "fr"
  | "ary-arab"
  | "ary-latn"
  | "ar"
  | "es"
  | "it"
  | "de"
  | "pt"
  | "tr"
  | "ru"
  | "zh"
  | "ja"
  | "ko"
  | "hi"
  | "ur"
  | "zgh";

export type InterfaceMode = "simple" | "intelligent" | "expert";
export type ThemeMode = "dark-emerald" | "light";
export type AccessibilityMode =
  | "standard"
  | "low-vision"
  | "full-voice"
  | "high-contrast"
  | "large-text";

export type AutonomyLevel = "manual" | "assisted" | "controlled_automatic";
export type PrimaryTab = "home" | "messages" | "assistant" | "calendar" | "more";

export type NotificationFrequency =
  | "all"
  | "important"
  | "daily_digest"
  | "weekly_digest"
  | "none";

export type NotificationPriority = "emergency" | "important" | "normal" | "information";

export type ActionStatus =
  | "pending"
  | "in_progress"
  | "completed"
  | "partially_completed"
  | "postponed"
  | "cancelled"
  | "requires_confirmation";

export type TrustStatus =
  | "verified"
  | "requires_confirmation"
  | "estimated"
  | "cached"
  | "unavailable";

export interface TrustMetadata {
  source: string;
  retrievedAt: string;
  status: TrustStatus;
  limitations?: string;
  expiresAt?: string;
}

export type ProfessionType =
  | "doctor"
  | "engineer"
  | "teacher"
  | "student"
  | "fisherman"
  | "farmer"
  | "driver"
  | "merchant"
  | "artisan"
  | "entrepreneur"
  | "employee"
  | "freelancer"
  | "retiree"
  | "other";

export type ModuleDomainId =
  | "personal_org"
  | "family_social"
  | "child_health"
  | "pet_care"
  | "personal_finance"
  | "communication"
  | "health_prevention"
  | "home_everyday"
  | "mobility_garage"
  | "travel_tourism"
  | "weather_safety"
  | "marine_fishing"
  | "sport_nutrition"
  | "reading_education"
  | "news_tech"
  | "sports_live"
  | "professional_life"
  | "admin_documents"
  | "religion_cultural"
  | "accessibility_tools";

export interface BaseRecord {
  id: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
}

export interface UserProfile extends BaseRecord {
  name: string;
  email: string;
  phone: string;
  country: string;
  workCountry?: string;
  travelCountry?: string;
  city: string;
  timezone: string;
  currency: string;
  profession: ProfessionType;
  additionalProfessions: string[];
  authMethod: "local" | "passkey" | "email" | "demo";
  isDemo: boolean;
}

export interface UserPreferences extends BaseRecord {
  language: LanguageCode;
  interfaceMode: InterfaceMode;
  theme: ThemeMode;
  autonomyLevel: AutonomyLevel;
  automationPaused: boolean;
  quietHoursStart: string; // HH:mm
  quietHoursEnd: string;   // HH:mm
  lockScreenPrivacy: boolean;
  onboardingCompleted: boolean;
  cardOrder: string[];
  hiddenCards: string[];
  permissionsGranted: {
    microphone: boolean;
    camera: boolean;
    location: boolean;
    contacts: boolean;
    notifications: boolean;
  };
  religionEnabled: boolean;
  fridayPrayerEnabled: boolean;
  fridayPrayerTime: string; // HH:mm
  rentReminderEnabled: boolean;
}

export interface AssistantProfile extends BaseRecord {
  name: string;
  voice: "warm" | "clear" | "calm" | "energetic";
  voiceSpeed: number; // 0.75 - 1.5
  dialect: string;
  communicationStyle: "friendly" | "professional" | "warm" | "direct";
  addressForm: "informal" | "formal";
  userAddressName: string;
}

export interface AccessibilityPreferences extends BaseRecord {
  mode: AccessibilityMode;
  highContrast: boolean;
  largeTextScale: number; // 100 - 200
  fullVoice: boolean;
  reducedMotion: boolean;
  screenReaderAnnouncements: boolean;
  hapticFeedback: boolean;
}

export interface UserModuleConfig extends BaseRecord {
  moduleId: ModuleDomainId;
  enabled: boolean;
  notificationLevel: NotificationFrequency;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
}

export type FamilyRelation =
  | "spouse"
  | "child"
  | "parent"
  | "grandparent"
  | "sibling"
  | "other";

export interface FamilyMember extends BaseRecord {
  name: string;
  relation: FamilyRelation;
  birthDate?: string;
  phone?: string;
  notes?: string;
  schoolSchedule?: string;
  allergies?: string;
  isEmergencyContact?: boolean;
}

export interface PetProfile extends BaseRecord {
  name: string;
  species: "cat" | "dog" | "bird" | "fish" | "other";
  breed?: string;
  birthDate?: string;
  veterinarian?: string;
  vetPhone?: string;
  carePreferences?: string;
  feedingSchedule?: string;
  foodStockDays?: number;
}

export interface TaskItem extends BaseRecord {
  title: string;
  category: string;
  moduleId: ModuleDomainId;
  status: ActionStatus;
  priority: NotificationPriority;
  dueDate?: string; // YYYY-MM-DD
  dueTime?: string; // HH:mm
  relatedPersonOrPet?: string;
  source: string;
  reminderOffsetMinutes?: number;
  notes?: string;
}

export interface ReminderItem extends BaseRecord {
  title: string;
  moduleId: ModuleDomainId;
  dueDate: string; // YYYY-MM-DD
  dueTime: string; // HH:mm
  recurrence: "once" | "daily" | "weekly" | "monthly" | "annual";
  priority: NotificationPriority;
  status: ActionStatus;
  relatedPersonOrPet?: string;
  snoozedUntil?: string;
  source: string;
}

export interface CalendarEvent extends BaseRecord {
  title: string;
  startAt: string; // ISO
  endAt: string;   // ISO
  category: string;
  moduleId: ModuleDomainId;
  location?: string;
  relatedPersonOrPet?: string;
  isFridayPrayerBlock?: boolean;
  notes?: string;
}

export interface FinanceAccount extends BaseRecord {
  name: string;
  type: "cash" | "bank" | "savings";
  balance: number;
  currency: string;
}

export interface FinanceTransaction extends BaseRecord {
  type: "income" | "expense" | "transfer";
  amount: number;
  currency: string;
  category: string;
  description: string;
  accountId: string;
  toAccountId?: string;
  date: string; // YYYY-MM-DD
  relatedPersonOrPet?: string;
}

export interface FinanceBudget extends BaseRecord {
  category: string;
  monthlyLimit: number;
  currency: string;
  monthKey: string; // YYYY-MM
}

export interface MedicationRecord extends BaseRecord {
  name: string;
  dosage: string;
  scheduleTimes: string[]; // ["09:00"]
  stockUnits: number;
  lowStockThreshold: number;
  prescriber?: string;
  notes?: string;
  lastConfirmedAt?: string;
}

export interface VehicleRecord extends BaseRecord {
  name: string;
  type: "car" | "motorcycle" | "bicycle" | "ev";
  plateNumber?: string;
  mileageKm: number;
  insuranceExpiresAt?: string;
  inspectionExpiresAt?: string;
  mechanicName?: string;
  repairStatus?: "none" | "at_mechanic" | "ready_for_pickup";
  repairQuoteAmount?: number;
  repairAdvancePaid?: number;
  expectedPickupDate?: string;
  depositDate?: string;
}

export interface TripRecord extends BaseRecord {
  title: string;
  origin: string;
  destination: string;
  startDate: string;
  endDate: string;
  budgetAmount: number;
  currency: string;
  transportMode: "flight" | "train" | "bus" | "ferry" | "car";
  checklist: { id: string; label: string; done: boolean }[];
  notes?: string;
}

export interface DocumentRecord extends BaseRecord {
  title: string;
  category: "id" | "passport" | "license" | "insurance" | "medical" | "receipt" | "contract" | "other";
  documentNumber?: string;
  expiresAt?: string;
  summary: string;
  version: number;
  tags: string[];
  encryptedNote?: boolean;
}

export interface ReadingRecord extends BaseRecord {
  title: string;
  author: string;
  totalPages: number;
  currentPage: number;
  dailyGoalMinutes: number;
  notes?: string;
}

export interface WorkoutRecord extends BaseRecord {
  title: string;
  scheduleDay: string;
  durationMinutes: number;
  hydrationLitersGoal: number;
  hydrationLitersToday: number;
  completedToday: boolean;
}

export interface MessageItem extends BaseRecord {
  channel: "whatsapp" | "sms" | "gmail" | "outlook" | "telegram" | "system";
  sender: string;
  subject?: string;
  preview: string;
  receivedAt: string;
  summary?: string;
  detectedCommitment?: string;
  scamRisk: "low" | "caution" | "high";
  draftReply?: string;
  isDemoSimulated?: boolean;
}

export interface AssistantMessage extends BaseRecord {
  role: "user" | "assistant" | "system";
  content: string;
  languageDetected?: string;
  intent?: string;
  planSteps?: string[];
  toolCalls?: {
    id: string;
    tool: string;
    args: Record<string, unknown>;
    requiresConfirmation: boolean;
    status: "pending_approval" | "executed" | "rejected" | "suggested_only";
    resultSummary?: string;
  }[];
  trust?: TrustMetadata;
}

export interface AssistantMemory extends BaseRecord {
  key: string;
  value: string;
  category: "preference" | "family" | "health" | "routine" | "contact";
  editable: boolean;
}

export interface ApprovalRequest extends BaseRecord {
  title: string;
  reason: string;
  toolName: string;
  args: Record<string, unknown>;
  riskCategory:
    | "sensitive_message"
    | "financial_transaction"
    | "deletion"
    | "medical_instruction"
    | "booking"
    | "permission_grant"
    | "standard_action";
  status: "pending" | "approved" | "rejected";
}

export interface AuditLogEntry extends BaseRecord {
  actor: "user" | "assistant" | "system";
  action: string;
  details: string;
  status: "success" | "blocked" | "pending";
}

export interface SyncQueueItem extends BaseRecord {
  idempotencyKey: string;
  entityType: string;
  entityId: string;
  operation: "upsert" | "delete";
  payload: Record<string, unknown>;
  status: "queued" | "synced" | "failed";
  retryCount: number;
  lastError?: string;
}

export interface UsageRecord extends BaseRecord {
  monthKey: string;
  aiRequests: number;
  deterministicRequests: number;
  tokensUsed: number;
  estimatedCostUsd: number;
}

export interface ContextRecommendation {
  id: string;
  title: string;
  why: string;
  moduleId: ModuleDomainId;
  priority: NotificationPriority;
  suggestedActionLabel?: string;
  suggestedActionPayload?: Record<string, unknown>;
}
