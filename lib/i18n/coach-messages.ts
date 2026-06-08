import type { AppLocale } from "@/lib/i18n/locale";

export type CoachMessages = {
  openLabel: string;
  closeLabel: string;
  title: string;
  subtitle: string;
  placeholder: string;
  send: string;
  thinking: string;
  welcome: string;
  welcomeOnGame: string;
  errorGeneric: string;
  errorNoApi: string;
  hint: string;
};

const EN: CoachMessages = {
  openLabel: "Open assistant",
  closeLabel: "Close",
  title: "LearnSphere Assistant",
  subtitle: "Ask me anything",
  placeholder: "Ask me anything…",
  send: "Send",
  thinking: "Thinking…",
  welcome:
    "Hi! I'm your LearnSphere assistant. Ask about mind games, the dashboard, school topics, or anything you're curious about.",
  welcomeOnGame:
    "Hi! You're on {game} — ask how to play, strategies, or anything else. What would you like to know?",
  errorGeneric: "Sorry, I couldn't answer right now. Try again in a moment.",
  errorNoApi: "The assistant is not set up yet (missing API key).",
  hint: "Press Enter to send",
};

const FR: CoachMessages = {
  ...EN,
  openLabel: "Ouvrir l'assistant",
  closeLabel: "Fermer",
  title: "Assistant LearnSphere",
  subtitle: "Pose-moi n'importe quelle question",
  placeholder: "Pose ta question…",
  send: "Envoyer",
  thinking: "Réflexion…",
  welcome:
    "Salut ! Je suis l'assistant LearnSphere. Jeux mentaux, tableau de bord, cours — demande ce que tu veux.",
  welcomeOnGame:
    "Salut ! Tu es sur {game}. Demande comment jouer, des astuces, ou autre chose !",
  errorGeneric: "Désolé, je n'ai pas pu répondre. Réessaie dans un instant.",
  errorNoApi: "L'assistant n'est pas configuré (clé API manquante).",
  hint: "Entrée pour envoyer",
};

const AR: CoachMessages = {
  ...EN,
  openLabel: "فتح المساعد",
  closeLabel: "إغلاق",
  title: "مساعد LearnSphere",
  subtitle: "اسألني عن أي شيء",
  placeholder: "اكتب سؤالك…",
  send: "إرسال",
  thinking: "أفكر…",
  welcome:
    "مرحباً! أنا مساعد LearnSphere. اسأل عن ألعاب العقل، لوحة التحكم، الدروس، أو أي موضوع يهمك.",
  welcomeOnGame: "مرحباً! أنت في {game}. اسأل كيف تلعب أو أي سؤال آخر!",
  errorGeneric: "عذراً، لم أستطع الإجابة الآن. حاول مرة أخرى.",
  errorNoApi: "المساعد غير مفعّل (مفتاح API مفقود).",
  hint: "اضغط Enter للإرسال",
};

const BY_LOCALE: Record<AppLocale, CoachMessages> = { en: EN, fr: FR, ar: AR };

export function getCoachMessages(locale: AppLocale): CoachMessages {
  return BY_LOCALE[locale] ?? EN;
}

export function formatCoach(template: string, vars: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => vars[k] ?? "");
}
