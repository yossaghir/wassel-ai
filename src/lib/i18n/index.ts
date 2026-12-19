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
  actionCenter: "Smart Action Center",
  pendingActions: "Pending Actions",
  completedLabel: "Completed",
  selectedLabel: "Selected",
  offlineBanner: "Offline mode — Local data active, changes queued for sync",
  onlineBanner: "Connected & synced",
  demoBadge: "DEMO DATA",
  searchPlaceholder: "Search tasks, modules, family, finances, or ask...",
  askAssistantPlaceholder: "Ask your assistant anything...",
  startDemo: "Explore Demo Account (Nour)",
  startFresh: "Create My Personal Space",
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
  automationPaused: "Automation Paused",
  copyright: "© 2026 WASSEL AI. All rights reserved.",
};

const FR: TranslationDictionary = {
  slogan: "UN ASSISTANT. TOUTE VOTRE VIE.",
  navHome: "Accueil",
  navMessages: "Messages",
  navAssistant: "Assistant",
  navCalendar: "Calendrier",
  navMore: "Plus",
  greetingMorning: "Bonjour",
  greetingAfternoon: "Bon après-midi",
  greetingEvening: "Bonsoir",
  greetingNight: "Bonne nuit",
  actionCenter: "Centre d'actions intelligent",
  pendingActions: "Actions en attente",
  completedLabel: "Terminé",
  selectedLabel: "Sélectionné",
  offlineBanner: "Mode hors ligne — Données locales actives, synchronisation en attente",
  onlineBanner: "Connecté et synchronisé",
  demoBadge: "DONNÉES DÉMO",
  searchPlaceholder: "Rechercher tâches, modules, famille, finances...",
  askAssistantPlaceholder: "Demandez n'importe quoi à votre assistant...",
  startDemo: "Explorer le compte démo (Nour)",
  startFresh: "Créer mon espace personnel",
  continueBtn: "Continuer",
  skipBtn: "Passer et configurer plus tard",
  backBtn: "Retour",
  finishBtn: "Lancer WASSEL AI",
  completeBtn: "Terminer",
  postponeBtn: "Reporter",
  undoBtn: "Annuler l'action",
  cancelBtn: "Annuler",
  approveBtn: "Approuver",
  rejectBtn: "Refuser",
  automationPaused: "Automatisation en pause",
  copyright: "© 2026 WASSEL AI. All rights reserved.",
};

const AR: TranslationDictionary = {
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
  actionCenter: "مركز الإجراءات الذكي",
  pendingActions: "الإجراءات المعلقة",
  completedLabel: "مكتمل",
  selectedLabel: "محدد",
  offlineBanner: "وضع عدم الاتصال — البيانات المحلية نشطة وفي انتظار المزامنة",
  onlineBanner: "متصل ومتزامن",
  demoBadge: "بيانات تجريبية",
  searchPlaceholder: "ابحث عن المهام، الوحدات، العائلة، المالية...",
  askAssistantPlaceholder: "اسأل مساعدك الشخصي عن أي شيء...",
  startDemo: "استكشاف الحساب التجريبي (نور)",
  startFresh: "إنشاء مساحتي الشخصية",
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
  automationPaused: "الأتمتة متوقفة مؤقتاً",
  copyright: "© 2026 WASSEL AI. All rights reserved.",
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
  askAssistantPlaceholder: "Sewel l-mossaïd dyalek 3la ay haja...",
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
  navCalendar: "Calendario",
  navMore: "Más",
  greetingMorning: "Buenos días",
  greetingAfternoon: "Buenas tardes",
  greetingEvening: "Buenas tardes",
  greetingNight: "Buenas noches",
  actionCenter: "Centro de acciones inteligente",
  completedLabel: "Completado",
  selectedLabel: "Seleccionado",
  continueBtn: "Continuar",
  backBtn: "Atrás",
  completeBtn: "Completar",
  postponeBtn: "Posponer",
  undoBtn: "Deshacer",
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
