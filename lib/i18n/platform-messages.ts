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
    uploadPhoto: string;
    changePhoto: string;
    removePhoto: string;
    avatarUploadHint: string;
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
  platformAnalytics: {
    title: string;
    subtitle: string;
    backToOverview: string;
    dwSynced: string;
    factRows: string;
    factRowsInSlice: string;
    schools: string;
    students: string;
    sessions: string;
    avgAccuracy: string;
    passRate: string;
    totalXp: string;
    avgDuration: string;
    inSlice: string;
    dailyTrend: string;
    dailyTrendDesc: string;
    weeklyTrend: string;
    weeklyTrendDesc: string;
    monthlyTrend: string;
    monthlyTrendDesc: string;
    byGame: string;
    byGameDesc: string;
    bySchool: string;
    bySchoolDesc: string;
    byLevel: string;
    byLevelDesc: string;
    level: string;
    school: string;
    accuracy: string;
    topStudents: string;
    topStudentsDesc: string;
    noTrendData: string;
    noGameData: string;
    noSchoolData: string;
    noStudentData: string;
    noDataForSlice: string;
    sliceTitle: string;
    sliceDesc: string;
    timePresets: Record<"all" | "7d" | "30d" | "90d" | "custom", string>;
    dateFrom: string;
    dateTo: string;
    filterSchool: string;
    filterGame: string;
    filterLevel: string;
    filterStudent: string;
    allSchools: string;
    allGames: string;
    allLevels: string;
    allStudents: string;
    groupByTime: string;
    groupByLabels: Record<"day" | "week" | "month", string>;
    applyFilters: string;
    resetFilters: string;
    dataRange: string;
    loadingSlice: string;
    dwNotReady: string;
    dwSetupHint: string;
    dwStep1: string;
    dwStep2: string;
    dwStep3: string;
  };
  liveQuiz: {
    studentTitle: string;
    studentDesc: string;
    loadingSessions: string;
    joinByCodeTitle: string;
    joinByCodeDesc: string;
    joinCodePlaceholder: string;
    joinByCodeButton: string;
    joining: string;
    activeRooms: string;
    noActiveRooms: string;
    practiceOffline: string;
    codeLabel: string;
    joinedCount: string;
    questionsCount: string;
    offlinePracticeBadge: string;
    statusLobby: string;
    statusLive: string;
    statusEnded: string;
    teacherTitle: string;
    teacherDesc: string;
    createTitle: string;
    createDesc: string;
    classLabel: string;
    noClasses: string;
    allowOffline: string;
    noTopicsHint: string;
    categoryRobotics: string;
    categoryMath: string;
    categoryChess: string;
    categoryCustom: string;
    openingRoom: string;
    questionsEach: string;
    createAndOpen: string;
    selectClassTopic: string;
    yourSessions: string;
    noSessions: string;
    sessionJoined: string;
    sessionQuestions: string;
    offlineOk: string;
    initializingRoom: string;
    backToHub: string;
    copyCodeTitle: string;
    offlineEnabled: string;
    participants: string;
    noParticipants: string;
    answeredOf: string;
    joinRoom: string;
    waitingLobby: string;
    waitingLobbyDesc: string;
    startForEveryone: string;
    hostController: string;
    questionOf: string;
    secondsLeft: string;
    nextQuestion: string;
    endNow: string;
    inRoomTitle: string;
    inRoomDesc: string;
    waitingTeacher: string;
    offlinePracticeMode: string;
    liveChallenge: string;
    correct: string;
    incorrect: string;
    submitAnswer: string;
    sessionEnded: string;
    sessionEndedOffline: string;
    sessionEndedClosed: string;
    myFinalResults: string;
    liveScore: string;
    offlineScore: string;
    defaultStudentName: string;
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
  auth: {
    title: string;
    subtitle: string;
    email: string;
    emailPlaceholder: string;
    password: string;
    signIn: string;
    signingIn: string;
    needAccount: string;
    sessionError: string;
    signInFailed: string;
    loadingSignIn: string;
  };
  quizBuilder: {
    title: string;
    desc: string;
    createNew: string;
    quizTitle: string;
    quizTitlePlaceholder: string;
    quizDescription: string;
    quizDescriptionPlaceholder: string;
    secondsPerQuestion: string;
    questions: string;
    addQuestion: string;
    questionLabel: string;
    questionPrompt: string;
    optionLabel: string;
    optionPlaceholder: string;
    correctAnswer: string;
    explanationOptional: string;
    explanationPlaceholder: string;
    saveQuiz: string;
    cancel: string;
    savedSuccess: string;
    myQuizzes: string;
    questionsCount: string;
    deleteConfirm: string;
  };
  admin: {
    students: {
      title: string;
      descSuper: string;
      descTenant: string;
      quickStats: string;
      quickStatsDesc: string;
      noStudents: string;
    };
    teachers: {
      title: string;
      descSuper: string;
      descTenant: string;
      addTitle: string;
      addDesc: string;
      staffTitle: string;
      staffDesc: string;
      noTeachers: string;
      manageStudents: string;
    };
    classes: {
      titleAll: string;
      titleMine: string;
      descSuper: string;
      descTenant: string;
      noClassesTeacher: string;
      noClassesStudent: string;
      manageDesc: string;
      rosterDesc: string;
      newClass: string;
      noClassesYet: string;
      clickRoster: string;
      assignedTeacher: string;
      viewRoster: string;
      classCount: string;
    };
    classrooms: {
      titleTeacher: string;
      titleStudent: string;
      descTeacher: string;
      descStudent: string;
    };
    editStudent: {
      title: string;
      subtitle: string;
      enrolledAt: string;
      noSchool: string;
      pendingAuthHint: string;
      joined: string;
      awaitingFirstLogin: string;
      signInPassword: string;
      passwordFirstLogin: string;
      saved: string;
    };
    studentSearch: {
      title: string;
      desc: string;
      trigger: string;
      findTitle: string;
      findDesc: string;
      placeholder: string;
      sort: string;
      noMatch: string;
      countOf: string;
      noEmail: string;
      sortNameAsc: string;
      sortNameDesc: string;
      sortEmailAsc: string;
      sortNewest: string;
      sortOldest: string;
    };
    schools: {
      partnerSchools: string;
      students: string;
      teachers: string;
      classes: string;
      pendingLogins: string;
      pageTitle: string;
      pageDesc: string;
      addSchool: string;
      cardTitle: string;
      cardDesc: string;
      noSchools: string;
      viewSchool: string;
      pending: string;
    };
    table: {
      name: string;
      email: string;
      status: string;
      school: string;
      region: string;
      students: string;
      classes: string;
    };
    status: {
      active: string;
      awaitingLogin: string;
    };
    forms: {
      createAccount: string;
      createAccountDesc: string;
      fullName: string;
      email: string;
      tempPassword: string;
      role: string;
      schoolTenant: string;
      loadingSchools: string;
      createAccountBtn: string;
      enrollmentSuccess: string;
      save: string;
      delete: string;
      back: string;
      avatarUrl: string;
      newPassword: string;
      newPasswordHint: string;
      deleteStudentConfirm: string;
      searchStudents: string;
    };
    levelBuilder: {
      title: string;
      desc: string;
    };
    reports: {
      title: string;
      desc: string;
      enrollmentFor: string;
      totalLearners: string;
      activePending: string;
      activationRate: string;
      loggedInHint: string;
      nextSteps: string;
      drillDown: string;
      viewAllStudents: string;
      viewTeachers: string;
    };
    school: {
      title: string;
      desc: string;
    };
    misc: {
      quickActions: string;
      quickActionsDesc: string;
      schoolDetails: string;
      schoolDetailsDesc: string;
      name: string;
      region: string;
      slug: string;
      manage: string;
      viewAll: string;
      createManageClasses: string;
      enrollStudent: string;
      addTeacher: string;
      updateSchool: string;
      viewReports: string;
      yourSchool: string;
      accessDenied: string;
      studentSingular: string;
      studentPlural: string;
      teacherSingular: string;
      teacherPlural: string;
    };
  };
  superAdmin: {
    title: string;
    subtitle: string;
    platformAnalytics: string;
    partnerSchools: string;
    partnerSchoolsCard: string;
    partnerSchoolsDesc: string;
    viewAll: string;
    noSchools: string;
    addFirstSchool: string;
    statSchools: string;
    statSchoolsChange: string;
    statStudents: string;
    statStudentsChange: string;
    statTeachers: string;
    statTeachersChange: string;
    statClasses: string;
    statClassesChange: string;
  };
  tenantAdmin: {
    subtitle: string;
    editSchool: string;
    teachers: string;
    activeStudents: string;
    awaitingLogin: string;
    quickActions: string;
    quickActionsDesc: string;
    schoolDetails: string;
    schoolDetailsDesc: string;
    name: string;
    region: string;
    slug: string;
    createManageClasses: string;
    enrollStudent: string;
    addTeacher: string;
    updateSchool: string;
    viewReports: string;
    yourSchool: string;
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
      "Upload a photo or paste a direct link. Leave empty to use your initials.",
    uploadPhoto: "Upload photo",
    changePhoto: "Change photo",
    removePhoto: "Remove",
    avatarUploadHint: "JPEG, PNG, WebP, or GIF · max 5 MB",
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
  platformAnalytics: {
    title: "Platform analytics",
    subtitle:
      "Slice the star schema by time and dimension — school, game, level, or student.",
    backToOverview: "Platform overview",
    dwSynced: "Warehouse synced",
    factRows: "fact rows",
    factRowsInSlice: "sessions in slice",
    schools: "Schools",
    students: "Students",
    sessions: "Sessions",
    avgAccuracy: "Avg accuracy",
    passRate: "pass rate",
    totalXp: "Total XP",
    avgDuration: "Avg duration",
    inSlice: "in current slice",
    dailyTrend: "Daily activity",
    dailyTrendDesc: "Sessions and XP grouped by calendar day.",
    weeklyTrend: "Weekly activity",
    weeklyTrendDesc: "Sessions and XP grouped by week (dim_date).",
    monthlyTrend: "Monthly activity",
    monthlyTrendDesc: "Sessions and XP grouped by month.",
    byGame: "Activity by game",
    byGameDesc: "Session volume per mind game in the slice.",
    bySchool: "Activity by school",
    bySchoolDesc: "Engagement and pass rate per school in the slice.",
    byLevel: "Activity by level",
    byLevelDesc: "Level breakdown when a game is selected (dim_game_level).",
    level: "Level",
    school: "School",
    accuracy: "Accuracy",
    topStudents: "Top students",
    topStudentsDesc: "Highest XP in the current slice.",
    noTrendData: "No activity for this time range.",
    noGameData: "No game sessions in this slice.",
    noSchoolData: "No school activity in this slice.",
    noStudentData: "No students in this slice.",
    noDataForSlice: "No completed sessions match these filters. Try a wider date range or fewer dimensions.",
    sliceTitle: "Slice & drill-down",
    sliceDesc:
      "Filter fact_learning_activity by dim_date, dim_school, dim_game, dim_game_level, and dim_student.",
    timePresets: {
      all: "All time",
      "7d": "Last 7 days",
      "30d": "Last 30 days",
      "90d": "Last 90 days",
      custom: "Custom range",
    },
    dateFrom: "From",
    dateTo: "To",
    filterSchool: "School (dim_school)",
    filterGame: "Game (dim_game)",
    filterLevel: "Level (dim_game_level)",
    filterStudent: "Student (dim_student)",
    allSchools: "All schools",
    allGames: "All games",
    allLevels: "All levels",
    allStudents: "All students",
    groupByTime: "Trend granularity",
    groupByLabels: {
      day: "By day",
      week: "By week",
      month: "By month",
    },
    applyFilters: "Apply slice",
    resetFilters: "Reset",
    dataRange: "Warehouse data",
    loadingSlice: "Loading slice…",
    dwNotReady: "Data warehouse not connected",
    dwSetupHint: "Connect the Next.js app to your DW Supabase project:",
    dwStep1: "Run supabase/dw/001_star_schema.sql in the DW project.",
    dwStep2: "Add DW_SUPABASE_URL and DW_SUPABASE_SERVICE_ROLE_KEY to .env.local.",
    dwStep3: "Run the ETL (curl or scheduled job) to load facts.",
  },
  liveQuiz: {
    studentTitle: "Live Quizzes",
    studentDesc:
      "Join synchronous quizzes started by your teacher. Enter a room code, play with classmates in real time, or complete ended sessions at your own pace.",
    loadingSessions: "Loading quiz sessions…",
    joinByCodeTitle: "Join with invitation code",
    joinByCodeDesc:
      "Your teacher shares a 6-character code when the quiz starts. Enter it below to join the room.",
    joinCodePlaceholder: "e.g. ABC123",
    joinByCodeButton: "Join quiz",
    joining: "Joining…",
    activeRooms: "Active Rooms",
    noActiveRooms:
      "No live quizzes active right now. Ask your teacher for a room code or wait for a session to appear here.",
    practiceOffline: "Practice Offline",
    codeLabel: "Code",
    joinedCount: "{count} joined",
    questionsCount: "{count} questions",
    offlinePracticeBadge: "Offline practice",
    statusLobby: "Lobby",
    statusLive: "Live",
    statusEnded: "Ended",
    teacherTitle: "Live Quiz Room",
    teacherDesc:
      "Pick a topic, create a session for your class, and run a synchronized quiz with all joined students.",
    createTitle: "Create live quiz",
    createDesc:
      "Students enrolled in the selected class can join from their dashboard or with the invitation code.",
    classLabel: "Class",
    noClasses: "No classes assigned",
    allowOffline: "Allow offline practice after live session ends",
    noTopicsHint:
      "No quiz topics loaded. Run migration 016_seed_quiz_topics.sql in Supabase, then refresh this page.",
    categoryRobotics: "Robotics",
    categoryMath: "Math",
    categoryChess: "Chess",
    categoryCustom: "My quizzes",
    openingRoom: "Opening quiz room…",
    questionsEach: "{count} questions · {seconds}s each",
    createAndOpen: "Create & open room",
    selectClassTopic: "Select a class and a quiz topic.",
    yourSessions: "Your sessions",
    noSessions: "No live quizzes yet.",
    sessionJoined: "{count} joined",
    sessionQuestions: "{count} questions",
    offlineOk: "offline OK",
    initializingRoom: "Initializing live quiz room…",
    backToHub: "Back to Hub",
    copyCodeTitle: "Click to copy join code",
    offlineEnabled: "Offline practice enabled",
    participants: "Participants ({count})",
    noParticipants: "No students have joined yet.",
    answeredOf: "{answered} of {total} answered ({pct}%)",
    joinRoom: "Join Live Quiz Room",
    waitingLobby: "Waiting Lobby",
    waitingLobbyDesc:
      "Students enrolled in {className} can join from their dashboard or with the invitation code. When everyone is here, start the live session.",
    startForEveryone: "Start Quiz For Everyone",
    hostController: "Host Controller Mode",
    questionOf: "Question {current} of {total}",
    secondsLeft: "{seconds}s left",
    nextQuestion: "Next Question / End",
    endNow: "End Now",
    inRoomTitle: "You're in the room!",
    inRoomDesc:
      "Welcome, {name}. Please wait comfortably. The session will start automatically when the teacher begins.",
    waitingTeacher: "Waiting for teacher to start…",
    offlinePracticeMode: "Offline Practice Mode",
    liveChallenge: "Live Challenge",
    correct: "Correct!",
    incorrect: "Incorrect.",
    submitAnswer: "Submit Answer",
    sessionEnded: "Session Ended",
    sessionEndedOffline:
      "You can continue practicing remaining questions offline at your own pace.",
    sessionEndedClosed: "The live session has been closed by the teacher.",
    myFinalResults: "My final results:",
    liveScore: "Live: {score} / {total}",
    offlineScore: "Offline: {score} / {total}",
    defaultStudentName: "Student",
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
  auth: {
    title: "Sign in to LearnSphere",
    subtitle:
      "Student accounts are created by your school. Use the email and password provided by your administrator.",
    email: "Email",
    emailPlaceholder: "you@school.edu",
    password: "Password",
    signIn: "Sign In",
    signingIn: "Signing in…",
    needAccount:
      "Need an account? Ask your school director or teacher to enroll you.",
    sessionError:
      "Sign-in succeeded but session was not established. Please try again.",
    signInFailed: "Sign in failed.",
    loadingSignIn: "Loading sign in…",
  },
  quizBuilder: {
    title: "Create your own quiz",
    desc: "Build multiple-choice questions manually — no AI required. Saved quizzes appear below and in the topic picker.",
    createNew: "New custom quiz",
    quizTitle: "Quiz title",
    quizTitlePlaceholder: "e.g. Chapter 5 review",
    quizDescription: "Description (optional)",
    quizDescriptionPlaceholder: "Short summary for students",
    secondsPerQuestion: "Seconds per question",
    questions: "Questions",
    addQuestion: "Add question",
    questionLabel: "Question {n}",
    questionPrompt: "Question text",
    optionLabel: "Option {n}",
    optionPlaceholder: "Answer choice",
    correctAnswer: "Correct answer",
    explanationOptional: "Explanation (optional)",
    explanationPlaceholder: "Shown after answering",
    saveQuiz: "Save quiz",
    cancel: "Cancel",
    savedSuccess: "Quiz saved! Select it below to host a live session.",
    myQuizzes: "Your custom quizzes",
    questionsCount: "questions",
    deleteConfirm: 'Delete "{title}"? This cannot be undone.',
  },
  admin: {
    students: {
      title: "Students",
      descSuper:
        "All students across partner schools. Create accounts, then search to view or edit.",
      descTenant:
        "Students at your school only. Create accounts, then search to view or edit.",
      quickStats: "Quick stats",
      quickStatsDesc:
        "{count} student(s) in your scope. Use Search students to browse, sort, and open a profile.",
      noStudents: "No students yet. Create an account above.",
    },
    teachers: {
      title: "Teachers",
      descSuper: "All teachers across partner schools.",
      descTenant:
        "Teachers at your school only. Assign them to classes after they sign in.",
      addTitle: "Add teacher",
      addDesc:
        "Create a teacher account. They sign in with the email and password you set.",
      staffTitle: "Teaching staff",
      staffDesc: "{count} teacher(s)",
      noTeachers: "No teachers yet. Create an account above.",
      manageStudents: "Manage students",
    },
    classes: {
      titleAll: "All Classes",
      titleMine: "Classes",
      descSuper:
        "Every class across partner schools. Each card shows the five most recent enrollments.",
      descTenant: "Your school classes with the latest enrolled students.",
      noClassesTeacher:
        "No classes assigned yet. Ask your school director to assign you.",
      noClassesStudent: "You are not enrolled in any class yet.",
      manageDesc: "Manage teacher assignment and student roster",
      rosterDesc: "Class roster and details",
      newClass: "New class",
      noClassesYet: "No classes yet. Create your first class to get started.",
      clickRoster: "Click to view roster",
      assignedTeacher: "You are the assigned teacher",
      viewRoster: "View roster",
      classCount: "{count} class(es)",
    },
    classrooms: {
      titleTeacher: "My classrooms",
      titleStudent: "My classes",
      descTeacher: "Classes assigned to you by your school director.",
      descStudent: "Classes you are enrolled in.",
    },
    editStudent: {
      title: "Edit student",
      subtitle: "Update account details or remove this student.",
      enrolledAt: "Enrolled at {school}",
      noSchool: "No school assigned",
      pendingAuthHint:
        "Auth account is created when they sign in for the first time",
      joined: "Joined {date}",
      awaitingFirstLogin: "Awaiting first login",
      signInPassword: "Sign-in password",
      passwordFirstLogin: "Password for first login",
      saved: "Changes saved successfully.",
    },
    studentSearch: {
      title: "Search students",
      desc: "Find a student by name or email, sort results, and open their profile.",
      trigger: "Search students",
      findTitle: "Find a student",
      findDesc:
        "Search and sort enrolled students. Select one to view or edit their profile.",
      placeholder: "Search by name or email…",
      sort: "Sort",
      noMatch: "No students match your search.",
      countOf: "{filtered} of {total} student(s)",
      noEmail: "No email",
      sortNameAsc: "Name (A → Z)",
      sortNameDesc: "Name (Z → A)",
      sortEmailAsc: "Email (A → Z)",
      sortNewest: "Newest first",
      sortOldest: "Oldest first",
    },
    schools: {
      partnerSchools: "Partner Schools",
      students: "Students",
      teachers: "Teachers",
      classes: "Classes",
      pendingLogins: "Pending logins",
      pageTitle: "Partner Schools",
      pageDesc:
        "All schools onboarded to LearnSphere. View stats, edit profiles, and drill into classes and users per school.",
      addSchool: "Add school",
      cardTitle: "{count} partner school(s)",
      cardDesc: "Click a school to view details and manage its profile",
      noSchools: "No partner schools yet. Add your first school to get started.",
      viewSchool: "View school",
      pending: "pending",
    },
    table: {
      name: "Name",
      email: "Email",
      status: "Status",
      school: "School",
      region: "Region",
      students: "Students",
      classes: "Classes",
    },
    status: {
      active: "Active",
      awaitingLogin: "Awaiting login",
    },
    forms: {
      createAccount: "Create account",
      createAccountDesc:
        "Provision login credentials and assign a school (tenant). Students cannot self-register.",
      fullName: "Full name",
      email: "Email",
      tempPassword: "Temporary password",
      role: "Role",
      schoolTenant: "School (tenant)",
      loadingSchools: "Loading schools…",
      createAccountBtn: "Create account",
      enrollmentSuccess:
        "Enrollment saved for {name}. They will get a Supabase login on first sign-in with the email and password you set.",
      save: "Save changes",
      delete: "Delete student",
      back: "Back to students",
      avatarUrl: "Avatar URL (optional)",
      newPassword: "New password (optional)",
      newPasswordHint: "Leave blank to keep current password",
      deleteStudentConfirm:
        "Delete {name}? This removes their login and profile permanently.",
      searchStudents: "Search students",
    },
    levelBuilder: {
      title: "AI Level Builder",
      desc: "Generate mind-game levels with AI assistance.",
    },
    reports: {
      title: "School reports",
      desc: "Enrollment snapshot for {school}.",
      enrollmentFor: "Enrollment snapshot for {school}.",
      totalLearners: "Total learners",
      activePending: "{active} active · {pending} pending",
      activationRate: "Activation rate",
      loggedInHint: "Students who logged in",
      nextSteps: "Next steps",
      drillDown: "Drill down into your data",
      viewAllStudents: "View all students",
      viewTeachers: "View teachers",
    },
    school: {
      title: "School settings",
      desc: "Update your school's profile and branding.",
    },
    misc: {
      quickActions: "Quick actions",
      quickActionsDesc: "Common tasks for your school",
      schoolDetails: "School details",
      schoolDetailsDesc: "Summary from your tenant record",
      name: "Name",
      region: "Region",
      slug: "Slug",
      manage: "Manage",
      viewAll: "View all",
      createManageClasses: "Create or manage classes",
      enrollStudent: "Enroll a student",
      addTeacher: "Add a teacher",
      updateSchool: "Update school details",
      viewReports: "View reports",
      yourSchool: "Your school",
      accessDenied: "Access denied.",
      studentSingular: "student",
      studentPlural: "students",
      teacherSingular: "teacher",
      teacherPlural: "teachers",
    },
  },
  superAdmin: {
    title: "Enterprise Overview",
    subtitle: "Manage partner schools and monitor platform-wide activity.",
    platformAnalytics: "Platform analytics",
    partnerSchools: "Partner Schools",
    partnerSchoolsCard: "Registered Partner Schools",
    partnerSchoolsDesc: "Schools onboarded to LearnSphere",
    viewAll: "View all",
    noSchools: "No partner schools yet.",
    addFirstSchool: "Add the first school",
    statSchools: "Partner Schools",
    statSchoolsChange: "On platform",
    statStudents: "Total Students",
    statStudentsChange: "Active accounts",
    statTeachers: "Teachers",
    statTeachersChange: "Across all schools",
    statClasses: "Classes",
    statClassesChange: "Platform-wide",
  },
  tenantAdmin: {
    subtitle:
      "School director dashboard — manage your school, teachers, and students.",
    editSchool: "Edit school info",
    teachers: "Teachers",
    activeStudents: "Active students",
    awaitingLogin: "Awaiting first login",
    quickActions: "Quick actions",
    quickActionsDesc: "Common tasks for your school",
    schoolDetails: "School details",
    schoolDetailsDesc: "Summary from your tenant record",
    name: "Name",
    region: "Region",
    slug: "Slug",
    createManageClasses: "Create or manage classes",
    enrollStudent: "Enroll a student",
    addTeacher: "Add a teacher",
    updateSchool: "Update school details",
    viewReports: "View reports",
    yourSchool: "Your school",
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
    uploadPhoto: "Téléverser une photo",
    changePhoto: "Changer la photo",
    removePhoto: "Supprimer",
    avatarUploadHint: "JPEG, PNG, WebP ou GIF · max 5 Mo",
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
  platformAnalytics: {
    ...EN.platformAnalytics,
    title: "Analytique plateforme",
    subtitle:
      "Découpez le schéma en étoile par temps et dimension — école, jeu, niveau ou élève.",
    backToOverview: "Vue plateforme",
    dwSynced: "Entrepôt synchronisé",
    factRows: "lignes de faits",
    factRowsInSlice: "sessions dans la tranche",
    inSlice: "dans la tranche actuelle",
    dailyTrendDesc: "Sessions et XP par jour calendaire.",
    weeklyTrend: "Activité hebdomadaire",
    weeklyTrendDesc: "Sessions et XP par semaine (dim_date).",
    monthlyTrend: "Activité mensuelle",
    monthlyTrendDesc: "Sessions et XP par mois.",
    byGameDesc: "Volume de sessions par jeu dans la tranche.",
    bySchoolDesc: "Engagement et taux de réussite par école dans la tranche.",
    byLevel: "Activité par niveau",
    byLevelDesc: "Détail par niveau quand un jeu est sélectionné (dim_game_level).",
    level: "Niveau",
    topStudentsDesc: "Plus gros gains d'XP dans la tranche actuelle.",
    noDataForSlice:
      "Aucune session ne correspond à ces filtres. Élargissez la période ou réduisez les dimensions.",
    sliceTitle: "Tranche et exploration",
    sliceDesc:
      "Filtrez fact_learning_activity par dim_date, dim_school, dim_game, dim_game_level et dim_student.",
    timePresets: {
      all: "Tout",
      "7d": "7 derniers jours",
      "30d": "30 derniers jours",
      "90d": "90 derniers jours",
      custom: "Plage personnalisée",
    },
    dateFrom: "Du",
    dateTo: "Au",
    filterSchool: "École (dim_school)",
    filterGame: "Jeu (dim_game)",
    filterLevel: "Niveau (dim_game_level)",
    filterStudent: "Élève (dim_student)",
    allSchools: "Toutes les écoles",
    allGames: "Tous les jeux",
    allLevels: "Tous les niveaux",
    allStudents: "Tous les élèves",
    groupByTime: "Granularité de tendance",
    groupByLabels: {
      day: "Par jour",
      week: "Par semaine",
      month: "Par mois",
    },
    applyFilters: "Appliquer",
    resetFilters: "Réinitialiser",
    dataRange: "Données entrepôt",
    loadingSlice: "Chargement de la tranche…",
    dwNotReady: "Entrepôt de données non connecté",
    dwSetupHint: "Connectez l'application Next.js à votre projet DW Supabase :",
    dwStep1: "Exécutez supabase/dw/001_star_schema.sql dans le projet DW.",
    dwStep2: "Ajoutez DW_SUPABASE_URL et DW_SUPABASE_SERVICE_ROLE_KEY dans .env.local.",
    dwStep3: "Lancez l'ETL (curl ou tâche planifiée) pour charger les faits.",
  },
  liveQuiz: {
    studentTitle: "Quiz en direct",
    studentDesc:
      "Rejoignez les quiz lancés par votre enseignant. Saisissez un code de salle, jouez en temps réel avec vos camarades ou refaites les sessions terminées à votre rythme.",
    loadingSessions: "Chargement des sessions…",
    joinByCodeTitle: "Rejoindre avec un code d'invitation",
    joinByCodeDesc:
      "Votre enseignant partage un code à 6 caractères au début du quiz. Saisissez-le ci-dessous pour entrer dans la salle.",
    joinCodePlaceholder: "ex. ABC123",
    joinByCodeButton: "Rejoindre le quiz",
    joining: "Connexion…",
    activeRooms: "Salles actives",
    noActiveRooms:
      "Aucun quiz en direct pour le moment. Demandez le code à votre enseignant ou attendez qu'une session apparaisse ici.",
    practiceOffline: "Pratique hors ligne",
    codeLabel: "Code",
    joinedCount: "{count} inscrits",
    questionsCount: "{count} questions",
    offlinePracticeBadge: "Pratique hors ligne",
    statusLobby: "Salle d'attente",
    statusLive: "En direct",
    statusEnded: "Terminé",
    teacherTitle: "Quiz en direct",
    teacherDesc:
      "Choisissez un thème, créez une session pour votre classe et lancez un quiz synchronisé avec tous les élèves connectés.",
    createTitle: "Créer un quiz en direct",
    createDesc:
      "Les élèves inscrits à la classe sélectionnée peuvent rejoindre depuis leur tableau de bord ou avec le code d'invitation.",
    classLabel: "Classe",
    noClasses: "Aucune classe assignée",
    allowOffline: "Autoriser la pratique hors ligne après la session en direct",
    noTopicsHint:
      "Aucun thème de quiz chargé. Exécutez la migration 016_seed_quiz_topics.sql dans Supabase, puis actualisez cette page.",
    categoryRobotics: "Robotique",
    categoryMath: "Mathématiques",
    categoryChess: "Échecs",
    categoryCustom: "Mes quiz",
    openingRoom: "Ouverture de la salle de quiz…",
    questionsEach: "{count} questions · {seconds}s chacune",
    createAndOpen: "Créer et ouvrir la salle",
    selectClassTopic: "Sélectionnez une classe et un thème de quiz.",
    yourSessions: "Vos sessions",
    noSessions: "Aucun quiz en direct pour le moment.",
    sessionJoined: "{count} inscrits",
    sessionQuestions: "{count} questions",
    offlineOk: "hors ligne OK",
    initializingRoom: "Initialisation de la salle de quiz…",
    backToHub: "Retour au hub",
    copyCodeTitle: "Cliquer pour copier le code",
    offlineEnabled: "Pratique hors ligne activée",
    participants: "Participants ({count})",
    noParticipants: "Aucun élève n'a encore rejoint.",
    answeredOf: "{answered} sur {total} ont répondu ({pct}%)",
    joinRoom: "Rejoindre la salle de quiz",
    waitingLobby: "Salle d'attente",
    waitingLobbyDesc:
      "Les élèves inscrits à {className} peuvent rejoindre depuis leur tableau de bord ou avec le code d'invitation. Quand tout le monde est là, lancez la session en direct.",
    startForEveryone: "Démarrer le quiz pour tous",
    hostController: "Mode animateur",
    questionOf: "Question {current} sur {total}",
    secondsLeft: "{seconds}s restantes",
    nextQuestion: "Question suivante / Terminer",
    endNow: "Terminer maintenant",
    inRoomTitle: "Vous êtes dans la salle !",
    inRoomDesc:
      "Bienvenue, {name}. Patientez confortablement. La session démarrera automatiquement quand l'enseignant lancera le quiz.",
    waitingTeacher: "En attente du démarrage par l'enseignant…",
    offlinePracticeMode: "Mode pratique hors ligne",
    liveChallenge: "Défi en direct",
    correct: "Correct !",
    incorrect: "Incorrect.",
    submitAnswer: "Valider la réponse",
    sessionEnded: "Session terminée",
    sessionEndedOffline:
      "Vous pouvez continuer à pratiquer les questions restantes hors ligne, à votre rythme.",
    sessionEndedClosed: "La session en direct a été clôturée par l'enseignant.",
    myFinalResults: "Mes résultats finaux :",
    liveScore: "Direct : {score} / {total}",
    offlineScore: "Hors ligne : {score} / {total}",
    defaultStudentName: "Élève",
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
  auth: {
    title: "Connexion à LearnSphere",
    subtitle:
      "Les comptes élèves sont créés par votre école. Utilisez l'e-mail et le mot de passe fournis par votre administrateur.",
    email: "E-mail",
    emailPlaceholder: "vous@ecole.edu",
    password: "Mot de passe",
    signIn: "Se connecter",
    signingIn: "Connexion…",
    needAccount:
      "Besoin d'un compte ? Demandez à votre directeur ou enseignant de vous inscrire.",
    sessionError:
      "Connexion réussie mais session non établie. Veuillez réessayer.",
    signInFailed: "Échec de la connexion.",
    loadingSignIn: "Chargement de la connexion…",
  },
  quizBuilder: {
    title: "Créer votre propre quiz",
    desc: "Composez des questions à choix multiples manuellement — sans IA. Les quiz enregistrés apparaissent ci-dessous et dans le sélecteur de thèmes.",
    createNew: "Nouveau quiz personnalisé",
    quizTitle: "Titre du quiz",
    quizTitlePlaceholder: "ex. Révision chapitre 5",
    quizDescription: "Description (optionnel)",
    quizDescriptionPlaceholder: "Court résumé pour les élèves",
    secondsPerQuestion: "Secondes par question",
    questions: "Questions",
    addQuestion: "Ajouter une question",
    questionLabel: "Question {n}",
    questionPrompt: "Texte de la question",
    optionLabel: "Option {n}",
    optionPlaceholder: "Choix de réponse",
    correctAnswer: "Bonne réponse",
    explanationOptional: "Explication (optionnel)",
    explanationPlaceholder: "Affichée après la réponse",
    saveQuiz: "Enregistrer le quiz",
    cancel: "Annuler",
    savedSuccess: "Quiz enregistré ! Sélectionnez-le ci-dessous pour lancer une session.",
    myQuizzes: "Vos quiz personnalisés",
    questionsCount: "questions",
    deleteConfirm: 'Supprimer « {title} » ? Action irréversible.',
  },
  admin: {
    students: {
      title: "Élèves",
      descSuper:
        "Tous les élèves des écoles partenaires. Créez des comptes, puis recherchez pour consulter ou modifier.",
      descTenant:
        "Élèves de votre école uniquement. Créez des comptes, puis recherchez pour consulter ou modifier.",
      quickStats: "Statistiques rapides",
      quickStatsDesc:
        "{count} élève(s) dans votre périmètre. Utilisez Rechercher pour parcourir et ouvrir un profil.",
      noStudents: "Aucun élève. Créez un compte ci-dessus.",
    },
    teachers: {
      title: "Enseignants",
      descSuper: "Tous les enseignants des écoles partenaires.",
      descTenant:
        "Enseignants de votre école uniquement. Assignez-les aux classes après leur première connexion.",
      addTitle: "Ajouter un enseignant",
      addDesc:
        "Créez un compte enseignant. Il se connecte avec l'e-mail et le mot de passe que vous définissez.",
      staffTitle: "Corps enseignant",
      staffDesc: "{count} enseignant(s)",
      noTeachers: "Aucun enseignant. Créez un compte ci-dessus.",
      manageStudents: "Gérer les élèves",
    },
    classes: {
      titleAll: "Toutes les classes",
      titleMine: "Classes",
      descSuper:
        "Toutes les classes des écoles partenaires. Chaque carte affiche les cinq dernières inscriptions.",
      descTenant: "Classes de votre école avec les derniers élèves inscrits.",
      noClassesTeacher:
        "Aucune classe assignée. Demandez à votre directeur de vous en assigner une.",
      noClassesStudent: "Vous n'êtes inscrit à aucune classe.",
      manageDesc: "Gérer l'enseignant assigné et la liste des élèves",
      rosterDesc: "Liste et détails de la classe",
      newClass: "Nouvelle classe",
      noClassesYet: "Aucune classe. Créez votre première classe pour commencer.",
      clickRoster: "Cliquer pour voir la liste",
      assignedTeacher: "Vous êtes l'enseignant assigné",
      viewRoster: "Voir la liste",
      classCount: "{count} classe(s)",
    },
    classrooms: {
      titleTeacher: "Mes salles de classe",
      titleStudent: "Mes classes",
      descTeacher: "Classes assignées par votre directeur d'école.",
      descStudent: "Classes où vous êtes inscrit.",
    },
    editStudent: {
      title: "Modifier l'élève",
      subtitle: "Mettre à jour le compte ou supprimer cet élève.",
      enrolledAt: "Inscrit à {school}",
      noSchool: "Aucune école assignée",
      pendingAuthHint:
        "Le compte auth est créé lors de la première connexion",
      joined: "Inscrit le {date}",
      awaitingFirstLogin: "En attente de première connexion",
      signInPassword: "Mot de passe de connexion",
      passwordFirstLogin: "Mot de passe pour la première connexion",
      saved: "Modifications enregistrées.",
    },
    studentSearch: {
      title: "Rechercher des élèves",
      desc: "Trouvez un élève par nom ou e-mail, triez et ouvrez son profil.",
      trigger: "Rechercher des élèves",
      findTitle: "Trouver un élève",
      findDesc:
        "Recherchez et triez les élèves inscrits. Sélectionnez-en un pour voir ou modifier son profil.",
      placeholder: "Rechercher par nom ou e-mail…",
      sort: "Trier",
      noMatch: "Aucun élève ne correspond à votre recherche.",
      countOf: "{filtered} sur {total} élève(s)",
      noEmail: "Pas d'e-mail",
      sortNameAsc: "Nom (A → Z)",
      sortNameDesc: "Nom (Z → A)",
      sortEmailAsc: "E-mail (A → Z)",
      sortNewest: "Plus récents",
      sortOldest: "Plus anciens",
    },
    schools: {
      partnerSchools: "Écoles partenaires",
      students: "Élèves",
      teachers: "Enseignants",
      classes: "Classes",
      pendingLogins: "Connexions en attente",
    },
    table: {
      name: "Nom",
      email: "E-mail",
      status: "Statut",
      school: "École",
      region: "Région",
      students: "Élèves",
      classes: "Classes",
    },
    status: {
      active: "Actif",
      awaitingLogin: "En attente de connexion",
    },
    forms: {
      createAccount: "Créer un compte",
      createAccountDesc:
        "Provisionnez les identifiants et assignez une école (tenant). Les élèves ne peuvent pas s'inscrire seuls.",
      fullName: "Nom complet",
      email: "E-mail",
      tempPassword: "Mot de passe temporaire",
      role: "Rôle",
      schoolTenant: "École (tenant)",
      loadingSchools: "Chargement des écoles…",
      createAccountBtn: "Créer le compte",
      enrollmentSuccess:
        "Inscription enregistrée pour {name}. Connexion Supabase à la première connexion avec l'e-mail et le mot de passe définis.",
      save: "Enregistrer",
      delete: "Supprimer l'élève",
      back: "Retour aux élèves",
      avatarUrl: "URL de l'avatar (optionnel)",
      newPassword: "Nouveau mot de passe (optionnel)",
      newPasswordHint: "Laisser vide pour conserver le mot de passe actuel",
      deleteStudentConfirm:
        "Supprimer {name} ? Cela retire définitivement son compte et son profil.",
      searchStudents: "Rechercher des élèves",
    },
    levelBuilder: {
      title: "Créateur IA de niveaux",
      desc: "Générez des niveaux de jeux mentaux avec l'aide de l'IA.",
    },
    reports: {
      title: "Rapports",
      desc: "Résumés d'activité et d'engagement de l'école.",
    },
    school: {
      title: "Paramètres de l'école",
      desc: "Mettez à jour le profil et l'image de votre école.",
    },
    misc: {
      quickActions: "Actions rapides",
      quickActionsDesc: "Tâches courantes pour votre école",
      schoolDetails: "Détails de l'école",
      schoolDetailsDesc: "Résumé de votre fiche tenant",
      name: "Nom",
      region: "Région",
      slug: "Identifiant",
      manage: "Gérer",
      viewAll: "Tout voir",
      createManageClasses: "Créer ou gérer les classes",
      enrollStudent: "Inscrire un élève",
      addTeacher: "Ajouter un enseignant",
      updateSchool: "Mettre à jour l'école",
      viewReports: "Voir les rapports",
      yourSchool: "Votre école",
      accessDenied: "Accès refusé.",
      studentSingular: "élève",
      studentPlural: "élèves",
      teacherSingular: "enseignant",
      teacherPlural: "enseignants",
    },
  },
  superAdmin: {
    title: "Vue d'ensemble entreprise",
    subtitle: "Gérez les écoles partenaires et l'activité de la plateforme.",
    platformAnalytics: "Analytique plateforme",
    partnerSchools: "Écoles partenaires",
    partnerSchoolsCard: "Écoles partenaires inscrites",
    partnerSchoolsDesc: "Écoles intégrées à LearnSphere",
    viewAll: "Tout voir",
    noSchools: "Aucune école partenaire.",
    addFirstSchool: "Ajouter la première école",
    statSchools: "Écoles partenaires",
    statSchoolsChange: "Sur la plateforme",
    statStudents: "Total élèves",
    statStudentsChange: "Comptes actifs",
    statTeachers: "Enseignants",
    statTeachersChange: "Toutes écoles confondues",
    statClasses: "Classes",
    statClassesChange: "À l'échelle de la plateforme",
  },
  tenantAdmin: {
    subtitle:
      "Tableau de bord directeur — gérez votre école, enseignants et élèves.",
    editSchool: "Modifier l'école",
    teachers: "Enseignants",
    activeStudents: "Élèves actifs",
    awaitingLogin: "Première connexion en attente",
    quickActions: "Actions rapides",
    quickActionsDesc: "Tâches courantes pour votre école",
    schoolDetails: "Détails de l'école",
    schoolDetailsDesc: "Résumé de votre fiche tenant",
    name: "Nom",
    region: "Région",
    slug: "Identifiant",
    createManageClasses: "Créer ou gérer les classes",
    enrollStudent: "Inscrire un élève",
    addTeacher: "Ajouter un enseignant",
    updateSchool: "Mettre à jour l'école",
    viewReports: "Voir les rapports",
    yourSchool: "Votre école",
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
    uploadPhoto: "رفع صورة",
    changePhoto: "تغيير الصورة",
    removePhoto: "إزالة",
    avatarUploadHint: "JPEG أو PNG أو WebP أو GIF · حد 5 م.ب",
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
  platformAnalytics: {
    ...EN.platformAnalytics,
    title: "تحليلات المنصة",
    subtitle:
      "قسّم مخطط النجمة حسب الوقت والبُعد — المدرسة، اللعبة، المستوى أو الطالب.",
    backToOverview: "نظرة عامة على المنصة",
    dwSynced: "تم مزامنة المستودع",
    factRows: "صفوف حقائق",
    factRowsInSlice: "جلسات في الشريحة",
    inSlice: "في الشريحة الحالية",
    dailyTrendDesc: "الجلسات وXP مجمّعة حسب اليوم.",
    weeklyTrend: "النشاط الأسبوعي",
    weeklyTrendDesc: "الجلسات وXP مجمّعة أسبوعياً (dim_date).",
    monthlyTrend: "النشاط الشهري",
    monthlyTrendDesc: "الجلسات وXP مجمّعة شهرياً.",
    byGameDesc: "حجم الجلسات لكل لعبة في الشريحة.",
    bySchoolDesc: "التفاعل ومعدل النجاح لكل مدرسة في الشريحة.",
    byLevel: "النشاط حسب المستوى",
    byLevelDesc: "تفصيل المستويات عند اختيار لعبة (dim_game_level).",
    level: "المستوى",
    topStudentsDesc: "أعلى XP في الشريحة الحالية.",
    noDataForSlice:
      "لا توجد جلسات تطابق هذه الفلاتر. جرّب نطاقاً زمنياً أوسع أو أبعاداً أقل.",
    sliceTitle: "تقطيع واستكشاف",
    sliceDesc:
      "صفِّ fact_learning_activity حسب dim_date وdim_school وdim_game وdim_game_level وdim_student.",
    timePresets: {
      all: "كل الوقت",
      "7d": "آخر 7 أيام",
      "30d": "آخر 30 يوماً",
      "90d": "آخر 90 يوماً",
      custom: "نطاق مخصص",
    },
    dateFrom: "من",
    dateTo: "إلى",
    filterSchool: "المدرسة (dim_school)",
    filterGame: "اللعبة (dim_game)",
    filterLevel: "المستوى (dim_game_level)",
    filterStudent: "الطالب (dim_student)",
    allSchools: "كل المدارس",
    allGames: "كل الألعاب",
    allLevels: "كل المستويات",
    allStudents: "كل الطلاب",
    groupByTime: "دقة الاتجاه",
    groupByLabels: {
      day: "يومياً",
      week: "أسبوعياً",
      month: "شهرياً",
    },
    applyFilters: "تطبيق",
    resetFilters: "إعادة تعيين",
    dataRange: "بيانات المستودع",
    loadingSlice: "جاري تحميل الشريحة…",
    dwNotReady: "مستودع البيانات غير متصل",
    dwSetupHint: "اربط تطبيق Next.js بمشروع DW Supabase:",
    dwStep1: "نفّذ supabase/dw/001_star_schema.sql في مشروع DW.",
    dwStep2: "أضف DW_SUPABASE_URL و DW_SUPABASE_SERVICE_ROLE_KEY إلى .env.local.",
    dwStep3: "شغّل ETL (curl أو مهمة مجدولة) لتحميل الحقائق.",
  },
  liveQuiz: {
    studentTitle: "اختبارات مباشرة",
    studentDesc:
      "انضم إلى الاختبارات التي يبدأها معلمك. أدخل رمز الغرفة، العب مع زملائك في الوقت الفعلي، أو أكمل الجلسات المنتهية بوتيرتك.",
    loadingSessions: "جاري تحميل الجلسات…",
    joinByCodeTitle: "الانضمام برمز الدعوة",
    joinByCodeDesc:
      "يشارك معلمك رمزاً من 6 أحرف عند بدء الاختبار. أدخله أدناه للانضمام إلى الغرفة.",
    joinCodePlaceholder: "مثال ABC123",
    joinByCodeButton: "انضم للاختبار",
    joining: "جاري الانضمام…",
    activeRooms: "الغرف النشطة",
    noActiveRooms:
      "لا توجد اختبارات مباشرة الآن. اطلب الرمز من معلمك أو انتظر ظهور جلسة هنا.",
    practiceOffline: "تدريب دون اتصال",
    codeLabel: "الرمز",
    joinedCount: "{count} منضم",
    questionsCount: "{count} أسئلة",
    offlinePracticeBadge: "تدريب دون اتصال",
    statusLobby: "الانتظار",
    statusLive: "مباشر",
    statusEnded: "منتهي",
    teacherTitle: "غرفة الاختبار المباشر",
    teacherDesc:
      "اختر موضوعاً، أنشئ جلسة لفصلك، وشغّل اختباراً متزامناً مع جميع الطلاب المنضمين.",
    createTitle: "إنشاء اختبار مباشر",
    createDesc:
      "يمكن للطلاب المسجلين في الفصل المحدد الانضمام من لوحة التحكم أو برمز الدعوة.",
    classLabel: "الفصل",
    noClasses: "لا توجد فصول معيّنة",
    allowOffline: "السماح بالتدريب دون اتصال بعد انتهاء الجلسة المباشرة",
    noTopicsHint:
      "لم تُحمّل مواضيع الاختبار. نفّذ migration 016_seed_quiz_topics.sql في Supabase ثم حدّث الصفحة.",
    categoryRobotics: "الروبوتات",
    categoryMath: "الرياضيات",
    categoryChess: "الشطرنج",
    categoryCustom: "اختباراتي",
    openingRoom: "جاري فتح غرفة الاختبار…",
    questionsEach: "{count} أسئلة · {seconds}ث لكل سؤال",
    createAndOpen: "إنشاء وفتح الغرفة",
    selectClassTopic: "اختر فصلاً وموضوع اختبار.",
    yourSessions: "جلساتك",
    noSessions: "لا توجد اختبارات مباشرة بعد.",
    sessionJoined: "{count} منضم",
    sessionQuestions: "{count} أسئلة",
    offlineOk: "دون اتصال متاح",
    initializingRoom: "جاري تهيئة غرفة الاختبار…",
    backToHub: "العودة للمركز",
    copyCodeTitle: "انقر لنسخ رمز الانضمام",
    offlineEnabled: "التدريب دون اتصال مفعّل",
    participants: "المشاركون ({count})",
    noParticipants: "لم ينضم أي طالب بعد.",
    answeredOf: "{answered} من {total} أجابوا ({pct}%)",
    joinRoom: "انضم لغرفة الاختبار",
    waitingLobby: "غرفة الانتظار",
    waitingLobbyDesc:
      "يمكن للطلاب المسجلين في {className} الانضمام من لوحة التحكم أو برمز الدعوة. عند اكتمال الحضور، ابدأ الجلسة المباشرة.",
    startForEveryone: "بدء الاختبار للجميع",
    hostController: "وضع المضيف",
    questionOf: "السؤال {current} من {total}",
    secondsLeft: "متبقٍ {seconds}ث",
    nextQuestion: "السؤال التالي / إنهاء",
    endNow: "إنهاء الآن",
    inRoomTitle: "أنت في الغرفة!",
    inRoomDesc:
      "مرحباً {name}. انتظر براحة. ستبدأ الجلسة تلقائياً عندما يبدأ المعلم.",
    waitingTeacher: "في انتظار بدء المعلم…",
    offlinePracticeMode: "وضع التدريب دون اتصال",
    liveChallenge: "تحدي مباشر",
    correct: "صحيح!",
    incorrect: "خطأ.",
    submitAnswer: "إرسال الإجابة",
    sessionEnded: "انتهت الجلسة",
    sessionEndedOffline:
      "يمكنك متابعة تدريب الأسئلة المتبقية دون اتصال بوتيرتك الخاصة.",
    sessionEndedClosed: "أغلق المعلم الجلسة المباشرة.",
    myFinalResults: "نتائجي النهائية:",
    liveScore: "مباشر: {score} / {total}",
    offlineScore: "دون اتصال: {score} / {total}",
    defaultStudentName: "طالب",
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
  auth: {
    title: "تسجيل الدخول إلى LearnSphere",
    subtitle:
      "تُنشأ حسابات الطلاب من قبل مدرستك. استخدم البريد وكلمة المرور من المسؤول.",
    email: "البريد الإلكتروني",
    emailPlaceholder: "you@school.edu",
    password: "كلمة المرور",
    signIn: "تسجيل الدخول",
    signingIn: "جاري تسجيل الدخول…",
    needAccount: "تحتاج حساباً؟ اطلب من مدير المدرسة أو معلمك التسجيل.",
    sessionError: "نجح تسجيل الدخول لكن الجلسة لم تُنشأ. حاول مرة أخرى.",
    signInFailed: "فشل تسجيل الدخول.",
    loadingSignIn: "جاري تحميل تسجيل الدخول…",
  },
  quizBuilder: {
    title: "إنشاء اختبارك الخاص",
    desc: "أنشئ أسئلة اختيار من متعدد يدوياً — بدون ذكاء اصطناعي. تظهر الاختبارات المحفوظة أدناه وفي قائمة المواضيع.",
    createNew: "اختبار مخصص جديد",
    quizTitle: "عنوان الاختبار",
    quizTitlePlaceholder: "مثال: مراجعة الفصل 5",
    quizDescription: "الوصف (اختياري)",
    quizDescriptionPlaceholder: "ملخص قصير للطلاب",
    secondsPerQuestion: "ثوانٍ لكل سؤال",
    questions: "الأسئلة",
    addQuestion: "إضافة سؤال",
    questionLabel: "السؤال {n}",
    questionPrompt: "نص السؤال",
    optionLabel: "الخيار {n}",
    optionPlaceholder: "إجابة",
    correctAnswer: "الإجابة الصحيحة",
    explanationOptional: "شرح (اختياري)",
    explanationPlaceholder: "يُعرض بعد الإجابة",
    saveQuiz: "حفظ الاختبار",
    cancel: "إلغاء",
    savedSuccess: "تم حفظ الاختبار! اختره أدناه لبدء جلسة مباشرة.",
    myQuizzes: "اختباراتك المخصصة",
    questionsCount: "أسئلة",
    deleteConfirm: 'حذف «{title}»؟ لا يمكن التراجع.',
  },
  admin: {
    students: {
      title: "الطلاب",
      descSuper:
        "جميع الطلاب في المدارس الشريكة. أنشئ حسابات ثم ابحث للعرض أو التعديل.",
      descTenant:
        "طلاب مدرستك فقط. أنشئ حسابات ثم ابحث للعرض أو التعديل.",
      quickStats: "إحصائيات سريعة",
      quickStatsDesc:
        "{count} طالب في نطاقك. استخدم البحث للتصفح وفتح ملف.",
      noStudents: "لا يوجد طلاب بعد. أنشئ حساباً أعلاه.",
    },
    teachers: {
      title: "المعلمون",
      descSuper: "جميع المعلمين في المدارس الشريكة.",
      descTenant:
        "معلمو مدرستك فقط. عيّنهم للفصول بعد تسجيل الدخول.",
      addTitle: "إضافة معلم",
      addDesc:
        "أنشئ حساب معلم. يسجل الدخول بالبريد وكلمة المرور التي تحددها.",
      staffTitle: "هيئة التدريس",
      staffDesc: "{count} معلم",
      noTeachers: "لا يوجد معلمون بعد. أنشئ حساباً أعلاه.",
      manageStudents: "إدارة الطلاب",
    },
    classes: {
      titleAll: "جميع الفصول",
      titleMine: "الفصول",
      descSuper:
        "كل فصل في المدارس الشريكة. كل بطاقة تعرض آخر خمسة مسجلين.",
      descTenant: "فصول مدرستك مع آخر الطلاب المسجلين.",
      noClassesTeacher:
        "لا توجد فصول معيّنة. اطلب من مدير المدرسة التعيين.",
      noClassesStudent: "لست مسجلاً في أي فصل بعد.",
      manageDesc: "إدارة المعلم والقائمة",
      rosterDesc: "قائمة الفصل والتفاصيل",
      newClass: "فصل جديد",
      noClassesYet: "لا توجد فصول بعد. أنشئ أول فصل للبدء.",
      clickRoster: "انقر لعرض القائمة",
      assignedTeacher: "أنت المعلم المعيّن",
      viewRoster: "عرض القائمة",
      classCount: "{count} فصل",
    },
    classrooms: {
      titleTeacher: "فصولي",
      titleStudent: "فصولي",
      descTeacher: "الفصول المعيّنة من مدير المدرسة.",
      descStudent: "الفصول التي سجّلت فيها.",
    },
    editStudent: {
      title: "تعديل الطالب",
      subtitle: "تحديث الحساب أو إزالة هذا الطالب.",
      enrolledAt: "مسجّل في {school}",
      noSchool: "لا توجد مدرسة معيّنة",
      pendingAuthHint: "يُنشأ حساب الدخول عند أول تسجيل",
      joined: "انضم {date}",
      awaitingFirstLogin: "في انتظار أول دخول",
      signInPassword: "كلمة مرور الدخول",
      passwordFirstLogin: "كلمة المرور للدخول الأول",
      saved: "تم حفظ التغييرات.",
    },
    studentSearch: {
      title: "بحث الطلاب",
      desc: "ابحث بالاسم أو البريد، رتّب النتائج وافتح الملف.",
      trigger: "بحث الطلاب",
      findTitle: "البحث عن طالب",
      findDesc: "ابحث ورتّب الطلاب المسجلين. اختر واحداً لعرض أو تعديل ملفه.",
      placeholder: "بحث بالاسم أو البريد…",
      sort: "ترتيب",
      noMatch: "لا يوجد طلاب مطابقون.",
      countOf: "{filtered} من {total} طالب",
      noEmail: "لا يوجد بريد",
      sortNameAsc: "الاسم (أ → ي)",
      sortNameDesc: "الاسم (ي → أ)",
      sortEmailAsc: "البريد (أ → ي)",
      sortNewest: "الأحدث أولاً",
      sortOldest: "الأقدم أولاً",
    },
    schools: {
      partnerSchools: "المدارس الشريكة",
      students: "الطلاب",
      teachers: "المعلمون",
      classes: "الفصول",
      pendingLogins: "تسجيلات معلقة",
    },
    table: {
      name: "الاسم",
      email: "البريد",
      status: "الحالة",
      school: "المدرسة",
      region: "المنطقة",
      students: "الطلاب",
      classes: "الفصول",
    },
    status: {
      active: "نشط",
      awaitingLogin: "في انتظار الدخول",
    },
    forms: {
      createAccount: "إنشاء حساب",
      createAccountDesc:
        "إنشاء بيانات الدخول وتعيين مدرسة. لا يمكن للطلاب التسجيل ذاتياً.",
      fullName: "الاسم الكامل",
      email: "البريد",
      tempPassword: "كلمة مرور مؤقتة",
      role: "الدور",
      schoolTenant: "المدرسة",
      loadingSchools: "جاري تحميل المدارس…",
      createAccountBtn: "إنشاء الحساب",
      enrollmentSuccess:
        "تم حفظ تسجيل {name}. سيحصل على حساب عند أول تسجيل دخول.",
      save: "حفظ التغييرات",
      delete: "حذف الطالب",
      back: "العودة للطلاب",
      avatarUrl: "رابط الصورة (اختياري)",
      newPassword: "كلمة مرور جديدة (اختياري)",
      newPasswordHint: "اتركه فارغاً للإبقاء على كلمة المرور",
      deleteStudentConfirm:
        "حذف {name}؟ يزيل حساب الدخول والملف نهائياً.",
      searchStudents: "بحث الطلاب",
    },
    levelBuilder: {
      title: "منشئ المستويات بالذكاء",
      desc: "إنشاء مستويات ألعاب العقل بمساعدة الذكاء الاصطناعي.",
    },
    reports: {
      title: "التقارير",
      desc: "ملخصات نشاط المدرسة والمشاركة.",
    },
    school: {
      title: "إعدادات المدرسة",
      desc: "تحديث ملف مدرستك وهويتها.",
    },
    misc: {
      quickActions: "إجراءات سريعة",
      quickActionsDesc: "مهام شائعة لمدرستك",
      schoolDetails: "تفاصيل المدرسة",
      schoolDetailsDesc: "ملخص من سجل المستأجر",
      name: "الاسم",
      region: "المنطقة",
      slug: "المعرّف",
      manage: "إدارة",
      viewAll: "عرض الكل",
      createManageClasses: "إنشاء أو إدارة الفصول",
      enrollStudent: "تسجيل طالب",
      addTeacher: "إضافة معلم",
      updateSchool: "تحديث المدرسة",
      viewReports: "عرض التقارير",
      yourSchool: "مدرستك",
      accessDenied: "تم رفض الوصول.",
      studentSingular: "طالب",
      studentPlural: "طلاب",
      teacherSingular: "معلم",
      teacherPlural: "معلمون",
    },
  },
  superAdmin: {
    title: "نظرة عامة على المنصة",
    subtitle: "إدارة المدارس الشريكة ومراقبة النشاط على المنصة.",
    platformAnalytics: "تحليلات المنصة",
    partnerSchools: "المدارس الشريكة",
    partnerSchoolsCard: "المدارس الشريكة المسجلة",
    partnerSchoolsDesc: "مدارس منضمة إلى LearnSphere",
    viewAll: "عرض الكل",
    noSchools: "لا توجد مدارس شريكة بعد.",
    addFirstSchool: "إضافة أول مدرسة",
    statSchools: "المدارس الشريكة",
    statSchoolsChange: "على المنصة",
    statStudents: "إجمالي الطلاب",
    statStudentsChange: "حسابات نشطة",
    statTeachers: "المعلمون",
    statTeachersChange: "في جميع المدارس",
    statClasses: "الفصول",
    statClassesChange: "على مستوى المنصة",
  },
  tenantAdmin: {
    subtitle: "لوحة مدير المدرسة — إدارة المدرسة والمعلمين والطلاب.",
    editSchool: "تعديل المدرسة",
    teachers: "المعلمون",
    activeStudents: "الطلاب النشطون",
    awaitingLogin: "في انتظار أول دخول",
    quickActions: "إجراءات سريعة",
    quickActionsDesc: "مهام شائعة لمدرستك",
    schoolDetails: "تفاصيل المدرسة",
    schoolDetailsDesc: "ملخص من سجل المستأجر",
    name: "الاسم",
    region: "المنطقة",
    slug: "المعرّف",
    createManageClasses: "إنشاء أو إدارة الفصول",
    enrollStudent: "تسجيل طالب",
    addTeacher: "إضافة معلم",
    updateSchool: "تحديث المدرسة",
    viewReports: "عرض التقارير",
    yourSchool: "مدرستك",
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
