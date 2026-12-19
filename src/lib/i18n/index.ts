import type { LanguageCode } from "@/types/wassel";

export interface LanguageOption {
  code: LanguageCode;
  label: string;
  nativeLabel: string;
  dir: "ltr" | "rtl";
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: "en", label: "English", nativeLabel: "English", dir: "ltr" },
  { code: "fr", label: "French", nativeLabel: "Français", dir: "ltr" },
  { code: "ary-arab", label: "Moroccan Darija (Arabic)", nativeLabel: "الدارجة المغربية", dir: "rtl" },
  { code: "ary-latn", label: "Moroccan Darija (Latin)", nativeLabel: "Darija (Latin)", dir: "ltr" },
  { code: "ar", label: "Arabic", nativeLabel: "العربية", dir: "rtl" },
  { code: "es", label: "Spanish", nativeLabel: "Español", dir: "ltr" },
  { code: "it", label: "Italian", nativeLabel: "Italiano", dir: "ltr" },
  { code: "de", label: "German", nativeLabel: "Deutsch", dir: "ltr" },
  { code: "pt", label: "Portuguese", nativeLabel: "Português", dir: "ltr" },
  { code: "tr", label: "Turkish", nativeLabel: "Türkçe", dir: "ltr" },
  { code: "ru", label: "Russian", nativeLabel: "Русский", dir: "ltr" },
  { code: "zh", label: "Chinese", nativeLabel: "中文", dir: "ltr" },
  { code: "ja", label: "Japanese", nativeLabel: "日本語", dir: "ltr" },
  { code: "ko", label: "Korean", nativeLabel: "한국어", dir: "ltr" },
  { code: "hi", label: "Hindi", nativeLabel: "हिन्दी", dir: "ltr" },
  { code: "ur", label: "Urdu", nativeLabel: "اردو", dir: "rtl" },
  { code: "zgh", label: "Amazigh", nativeLabel: "ⵜⴰⵎⴰⵣⵉⵖⵜ / Tamazight", dir: "ltr" },
];

export function getLanguageDir(code: LanguageCode): "ltr" | "rtl" {
  return SUPPORTED_LANGUAGES.find((l) => l.code === code)?.dir ?? "ltr";
}

export interface TranslationDictionary {
  slogan: string;
  navHome: string;
  navMessages: string;
  navAssistant: string;
  navCalendar: string;
  navMore: string;
  greetingMorning: string;
  greetingAfternoon: string;
  greetingEvening: string;
  greetingNight: string;
  phaseMorning: string;
  phaseAfternoon: string;
  phaseEvening: string;
  phaseNight: string;
  actionCenter: string;
  pendingActions: string;
  completedLabel: string;
  selectedLabel: string;
  offlineBanner: string;
  onlineBanner: string;
  demoBadge: string;
  searchPlaceholder: string;
  askAssistantPlaceholder: string;
  startDemo: string;
  startFresh: string;
  continueBtn: string;
  skipBtn: string;
  backBtn: string;
  finishBtn: string;
  completeBtn: string;
  postponeBtn: string;
  undoBtn: string;
  cancelBtn: string;
  approveBtn: string;
  rejectBtn: string;
  automationPaused: string;
  copyright: string;
  todaySchedule: string;
  financialOverview: string;
  spentThisMonth: string;
  monthlyBudget: string;
  remainingLabel: string;
  medicationsTitle: string;
  upcomingTrip: string;
  viewAll: string;
  manageLabel: string;
  openCalendar: string;
  moreTitle: string;
  moreSubtitle: string;
  activeModulesLabel: string;
  inactiveModulesLabel: string;
  enableModuleBtn: string;
  platformToolsLabel: string;
  tapToSpeak: string;
  listeningNow: string;
  tapToStop: string;
}

const EN: TranslationDictionary = {
  slogan: "ONE ASSISTANT. YOUR ENTIRE LIFE.",
  navHome: "Home",
  navMessages: "Messages",
  navAssistant: "Assistant",
  navCalendar: "Calendar",
  navMore: "More",
  greetingMorning: "Good morning",
  greetingAfternoon: "Good afternoon",
  greetingEvening: "Good evening",
  greetingNight: "Good night",
  phaseMorning: "Morning Briefing",
  phaseAfternoon: "Afternoon Focus",
  phaseEvening: "Evening Review",
  phaseNight: "Night Safety & Wind-Down",
  actionCenter: "Action Center",
  pendingActions: "Pending Actions",
  completedLabel: "Completed",
  selectedLabel: "Selected",
  offlineBanner: "Offline mode — Local data active, changes queued",
  onlineBanner: "Connected & synced",
  demoBadge: "DEMO",
  searchPlaceholder: "Search tasks, categories, family, or finances...",
  askAssistantPlaceholder: "Message or ask anything...",
  startDemo: "Try Demo Profile (Nour)",
  startFresh: "Create Personal Account",
  continueBtn: "Continue",
  skipBtn: "Skip & configure later",
  backBtn: "Back",
  finishBtn: "Launch WASSEL AI",
  completeBtn: "Complete",
  postponeBtn: "Postpone",
  undoBtn: "Undo",
  cancelBtn: "Cancel",
  approveBtn: "Approve",
  rejectBtn: "Reject",
  automationPaused: "Paused",
  copyright: "© 2026 WASSEL AI. All rights reserved.",
  todaySchedule: "Today's Schedule",
  financialOverview: "Budget & Spending",
  spentThisMonth: "Spent this month",
  monthlyBudget: "Monthly budget",
  remainingLabel: "Remaining",
  medicationsTitle: "Medications",
  upcomingTrip: "Upcoming Trip",
  viewAll: "View all",
  manageLabel: "Manage",
  openCalendar: "Open",
  moreTitle: "All Categories & Tools",
  moreSubtitle: "Every life area organized clearly in one place",
  activeModulesLabel: "Enabled Categories",
  inactiveModulesLabel: "Available to Enable",
  enableModuleBtn: "Enable",
  platformToolsLabel: "Account & System",
  tapToSpeak: "Tap mic to speak",
  listeningNow: "Listening...",
  tapToStop: "Stop",
};

const FR: TranslationDictionary = {
  slogan: "UN ASSISTANT. TOUTE VOTRE VIE.",
  navHome: "Accueil",
  navMessages: "Messages",
  navAssistant: "Assistant",
  navCalendar: "Agenda",
  navMore: "Plus",
  greetingMorning: "Bonjour",
  greetingAfternoon: "Bon après-midi",
  greetingEvening: "Bonsoir",
  greetingNight: "Bonne nuit",
  phaseMorning: "Briefing du matin",
  phaseAfternoon: "Priorités de l'après-midi",
  phaseEvening: "Bilan du soir",
  phaseNight: "Sécurité maison & nuit",
  actionCenter: "Actions du jour",
  pendingActions: "Actions en attente",
  completedLabel: "Terminé",
  selectedLabel: "Sélectionné",
  offlineBanner: "Hors ligne — Données locales actives",
  onlineBanner: "Connecté et synchronisé",
  demoBadge: "DÉMO",
  searchPlaceholder: "Rechercher une catégorie, tâche, dépense...",
  askAssistantPlaceholder: "Écrivez ou parlez librement...",
  startDemo: "Découvrir la Démo (Nour)",
  startFresh: "Créer mon compte personnel",
  continueBtn: "Continuer",
  skipBtn: "Configurer plus tard",
  backBtn: "Retour",
  finishBtn: "Lancer WASSEL AI",
  completeBtn: "Terminer",
  postponeBtn: "Reporter",
  undoBtn: "Annuler",
  cancelBtn: "Supprimer",
  approveBtn: "Approuver",
  rejectBtn: "Refuser",
  automationPaused: "En pause",
  copyright: "© 2026 WASSEL AI. All rights reserved.",
  todaySchedule: "Rendez-vous du jour",
  financialOverview: "Budget & Dépenses",
  spentThisMonth: "Dépensé ce mois",
  monthlyBudget: "Budget mensuel",
  remainingLabel: "Reste disponible",
  medicationsTitle: "Médicaments",
  upcomingTrip: "Voyage prévu",
  viewAll: "Tout voir",
  manageLabel: "Gérer",
  openCalendar: "Ouvrir",
  moreTitle: "Catégories & Outils",
  moreSubtitle: "Tous vos domaines organisés clairement",
  activeModulesLabel: "Catégories actives",
  inactiveModulesLabel: "Autres catégories disponibles",
  enableModuleBtn: "Activer",
  platformToolsLabel: "Compte & Système",
  tapToSpeak: "Appuyez pour parler",
  listeningNow: "Écoute en cours...",
  tapToStop: "Arrêter",
};

const AR: TranslationDictionary = {
  ...EN,
  slogan: "مساعد واحد. حياتك بأكملها.",
  navHome: "الرئيسية",
  navMessages: "الرسائل",
  navAssistant: "المساعد",
  navCalendar: "التقويم",
  navMore: "المزيد",
  greetingMorning: "صباح الخير",
  greetingAfternoon: "مساء الخير",
  greetingEvening: "مساء النور",
  greetingNight: "ليلة سعيدة",
  phaseMorning: "ملخص الصباح",
  phaseAfternoon: "مهام بعد الظهر",
  phaseEvening: "مراجعة المساء",
  phaseNight: "أمان المنزل والنوم",
  actionCenter: "مركز الإجراءات",
  pendingActions: "الإجراءات المعلقة",
  completedLabel: "مكتمل",
  selectedLabel: "محدد",
  offlineBanner: "وضع عدم الاتصال — البيانات المحلية نشطة",
  onlineBanner: "متصل ومتزامن",
  demoBadge: "تجريبي",
  searchPlaceholder: "ابحث في الفئات، المهام، المالية...",
  askAssistantPlaceholder: "اكتب أو تحدث مع مساعدك...",
  startDemo: "تجربة الحساب التجريبي (نور)",
  startFresh: "إنشاء حسابي الشخصي",
  continueBtn: "متابعة",
  skipBtn: "تخطي والإعداد لاحقاً",
  backBtn: "رجوع",
  finishBtn: "تشغيل WASSEL AI",
  completeBtn: "إكمال",
  postponeBtn: "تأجيل",
  undoBtn: "تراجع",
  cancelBtn: "إلغاء",
  approveBtn: "موافقة",
  rejectBtn: "رفض",
  automationPaused: "متوقف مؤقتاً",
  todaySchedule: "مواعيد اليوم",
  financialOverview: "الميزانية والمصاريف",
  spentThisMonth: "المصاريف هذا الشهر",
  monthlyBudget: "الميزانية الشهرية",
  remainingLabel: "المتبقي",
  medicationsTitle: "الأدوية",
  upcomingTrip: "الرحلة القادمة",
  viewAll: "عرض الكل",
  manageLabel: "إدارة",
  openCalendar: "فتح",
  moreTitle: "جميع الفئات والأدوات",
  moreSubtitle: "كل مجالات حياتك منظمة بوضوح",
  activeModulesLabel: "الفئات المفعّلة",
  inactiveModulesLabel: "فئات متاحة للتفعيل",
  enableModuleBtn: "تفعيل",
  platformToolsLabel: "الحساب والنظام",
  tapToSpeak: "اضغط للتحدث",
  listeningNow: "جاري الاستماع...",
  tapToStop: "إيقاف",
};

const ARY_LATN: TranslationDictionary = {
  ...FR,
  slogan: "MOSSAID WA7ED. 7YATEK KAMLA.",
  navHome: "Dar",
  navMessages: "Rissalat",
  navAssistant: "Mossaïd",
  navCalendar: "Agenda",
  navMore: "Kter",
  greetingMorning: "Sbah lkhir",
  greetingAfternoon: "Msa lkhir",
  greetingEvening: "Msa nour",
  greetingNight: "Tisbah ala khir",
  completedLabel: "Kmelt",
  selectedLabel: "Mkhtar",
  askAssistantPlaceholder: "Kteb ola hder m3a l-mossaïd...",
  tapToSpeak: "Wrek bash thder",
  listeningNow: "Kansme3 lik...",
};

const ARY_ARAB: TranslationDictionary = {
  ...AR,
  slogan: "مساعد واحد. حياتك كاملة.",
  navHome: "الرئيسية",
  navMessages: "الميساجات",
  navAssistant: "المساعد",
  navCalendar: "البرنامج",
  navMore: "أكثر",
  completedLabel: "كامل",
  selectedLabel: "مختار",
};

const ES: TranslationDictionary = {
  ...EN,
  slogan: "UN ASISTENTE. TODA TU VIDA.",
  navHome: "Inicio",
  navMessages: "Mensajes",
  navAssistant: "Asistente",
  navCalendar: "Agenda",
  navMore: "Más",
  greetingMorning: "Buenos días",
  greetingAfternoon: "Buenas tardes",
  greetingEvening: "Buenas tardes",
  greetingNight: "Buenas noches",
  actionCenter: "Centro de acciones",
  completedLabel: "Completado",
  selectedLabel: "Seleccionado",
  continueBtn: "Continuar",
  backBtn: "Atrás",
  completeBtn: "Completar",
  postponeBtn: "Posponer",
  undoBtn: "Deshacer",
  moreTitle: "Categorías y Herramientas",
  moreSubtitle: "Cada área de tu vida organizada con claridad",
  tapToSpeak: "Toca para hablar",
  listeningNow: "Escuchando...",
};

const DICTIONARIES: Partial<Record<LanguageCode, TranslationDictionary>> = {
  en: EN,
  fr: FR,
  ar: AR,
  "ary-latn": ARY_LATN,
  "ary-arab": ARY_ARAB,
  es: ES,
};

export function t(lang: LanguageCode): TranslationDictionary {
  return DICTIONARIES[lang] ?? EN;
}
