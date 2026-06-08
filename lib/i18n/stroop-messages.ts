import type { AppLocale } from "@/lib/i18n/locale";

export type StroopMessages = {
  gameTitle: string;
  tapInkNotWord: string;
  tapInkStrong: string;
  exit: string;
  round: string;
  startLevel: string;
  go: string;
  nice: string;
  inkWas: string;
  levelComplete: string;
  keepPracticing: string;
  couldNotSave: string;
  accuracyPoints: string;
  totalXpLevel: string;
  levelUp: string;
  levelMap: string;
  allGames: string;
  saving: string;
  roundsEach: string;
  mindGames: string;
  levelsCleared: string;
  levelPath: string;
  levelPathDesc: string;
  locked: string;
  rounds: string;
  upToXp: string;
  playerLevel: string;
  congruent: string;
  incongruent: string;
  stroopBreakdown: string;
  unavailable: string;
  performanceByLanguage: string;
  languageComparisonDesc: string;
  avgAccuracy: string;
  passRate: string;
  vsBestLanguage: string;
  tries: string;
  language: string;
};

const EN: StroopMessages = {
  gameTitle: "Stroop Flex",
  tapInkNotWord: "Tap the ink color, not the word",
  tapInkStrong: "ink color",
  exit: "Exit",
  round: "Round",
  startLevel: "Start level",
  go: "Go!",
  nice: "Nice!",
  inkWas: "Ink was",
  levelComplete: "Level complete!",
  keepPracticing: "Keep practicing",
  couldNotSave: "Could not save results. Try again.",
  accuracyPoints: "{score}/{max} points",
  totalXpLevel: "Total {xp} XP · Level {level}",
  levelUp: "Level up!",
  levelMap: "Level map",
  allGames: "All games",
  saving: "Saving progress…",
  roundsEach: "{rounds} rounds · {seconds}s each",
  mindGames: "Mind Games",
  levelsCleared: "levels cleared",
  levelPath: "Level path",
  levelPathDesc:
    "Complete a level with 60%+ accuracy to unlock the next. Player level {level} required for advanced stages.",
  locked: "Locked",
  rounds: "rounds",
  upToXp: "up to {xp} XP",
  playerLevel: "Lv.{level}+",
  congruent: "Congruent",
  incongruent: "Incongruent",
  stroopBreakdown: "Stroop breakdown",
  unavailable: "Stroop Flex is not available. Run migrations 010–013.",
  performanceByLanguage: "Performance by language",
  languageComparisonDesc:
    "Compares level tries grouped by the language active during each play.",
  avgAccuracy: "Avg accuracy",
  passRate: "Pass rate",
  vsBestLanguage: "vs best language",
  tries: "tries",
  language: "Language",
};

const FR: StroopMessages = {
  ...EN,
  gameTitle: "Stroop Flex",
  tapInkNotWord: "Touchez la couleur de l'encre, pas le mot",
  tapInkStrong: "couleur de l'encre",
  exit: "Quitter",
  round: "Manche",
  startLevel: "Commencer",
  go: "Partez !",
  nice: "Bravo !",
  inkWas: "L'encre était",
  levelComplete: "Niveau réussi !",
  keepPracticing: "Continuez à vous entraîner",
  couldNotSave: "Impossible d'enregistrer. Réessayez.",
  accuracyPoints: "{score}/{max} points",
  totalXpLevel: "Total {xp} XP · Niveau {level}",
  levelUp: "Niveau supérieur !",
  levelMap: "Carte des niveaux",
  allGames: "Tous les jeux",
  saving: "Enregistrement…",
  roundsEach: "{rounds} manches · {seconds} s chacune",
  mindGames: "Jeux mentaux",
  levelsCleared: "niveaux terminés",
  levelPath: "Parcours",
  levelPathDesc:
    "Réussissez un niveau avec 60 %+ de précision pour débloquer le suivant. Niveau joueur {level} requis pour les étapes avancées.",
  locked: "Verrouillé",
  rounds: "manches",
  upToXp: "jusqu'à {xp} XP",
  playerLevel: "Nv.{level}+",
  congruent: "Congruent",
  incongruent: "Incongruent",
  stroopBreakdown: "Détail Stroop",
  unavailable: "Stroop Flex indisponible. Exécutez les migrations 010–013.",
  performanceByLanguage: "Performance par langue",
  languageComparisonDesc:
    "Compare les essais selon la langue utilisée pendant chaque partie.",
  avgAccuracy: "Précision moy.",
  passRate: "Taux de réussite",
  vsBestLanguage: "vs meilleure langue",
  tries: "essais",
  language: "Langue",
};

const AR: StroopMessages = {
  ...EN,
  gameTitle: "ستروب فليكس",
  tapInkNotWord: "اضغط لون الحبر، وليس الكلمة",
  tapInkStrong: "لون الحبر",
  exit: "خروج",
  round: "جولة",
  startLevel: "ابدأ المستوى",
  go: "انطلق!",
  nice: "أحسنت!",
  inkWas: "لون الحبر كان",
  levelComplete: "أكملت المستوى!",
  keepPracticing: "واصل التدريب",
  couldNotSave: "تعذر حفظ النتائج. حاول مرة أخرى.",
  accuracyPoints: "{score}/{max} نقطة",
  totalXpLevel: "المجموع {xp} XP · المستوى {level}",
  levelUp: "ارتقيت مستوى!",
  levelMap: "خريطة المستويات",
  allGames: "كل الألعاب",
  saving: "جاري الحفظ…",
  roundsEach: "{rounds} جولات · {seconds} ث لكل جولة",
  mindGames: "ألعاب العقل",
  levelsCleared: "مستويات مكتملة",
  levelPath: "مسار المستويات",
  levelPathDesc:
    "أكمل المستوى بدقة 60٪+ لفتح التالي. مستوى اللاعب {level} مطلوب للمراحل المتقدمة.",
  locked: "مقفل",
  rounds: "جولات",
  upToXp: "حتى {xp} XP",
  playerLevel: "م.{level}+",
  congruent: "متطابق",
  incongruent: "غير متطابق",
  stroopBreakdown: "تفصيل ستروب",
  unavailable: "ستروب فليكس غير متاح. نفّذ الترحيلات 010–013.",
  performanceByLanguage: "الأداء حسب اللغة",
  languageComparisonDesc: "مقارنة المحاولات حسب لغة اللعب في كل جولة.",
  avgAccuracy: "متوسط الدقة",
  passRate: "نسبة النجاح",
  vsBestLanguage: "مقارنة بأفضل لغة",
  tries: "محاولات",
  language: "اللغة",
};

const BY_LOCALE: Record<AppLocale, StroopMessages> = {
  en: EN,
  fr: FR,
  ar: AR,
};

export function getStroopMessages(locale: AppLocale): StroopMessages {
  return BY_LOCALE[locale] ?? EN;
}

export function formatStroop(
  template: string,
  vars: Record<string, string | number>
): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    String(vars[key] ?? "")
  );
}
