import type { UserRole } from "@/lib/types";
import type { AppLocale } from "@/lib/i18n/locale";

export type PlatformMessages = {
  signOut: string;
  language: string;
  badgeLive: string;
  managing: string;
  workspaceSuffix: string;
  roleLabels: Record<UserRole, string>;
  roleThemes: Record<UserRole, string>;
  navSections: Record<UserRole, string>;
  nav: Record<string, string>;
  profile: {
    title: string;
    subtitle: string;
    yourName: string;
    noEmail: string;
    organization: string;
    workspace: string;
    memberSince: string;
    personalInfo: string;
    personalInfoDesc: string;
    fullName: string;
    displayNamePlaceholder: string;
    language: string;
    languageHint: string;
    avatarUrl: string;
    avatarHint: string;
    saveChanges: string;
    saved: string;
    accountDetails: string;
    accountDetailsDesc: string;
    email: string;
    role: string;
    school: string;
    contactAdmin: string;
    platformName: string;
    notAssigned: string;
  };
  games: {
    title: string;
    subtitle: string;
    availableGames: string;
    noGames: string;
    spatialRotation: string;
    spatialDesc: string;
    play: string;
    solo: string;
    progressHint: string;
  };
  gameAnalytics: {
    title: string;
    teacherDesc: string;
    adminDesc: string;
    selectGame: string;
    selectStudents: string;
    searchStudents: string;
    loadAnalytics: string;
    loadAnalyticsWithAi: string;
    compareUpTo: string;
    noStudents: string;
    noSearchMatch: string;
    pickGameFirst: string;
    resultsHint: string;
    aiSummaryTitle: string;
    aiSummaryDesc: string;
    aiSummaryUnavailable: string;
  };
  studentHub: {
    badge: string;
    greeting: string;
    greetingDesc: string;
    stroopTitle: string;
    stroopDesc: string;
    stroopMeta: string;
    allGamesTitle: string;
    allGamesDesc: string;
    openHub: string;
    roboticsTitle: string;
    roboticsDesc: string;
    sensorSyncTitle: string;
    sensorSyncDesc: string;
    codeStackTitle: string;
    codeStackDesc: string;
    comingSoon: string;
    earnXp: string;
    notAvailable: string;
  };
  teacherHub: {
    title: string;
    subtitle: string;
    launchLive: string;
    assignedClasses: string;
    totalStudents: string;
    sessionsWeek: string;
    yourClasses: string;
    viewAnalytics: string;
    noClasses: string;
    yourClassrooms: string;
    yourClassroomsDesc: string;
    viewAll: string;
    viewRoster: string;
    noClassesHint: string;
    student: string;
    students: string;
  };
  roleSwitcher: {
    preview: string;
    viewingAs: string;
  };
  common: {
    loading: string;
    error: string;
  };
};

const NAV_EN: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/dashboard/students": "Students",
  "/dashboard/teachers": "Teachers",
  "/dashboard/classes": "Classes",
  "/dashboard/schools": "Partner Schools",
  "/dashboard/analytics": "Analytics",
  "/dashboard/users": "All Users",
  "/dashboard/profile": "My Profile",
  "/dashboard/school": "My School",
  "/dashboard/reports": "Reports",
  "/dashboard/game-analytics": "Game Analytics",
  "/dashboard/classrooms": "Classrooms",
  "/dashboard/live-quiz": "Live Quiz Room",
  "/dashboard/roster": "Roster",
  "/dashboard/games": "Mind Games",
  "/dashboard/robotics": "Robotics Lab",
  "/dashboard/achievements": "Achievements",
  "/dashboard/level-builder": "AI Level Builder",
};

const NAV_FR: Record<string, string> = {
  "/dashboard": "Tableau de bord",
  "/dashboard/students": "Élèves",
  "/dashboard/teachers": "Enseignants",
  "/dashboard/classes": "Classes",
  "/dashboard/schools": "Écoles partenaires",
  "/dashboard/analytics": "Analytique",
  "/dashboard/users": "Utilisateurs",
  "/dashboard/profile": "Mon profil",
  "/dashboard/school": "Mon école",
  "/dashboard/reports": "Rapports",
  "/dashboard/game-analytics": "Analytique jeux",
  "/dashboard/classrooms": "Salles de classe",
  "/dashboard/live-quiz": "Quiz en direct",
  "/dashboard/roster": "Liste",
  "/dashboard/games": "Jeux mentaux",
  "/dashboard/robotics": "Labo robotique",
  "/dashboard/achievements": "Succès",
  "/dashboard/level-builder": "Créateur IA de niveaux",
};

const NAV_AR: Record<string, string> = {
  "/dashboard": "لوحة التحكم",
  "/dashboard/students": "الطلاب",
  "/dashboard/teachers": "المعلمون",
  "/dashboard/classes": "الفصول",
  "/dashboard/schools": "المدارس الشريكة",
  "/dashboard/analytics": "التحليلات",
  "/dashboard/users": "المستخدمون",
  "/dashboard/profile": "ملفي",
  "/dashboard/school": "مدرستي",
  "/dashboard/reports": "التقارير",
  "/dashboard/game-analytics": "تحليلات الألعاب",
  "/dashboard/classrooms": "الفصول",
  "/dashboard/live-quiz": "اختبارات مباشرة",
  "/dashboard/roster": "القائمة",
  "/dashboard/games": "ألعاب العقل",
  "/dashboard/robotics": "مختبر الروبوتات",
  "/dashboard/achievements": "الإنجازات",
  "/dashboard/level-builder": "منشئ المستويات بالذكاء",
};

const EN: PlatformMessages = {
  signOut: "Sign out",
  language: "Language",
  badgeLive: "Live",
  managing: "Managing",
  workspaceSuffix: "workspace",
  roleLabels: {
    super_admin: "Super Admin",
    tenant_admin: "School Director",
    teacher: "Teacher",
    student: "Student",
  },
  roleThemes: {
    super_admin: "Enterprise",
    tenant_admin: "School",
    teacher: "Instructor",
    student: "Learner",
  },
  navSections: {
    super_admin: "Platform",
    tenant_admin: "School administration",
    teacher: "Teaching",
    student: "Learning",
  },
  nav: { ...NAV_EN },
  profile: {
    title: "My profile",
    subtitle:
      "Manage how you appear across LearnSphere. Your role and school are set by an administrator.",
    yourName: "Your name",
    noEmail: "No email",
    organization: "Organization",
    workspace: "Workspace",
    memberSince: "Member since",
    personalInfo: "Personal information",
    personalInfoDesc:
      "Changes apply to your dashboard and how others see your name.",
    fullName: "Full name",
    displayNamePlaceholder: "Your display name",
    language: "Language",
    languageHint: "Sets the language for the whole platform, games, and analytics.",
    avatarUrl: "Profile photo URL",
    avatarHint:
      "Paste a direct link to an image. Leave empty to use your initials.",
    saveChanges: "Save changes",
    saved: "Saved successfully",
    accountDetails: "Account details",
    accountDetailsDesc: "Managed by your organization",
    email: "Email",
    role: "Role",
    school: "School",
    contactAdmin:
      "To change your email, role, or school assignment, contact your administrator.",
    platformName: "LearnSphere Platform",
    notAssigned: "Not assigned",
  },
  games: {
    title: "Mind Games",
    subtitle:
      "Solo training games — play at your own pace, earn XP, and level up. Live quiz battles are separate and coming soon.",
    availableGames: "Available games",
    noGames: "No games loaded. Run migrations 010–011 in Supabase.",
    spatialRotation: "Spatial Rotation Grid",
    spatialDesc: "Mental rotation puzzles — pick the matching shape",
    play: "Play",
    solo: "Solo",
    progressHint: "Progress saved to your account · Earn XP per level",
  },
  gameAnalytics: {
    title: "Game improvement analytics",
    teacherDesc:
      "Track how students improve across mind games — retries until pass and practice-day progress.",
    adminDesc:
      "School-wide view of student game progress and improvement trends.",
    selectGame: "Select a game",
    selectStudents: "Select students",
    searchStudents: "Search by name, email, or class…",
    loadAnalytics: "Load analytics",
    loadAnalyticsWithAi: "Loading analytics & AI summary…",
    compareUpTo: "Compare up to 8 students",
    noStudents: "No students in your classes yet.",
    noSearchMatch: "No students match your search.",
    pickGameFirst: "Choose a game above to begin.",
    resultsHint:
      "A short AI summary appears first, then charts. Improvement is measured across practice days, not every retry.",
    aiSummaryTitle: "At a glance",
    aiSummaryDesc: "Plain-language strengths and areas to support for {name}.",
    aiSummaryUnavailable:
      "AI summary unavailable (check MISTRAL_API_KEY). Charts below still show the data.",
  },
  studentHub: {
    badge: "Student",
    greeting: "Hey, Champion!",
    greetingDesc: "Play Mind Games to earn XP and level up.",
    stroopTitle: "Stroop Flex",
    stroopDesc: "Tap the ink color, not the word — train focus and speed",
    stroopMeta: "10 levels · Solo play",
    allGamesTitle: "All Mind Games",
    allGamesDesc: "Browse Stroop Flex, Spatial Rotation, and more",
    openHub: "Open games hub",
    roboticsTitle: "Algo-Bot",
    roboticsDesc: "Drag logic blocks to guide a robot — compile and run your program",
    sensorSyncTitle: "Sensor Sync",
    sensorSyncDesc: "Place IF Color and IF Distance sensors to route the delivery robot",
    codeStackTitle: "Code Stack",
    codeStackDesc: "Sequence push, pop, enqueue & dequeue to sort the warehouse stream",
    comingSoon: "Coming soon",
    earnXp: "Earn XP every session",
    notAvailable: "Not available yet",
  },
  teacherHub: {
    title: "Instructor Control Panel",
    subtitle: "Manage your assigned classrooms and student rosters.",
    launchLive: "Launch Live Quiz Room",
    assignedClasses: "Assigned classes",
    totalStudents: "Total students",
    sessionsWeek: "Sessions this week",
    yourClasses: "Your classes",
    viewAnalytics: "Game analytics",
    noClasses: "No classes assigned yet.",
    yourClassrooms: "Your classrooms",
    yourClassroomsDesc: "Classes assigned to you by your school",
    viewAll: "View all",
    viewRoster: "View roster",
    noClassesHint:
      "No classes assigned yet. Your school director can assign you from Classes.",
    student: "student",
    students: "students",
  },
  roleSwitcher: {
    preview: "Preview role",
    viewingAs: "Viewing as",
  },
  common: {
    loading: "Loading…",
    error: "Something went wrong.",
  },
};

const FR: PlatformMessages = {
  ...EN,
  signOut: "Déconnexion",
  language: "Langue",
  badgeLive: "Direct",
  managing: "Gestion",
  workspaceSuffix: "espace",
  roleLabels: {
    super_admin: "Super administrateur",
    tenant_admin: "Directeur d'école",
    teacher: "Enseignant",
    student: "Élève",
  },
  roleThemes: {
    super_admin: "Entreprise",
    tenant_admin: "École",
    teacher: "Formateur",
    student: "Apprenant",
  },
  navSections: {
    super_admin: "Plateforme",
    tenant_admin: "Administration scolaire",
    teacher: "Enseignement",
    student: "Apprentissage",
  },
  nav: { ...NAV_FR },
  profile: {
    ...EN.profile,
    title: "Mon profil",
    subtitle:
      "Gérez votre profil LearnSphere. Votre rôle et votre école sont définis par un administrateur.",
    yourName: "Votre nom",
    noEmail: "Pas d'e-mail",
    organization: "Organisation",
    workspace: "Espace de travail",
    memberSince: "Membre depuis",
    personalInfo: "Informations personnelles",
    personalInfoDesc:
      "Les modifications s'appliquent à votre tableau de bord et à votre nom affiché.",
    fullName: "Nom complet",
    displayNamePlaceholder: "Votre nom affiché",
    language: "Langue",
    languageHint:
      "Définit la langue de toute la plateforme, des jeux et des analyses.",
    avatarUrl: "URL de la photo de profil",
    avatarHint:
      "Collez un lien direct vers une image. Laissez vide pour utiliser vos initiales.",
    saveChanges: "Enregistrer",
    saved: "Enregistré",
    accountDetails: "Détails du compte",
    accountDetailsDesc: "Géré par votre organisation",
    email: "E-mail",
    role: "Rôle",
    school: "École",
    contactAdmin:
      "Pour modifier votre e-mail, rôle ou école, contactez votre administrateur.",
    platformName: "Plateforme LearnSphere",
    notAssigned: "Non assigné",
  },
  games: {
    title: "Jeux mentaux",
    subtitle:
      "Jeux d'entraînement solo — jouez à votre rythme, gagnez de l'XP et montez de niveau. Les quiz en direct arrivent bientôt.",
    availableGames: "Jeux disponibles",
    noGames: "Aucun jeu chargé. Exécutez les migrations 010–011 dans Supabase.",
    spatialRotation: "Grille de rotation spatiale",
    spatialDesc: "Puzzles de rotation mentale — trouvez la forme correspondante",
    play: "Jouer",
    solo: "Solo",
    progressHint: "Progression enregistrée · Gagnez de l'XP par niveau",
  },
  gameAnalytics: {
    title: "Analytique d'amélioration",
    teacherDesc:
      "Suivez les progrès des élèves dans les jeux mentaux — essais jusqu'à la réussite et progression par jour.",
    adminDesc:
      "Vue établissement des progrès et tendances des élèves dans les jeux.",
    selectGame: "Choisir un jeu",
    selectStudents: "Choisir des élèves",
    searchStudents: "Rechercher par nom, e-mail ou classe…",
    loadAnalytics: "Charger l'analytique",
    loadAnalyticsWithAi: "Chargement de l'analytique et du résumé IA…",
    compareUpTo: "Comparer jusqu'à 8 élèves",
    noStudents: "Aucun élève dans vos classes.",
    noSearchMatch: "Aucun élève ne correspond à votre recherche.",
    pickGameFirst: "Choisissez un jeu ci-dessus pour commencer.",
    resultsHint:
      "Un court résumé IA apparaît d'abord, puis les graphiques. La progression est mesurée par jour de pratique.",
    aiSummaryTitle: "En bref",
    aiSummaryDesc: "Forces et points à accompagner pour {name}, en langage clair.",
    aiSummaryUnavailable:
      "Résumé IA indisponible (vérifiez MISTRAL_API_KEY). Les graphiques ci-dessous restent valides.",
  },
  studentHub: {
    badge: "Élève",
    greeting: "Salut, champion !",
    greetingDesc: "Jouez aux jeux mentaux pour gagner de l'XP et monter de niveau.",
    stroopTitle: "Stroop Flex",
    stroopDesc:
      "Touchez la couleur de l'encre, pas le mot — entraînez concentration et vitesse",
    stroopMeta: "10 niveaux · Solo",
    allGamesTitle: "Tous les jeux mentaux",
    allGamesDesc: "Stroop Flex, rotation spatiale et plus",
    openHub: "Ouvrir les jeux",
    roboticsTitle: "Algo-Bot",
    roboticsDesc: "Glissez des blocs logiques pour guider un robot — compilez et exécutez",
    sensorSyncTitle: "Sensor Sync",
    sensorSyncDesc: "Placez des capteurs couleur/distance pour guider le robot de livraison",
    codeStackTitle: "Code Stack",
    codeStackDesc:
      "Enchaînez push, pop, enqueue et dequeue pour trier le flux de l'entrepôt",
    comingSoon: "Bientôt",
    earnXp: "Gagnez de l'XP à chaque session",
    notAvailable: "Pas encore disponible",
  },
  teacherHub: {
    title: "Panneau instructeur",
    subtitle: "Gérez vos classes et listes d'élèves.",
    launchLive: "Lancer le quiz en direct",
    assignedClasses: "Classes assignées",
    totalStudents: "Total élèves",
    sessionsWeek: "Sessions cette semaine",
    yourClasses: "Vos classes",
    viewAnalytics: "Analytique jeux",
    noClasses: "Aucune classe assignée.",
    yourClassrooms: "Vos classes",
    yourClassroomsDesc: "Classes assignées par votre école",
    viewAll: "Tout voir",
    viewRoster: "Voir la liste",
    noClassesHint:
      "Aucune classe assignée. Votre directeur peut vous assigner depuis Classes.",
    student: "élève",
    students: "élèves",
  },
  roleSwitcher: {
    preview: "Aperçu du rôle",
    viewingAs: "Affichage en tant que",
  },
  common: {
    loading: "Chargement…",
    error: "Une erreur s'est produite.",
  },
};

const AR: PlatformMessages = {
  ...EN,
  signOut: "تسجيل الخروج",
  language: "اللغة",
  badgeLive: "مباشر",
  managing: "إدارة",
  workspaceSuffix: "مساحة العمل",
  roleLabels: {
    super_admin: "مشرف عام",
    tenant_admin: "مدير المدرسة",
    teacher: "معلم",
    student: "طالب",
  },
  roleThemes: {
    super_admin: "مؤسسة",
    tenant_admin: "مدرسة",
    teacher: "مدرب",
    student: "متعلم",
  },
  navSections: {
    super_admin: "المنصة",
    tenant_admin: "إدارة المدرسة",
    teacher: "التدريس",
    student: "التعلم",
  },
  nav: { ...NAV_AR },
  profile: {
    ...EN.profile,
    title: "ملفي",
    subtitle:
      "إدارة ظهورك في LearnSphere. يحدد المسؤول دورك ومدرستك.",
    yourName: "اسمك",
    noEmail: "لا يوجد بريد",
    organization: "المنظمة",
    workspace: "مساحة العمل",
    memberSince: "عضو منذ",
    personalInfo: "المعلومات الشخصية",
    personalInfoDesc: "التغييرات تظهر في لوحة التحكم واسمك للآخرين.",
    fullName: "الاسم الكامل",
    displayNamePlaceholder: "اسم العرض",
    language: "اللغة",
    languageHint: "تعيين لغة المنصة بالكامل والألعاب والتحليلات.",
    avatarUrl: "رابط صورة الملف",
    avatarHint: "الصق رابط صورة مباشر. اتركه فارغاً للأحرف الأولى.",
    saveChanges: "حفظ التغييرات",
    saved: "تم الحفظ",
    accountDetails: "تفاصيل الحساب",
    accountDetailsDesc: "تدار من قبل مؤسستك",
    email: "البريد",
    role: "الدور",
    school: "المدرسة",
    contactAdmin: "لتغيير البريد أو الدور أو المدرسة، تواصل مع المسؤول.",
    platformName: "منصة LearnSphere",
    notAssigned: "غير معيّن",
  },
  games: {
    title: "ألعاب العقل",
    subtitle:
      "ألعاب تدريب فردية — العب بوتيرتك، اكسب نقاط خبرة وارتقِ. المعارك المباشرة قريباً.",
    availableGames: "الألعاب المتاحة",
    noGames: "لم تُحمّل ألعاب. نفّذ migrations 010–011 في Supabase.",
    spatialRotation: "شبكة الدوران المكاني",
    spatialDesc: "ألغاز الدوران الذهني — اختر الشكل المطابق",
    play: "العب",
    solo: "فردي",
    progressHint: "يُحفظ تقدمك · اكسب نقاط خبرة لكل مستوى",
  },
  gameAnalytics: {
    title: "تحليلات تحسّن الألعاب",
    teacherDesc:
      "تتبع تحسّن الطلاب في ألعاب العقل — المحاولات حتى النجاح والتقدم يومياً.",
    adminDesc: "نظرة على مستوى المدرسة لتقدم الطلاب في الألعاب.",
    selectGame: "اختر لعبة",
    selectStudents: "اختر الطلاب",
    searchStudents: "بحث بالاسم أو البريد أو الفصل…",
    loadAnalytics: "تحميل التحليلات",
    loadAnalyticsWithAi: "جاري تحميل التحليلات والملخص بالذكاء الاصطناعي…",
    compareUpTo: "قارن حتى 8 طلاب",
    noStudents: "لا يوجد طلاب في فصولك بعد.",
    noSearchMatch: "لا يوجد طلاب يطابقون بحثك.",
    pickGameFirst: "اختر لعبة أعلاه للبدء.",
    resultsHint:
      "يظهر ملخص قصير بالذكاء الاصطناعي أولاً، ثم الرسوم. يُقاس التحسن عبر أيام الممارسة.",
    aiSummaryTitle: "نظرة سريعة",
    aiSummaryDesc: "نقاط القوة وما يحتاج دعماً لـ {name} بلغة بسيطة.",
    aiSummaryUnavailable:
      "الملخص غير متاح (تحقق من MISTRAL_API_KEY). الرسوم أدناه تعرض البيانات.",
  },
  studentHub: {
    badge: "طالب",
    greeting: "مرحباً أيها البطل!",
    greetingDesc: "العب ألعاب العقل لكسب نقاط الخبرة والترقية.",
    stroopTitle: "ستروب فليكس",
    stroopDesc: "اضغط لون الحبر وليس الكلمة — درّب التركيز والسرعة",
    stroopMeta: "10 مستويات · لعب فردي",
    allGamesTitle: "كل ألعاب العقل",
    allGamesDesc: "ستروب فليكس والدوران المكاني والمزيد",
    openHub: "فتح الألعاب",
    roboticsTitle: "ألغو-بوت",
    roboticsDesc: "اسحب كتل المنطق لتوجيه الروبوت — جمّع البرنامج ونفّذه دفعة واحدة",
    sensorSyncTitle: "سينسور سينك",
    sensorSyncDesc: "ضع مستشعرات اللون والمسافة لتوجيه روبوت التوصيل",
    codeStackTitle: "كود ستاك",
    codeStackDesc: "رتّب عمليات push وpop وenqueue وdequeue لمطابقة الإخراج المستهدف",
    comingSoon: "قريباً",
    earnXp: "اكسب نقاط خبرة في كل جلسة",
    notAvailable: "غير متاح بعد",
  },
  teacherHub: {
    title: "لوحة المعلّم",
    subtitle: "إدارة فصولك وقوائم الطلاب.",
    launchLive: "إطلاق اختبار مباشر",
    assignedClasses: "الفصول المعيّنة",
    totalStudents: "إجمالي الطلاب",
    sessionsWeek: "جلسات هذا الأسبوع",
    yourClasses: "فصولك",
    viewAnalytics: "تحليلات الألعاب",
    noClasses: "لا توجد فصول معيّنة بعد.",
    yourClassrooms: "فصولك",
    yourClassroomsDesc: "الفصول المعيّنة من مدرستك",
    viewAll: "عرض الكل",
    viewRoster: "عرض القائمة",
    noClassesHint: "لا توجد فصول معيّنة. يمكن لمدير المدرسة التعيين من الفصول.",
    student: "طالب",
    students: "طلاب",
  },
  roleSwitcher: {
    preview: "معاينة الدور",
    viewingAs: "عرض كـ",
  },
  common: {
    loading: "جاري التحميل…",
    error: "حدث خطأ.",
  },
};

const MESSAGES: Record<AppLocale, PlatformMessages> = {
  en: EN,
  fr: FR,
  ar: AR,
};

export function getPlatformMessages(locale: AppLocale): PlatformMessages {
  return MESSAGES[locale] ?? MESSAGES.en;
}

export function getNavTitle(messages: PlatformMessages, href: string, fallback: string): string {
  return messages.nav[href] ?? fallback;
}
