import type { AppLocale } from "@/lib/i18n/locale";

export type GameUiCommon = {
  mindGames: string;
  levelPath: string;
  levelPathDesc: string;
  levelsCleared: string;
  locked: string;
  upToXp: string;
  playerLevel: string;
  solo: string;
  progressHint: string;
  play: string;
  run: string;
  submit: string;
  reset: string;
  noStepsYet: string;
  blockLimit: string;
  sensorLimit: string;
  opLimit: string;
  reorderHint: string;
  bestScore: string;
};

export type AlgoBotUi = {
  title: string;
  subtitle: string;
  blockPalette: string;
  program: string;
  programDesc: string;
  grid: string;
  gridDesc: string;
  addBlocks: string;
  runProgram: string;
  goalReached: string;
  complete: string;
  keepTrying: string;
  levelMap: string;
  blocksOptimal: string;
  gridSize: string;
  blocks: Record<string, string>;
  repeat: string;
  insideLoop: string;
  then: string;
  else: string;
  ifClear: string;
  ifBlocked: string;
};

export type SensorSyncUi = {
  title: string;
  subtitle: string;
  map: string;
  mapDesc: string;
  sensors: string;
  sensorsDesc: string;
  tapToPlace: string;
  runRoute: string;
  routeOk: string;
  complete: string;
  keepTrying: string;
  levelMap: string;
  sensorsOptimal: string;
  north: string;
  east: string;
  south: string;
  west: string;
  kinds: Record<string, string>;
};

export type CodeStackUi = {
  title: string;
  subtitle: string;
  warehouse: string;
  warehouseDesc: string;
  program: string;
  programDesc: string;
  howToPlay: string;
  howToPlayBody: string;
  mode: string;
  target: string;
  runSequence: string;
  matched: string;
  runningStep: string;
  complete: string;
  keepTrying: string;
  levelMap: string;
  opsOptimal: string;
  stackLegend: string;
  queueLegend: string;
  addOpsHint: string;
  syntaxLog: string;
};

export type SpatialUi = {
  title: string;
  subtitle: string;
  pickMatch: string;
  complete: string;
  keepTrying: string;
  levelMap: string;
  allGames: string;
  rounds: string;
  gridSize: string;
  startLevel: string;
  exit: string;
  referenceHint: string;
  correct: string;
  wrongRotation: string;
  saving: string;
  go: string;
};

export type GameUiMessages = {
  common: GameUiCommon;
  algoBot: AlgoBotUi;
  sensorSync: SensorSyncUi;
  codeStack: CodeStackUi;
  spatial: SpatialUi;
};

const EN: GameUiMessages = {
  common: {
    mindGames: "Mind Games",
    levelPath: "Level path",
    levelPathDesc:
      "Complete a level with 60%+ accuracy to unlock the next. Player level {level} required for advanced stages.",
    levelsCleared: "levels cleared",
    locked: "Locked",
    upToXp: "up to {xp} XP",
    playerLevel: "Lv.{level}+",
    solo: "Solo",
    progressHint: "Progress saved to your account · Earn XP per level",
    play: "Play",
    run: "Run",
    submit: "Submit",
    reset: "Reset",
    noStepsYet: "No steps yet — add one below",
    blockLimit: "Block limit reached ({n}).",
    sensorLimit: "Sensor limit reached ({n}).",
    opLimit: "Operation limit reached ({n}).",
    reorderHint: "Drag the grip or use ↑↓ to reorder steps.",
    bestScore: "{pct}% best",
  },
  algoBot: {
    title: "Algo-Bot",
    subtitle: "Build programs with Move, Loops, and IF/ELSE",
    blockPalette: "Block palette",
    program: "Your program",
    programDesc: "Logic blocks for the robot",
    grid: "Robot grid",
    gridDesc: "Watch the bot follow your compiled sequence",
    addBlocks: "Add blocks from the palette, then Run.",
    runProgram: "Run program",
    goalReached: "Goal reached — submit your solution!",
    complete: "Mission complete!",
    keepTrying: "Keep debugging",
    levelMap: "Level map",
    blocksOptimal: "~{n} blocks optimal",
    gridSize: "{w}×{h} grid",
    blocks: {
      forward: "Move",
      turn_left: "Turn L",
      turn_right: "Turn R",
      repeat: "Loop",
      if_else: "IF / ELSE",
    },
    repeat: "Repeat",
    insideLoop: "Inside loop",
    then: "THEN",
    else: "ELSE",
    ifClear: "IF path ahead is clear",
    ifBlocked: "IF obstacle ahead",
  },
  sensorSync: {
    title: "Sensor Sync",
    subtitle: "Place IF Color and IF Distance sensors on the delivery map",
    map: "Delivery map",
    mapDesc: "Tap intersections to place sensor nodes",
    sensors: "Sensor nodes",
    sensorsDesc: "Configure turn rules per sensor",
    tapToPlace: "Tap an intersection on the map to place a sensor node.",
    runRoute: "Run route",
    routeOk: "Route verified — submit your solution!",
    complete: "Route synced!",
    keepTrying: "Adjust sensors",
    levelMap: "Level map",
    sensorsOptimal: "~{n} sensors optimal",
    north: "North",
    east: "East",
    south: "South",
    west: "West",
    kinds: {
      if_color: "IF Color",
      if_distance: "IF Distance",
    },
  },
  codeStack: {
    title: "Code Stack",
    subtitle: "Sort the warehouse stream with stack and queue operations",
    warehouse: "Warehouse floor",
    warehouseDesc: "Packages move through stack, queue, and the output belt",
    program: "Your program",
    programDesc: "Syntax sequence for the sorting arm",
    howToPlay: "How to play",
    howToPlayBody:
      "Build a sequence of operations (top → bottom). Run to execute one step at a time.",
    mode: "Mode",
    target: "Target",
    runSequence: "Run sequence",
    matched: "Target manifest matched — submit your solution!",
    runningStep: "Running step {current} of {total}…",
    complete: "Sort complete!",
    keepTrying: "Keep stacking",
    levelMap: "Level map",
    opsOptimal: "~{n} optimal",
    stackLegend: "Stack (push / pop)",
    queueLegend: "Queue (enqueue / dequeue)",
    addOpsHint: "Add operations above — start with loading packages (push / enqueue).",
    syntaxLog: "Syntax / runtime log",
  },
  spatial: {
    title: "Spatial Rotation Grid",
    subtitle: "Mental rotation training — pick the matching shape",
    pickMatch: "Pick the shape that matches the target after rotation",
    complete: "Rotation mastered!",
    keepTrying: "Keep rotating",
    levelMap: "Level map",
    allGames: "All games",
    rounds: "{n} rounds",
    gridSize: "{n}×{n} grid",
    startLevel: "Start level",
    exit: "Exit",
    referenceHint: "Reference shape — find the {deg}° rotation",
    correct: "Correct!",
    wrongRotation: "Wrong — look for the {deg}° rotation",
    saving: "Saving…",
    go: "Go!",
  },
};

const FR: GameUiMessages = {
  ...EN,
  common: {
    ...EN.common,
    mindGames: "Jeux mentaux",
    levelPath: "Parcours des niveaux",
    levelPathDesc:
      "Réussissez un niveau à 60 %+ pour débloquer le suivant. Niveau joueur {level} requis pour les étapes avancées.",
    levelsCleared: "niveaux terminés",
    locked: "Verrouillé",
    upToXp: "jusqu'à {xp} XP",
    playerLevel: "Nv.{level}+",
    solo: "Solo",
    progressHint: "Progression enregistrée · Gagnez de l'XP par niveau",
    play: "Jouer",
    run: "Exécuter",
    submit: "Valider",
    reset: "Réinitialiser",
    noStepsYet: "Aucune étape — ajoutez-en une ci-dessous",
    blockLimit: "Limite de blocs atteinte ({n}).",
    sensorLimit: "Limite de capteurs atteinte ({n}).",
    opLimit: "Limite d'opérations atteinte ({n}).",
    reorderHint: "Glissez la poignée ou utilisez ↑↓ pour réordonner.",
    bestScore: "{pct} % meilleur",
  },
  algoBot: {
    ...EN.algoBot,
    title: "Algo-Bot",
    subtitle: "Construisez des programmes avec Déplacement, Boucles et SI/SINON",
    blockPalette: "Palette de blocs",
    program: "Votre programme",
    programDesc: "Blocs logiques pour le robot",
    grid: "Grille du robot",
    gridDesc: "Observez le robot exécuter votre séquence",
    addBlocks: "Ajoutez des blocs, puis Exécuter.",
    runProgram: "Exécuter",
    goalReached: "Objectif atteint — validez votre solution !",
    complete: "Mission réussie !",
    keepTrying: "Continuez à déboguer",
    levelMap: "Carte des niveaux",
    blocksOptimal: "~{n} blocs optimaux",
    gridSize: "grille {w}×{h}",
    blocks: {
      forward: "Avancer",
      turn_left: "Gauche",
      turn_right: "Droite",
      repeat: "Boucle",
      if_else: "SI / SINON",
    },
    repeat: "Répéter",
    insideLoop: "Dans la boucle",
    then: "ALORS",
    else: "SINON",
    ifClear: "SI chemin libre devant",
    ifBlocked: "SI obstacle devant",
  },
  sensorSync: {
    ...EN.sensorSync,
    title: "Sensor Sync",
    subtitle: "Placez des capteurs couleur et distance sur la carte",
    map: "Carte de livraison",
    mapDesc: "Touchez les intersections pour placer un capteur",
    sensors: "Nœuds capteurs",
    sensorsDesc: "Règles de virage par capteur",
    tapToPlace: "Touchez une intersection sur la carte pour placer un capteur.",
    runRoute: "Tester la route",
    routeOk: "Route validée — soumettez votre solution !",
    complete: "Route synchronisée !",
    keepTrying: "Ajustez les capteurs",
    levelMap: "Carte des niveaux",
    sensorsOptimal: "~{n} capteurs optimaux",
    north: "Nord",
    east: "Est",
    south: "Sud",
    west: "Ouest",
    kinds: {
      if_color: "SI Couleur",
      if_distance: "SI Distance",
    },
  },
  codeStack: {
    ...EN.codeStack,
    title: "Code Stack",
    subtitle: "Triez le flux d'entrepôt avec pile et file",
    warehouse: "Entrepôt",
    warehouseDesc: "Colis dans la pile, la file et la bande de sortie",
    program: "Votre programme",
    programDesc: "Séquence pour le bras de tri",
    howToPlay: "Comment jouer",
    howToPlayBody:
      "Construisez une séquence (haut → bas). Exécutez étape par étape.",
    mode: "Mode",
    target: "Cible",
    runSequence: "Exécuter la séquence",
    matched: "Manifeste atteint — validez votre solution !",
    runningStep: "Étape {current} sur {total}…",
    complete: "Tri terminé !",
    keepTrying: "Continuez à empiler",
    levelMap: "Carte des niveaux",
    opsOptimal: "~{n} optimal",
    stackLegend: "Pile (push / pop)",
    queueLegend: "File (enqueue / dequeue)",
    addOpsHint: "Ajoutez des opérations — commencez par push / enqueue.",
    syntaxLog: "Journal syntaxe / exécution",
  },
  spatial: {
    ...EN.spatial,
    title: "Grille de rotation spatiale",
    subtitle: "Rotation mentale — choisissez la forme correspondante",
    pickMatch: "Choisissez la forme qui correspond à la cible après rotation",
    complete: "Rotation maîtrisée !",
    keepTrying: "Continuez à vous entraîner",
    levelMap: "Carte des niveaux",
    allGames: "Tous les jeux",
    rounds: "{n} manches",
    gridSize: "grille {n}×{n}",
    startLevel: "Commencer",
    exit: "Quitter",
    referenceHint: "Forme de référence — trouvez la rotation {deg}°",
    correct: "Correct !",
    wrongRotation: "Incorrect — cherchez la rotation {deg}°",
    saving: "Enregistrement…",
    go: "Partez !",
  },
};

const AR: GameUiMessages = {
  ...EN,
  common: {
    ...EN.common,
    mindGames: "ألعاب العقل",
    levelPath: "مسار المستويات",
    levelPathDesc:
      "أكمل المستوى بدقة 60٪+ لفتح التالي. مستوى اللاعب {level} مطلوب للمراحل المتقدمة.",
    levelsCleared: "مستويات مكتملة",
    locked: "مقفل",
    upToXp: "حتى {xp} نقطة خبرة",
    playerLevel: "م.{level}+",
    solo: "فردي",
    progressHint: "يُحفظ تقدمك · اكسب نقاط خبرة لكل مستوى",
    play: "العب",
    run: "تشغيل",
    submit: "إرسال",
    reset: "إعادة",
    noStepsYet: "لا خطوات بعد — أضف خطوة أدناه",
    blockLimit: "تم بلوغ حد الكتل ({n}).",
    sensorLimit: "تم بلوغ حد المستشعرات ({n}).",
    opLimit: "تم بلوغ حد العمليات ({n}).",
    reorderHint: "اسحب المقبض أو استخدم ↑↓ لإعادة الترتيب.",
    bestScore: "أفضل {pct}٪",
  },
  algoBot: {
    ...EN.algoBot,
    title: "ألغو-بوت",
    subtitle: "ابنِ برامج بالتحريك والحلقات وإذا/وإلا",
    blockPalette: "لوحة الكتل",
    program: "برنامجك",
    programDesc: "كتل منطقية للروبوت",
    grid: "شبكة الروبوت",
    gridDesc: "شاهد الروبوت ينفّذ تسلسلك",
    addBlocks: "أضف كتلًا ثم شغّل.",
    runProgram: "تشغيل البرنامج",
    goalReached: "تم الوصول للهدف — أرسل الحل!",
    complete: "اكتملت المهمة!",
    keepTrying: "واصل التصحيح",
    levelMap: "خريطة المستويات",
    blocksOptimal: "~{n} كتلة مثالية",
    gridSize: "شبكة {w}×{h}",
    blocks: {
      forward: "تحرّك",
      turn_left: "يسار",
      turn_right: "يمين",
      repeat: "حلقة",
      if_else: "إذا / وإلا",
    },
    repeat: "كرّر",
    insideLoop: "داخل الحلقة",
    then: "إذن",
    else: "وإلا",
    ifClear: "إذا المسار أمامك فارغ",
    ifBlocked: "إذا عائق أمامك",
  },
  sensorSync: {
    ...EN.sensorSync,
    title: "سينسور سينك",
    subtitle: "ضع مستشعرات اللون والمسافة على خريطة التوصيل",
    map: "خريطة التوصيل",
    mapDesc: "اضغط التقاطعات لوضع مستشعر",
    sensors: "عقد المستشعرات",
    sensorsDesc: "قواعد الانعطاف لكل مستشعر",
    tapToPlace: "اضغط تقاطعًا على الخريطة لوضع مستشعر.",
    runRoute: "تشغيل المسار",
    routeOk: "تم التحقق من المسار — أرسل الحل!",
    complete: "تمت مزامنة المسار!",
    keepTrying: "عدّل المستشعرات",
    levelMap: "خريطة المستويات",
    sensorsOptimal: "~{n} مستشعرًا مثاليًا",
    north: "شمال",
    east: "شرق",
    south: "جنوب",
    west: "غرب",
    kinds: {
      if_color: "إذا لون",
      if_distance: "إذا مسافة",
    },
  },
  codeStack: {
    ...EN.codeStack,
    title: "كود ستاك",
    subtitle: "رتّب تدفق المستودع بعمليات المكدس والطابور",
    warehouse: "أرضية المستودع",
    warehouseDesc: "طرود عبر المكدس والطابور وحزام الإخراج",
    program: "برنامجك",
    programDesc: "تسلسل لذراع الفرز",
    howToPlay: "كيف تلعب",
    howToPlayBody: "ابنِ تسلسلًا (أعلى → أسفل). شغّل خطوة بخطوة.",
    mode: "الوضع",
    target: "الهدف",
    runSequence: "تشغيل التسلسل",
    matched: "طابقت الهدف — أرسل الحل!",
    runningStep: "الخطوة {current} من {total}…",
    complete: "اكتمل الفرز!",
    keepTrying: "واصل الترتيب",
    levelMap: "خريطة المستويات",
    opsOptimal: "~{n} مثالي",
    stackLegend: "مكدس (push / pop)",
    queueLegend: "طابور (enqueue / dequeue)",
    addOpsHint: "أضف عمليات — ابدأ بـ push / enqueue.",
    syntaxLog: "سجل الأخطاء / التنفيذ",
  },
  spatial: {
    ...EN.spatial,
    title: "شبكة الدوران المكاني",
    subtitle: "تدريب الدوران الذهني — اختر الشكل المطابق",
    pickMatch: "اختر الشكل المطابق للهدف بعد الدوران",
    complete: "أتقنت الدوران!",
    keepTrying: "واصل التدريب",
    levelMap: "خريطة المستويات",
    allGames: "كل الألعاب",
    rounds: "{n} جولات",
    gridSize: "شبكة {n}×{n}",
    startLevel: "ابدأ المستوى",
    exit: "خروج",
    referenceHint: "الشكل المرجعي — ابحث عن دوران {deg}°",
    correct: "صحيح!",
    wrongRotation: "خطأ — ابحث عن دوران {deg}°",
    saving: "جاري الحفظ…",
    go: "انطلق!",
  },
};

const BY_LOCALE: Record<AppLocale, GameUiMessages> = { en: EN, fr: FR, ar: AR };

export function getGameUiMessages(locale: AppLocale): GameUiMessages {
  return BY_LOCALE[locale] ?? EN;
}

export function formatGameUi(
  template: string,
  vars: Record<string, string | number>
): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(vars[key] ?? ""));
}
