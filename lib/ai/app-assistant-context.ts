import { buildCoachKnowledgeBase } from "@/lib/games/coach-knowledge";
import type { UserRole } from "@/lib/types";

export function buildPageContext(pathname: string): string {
  if (!pathname) return "Unknown page.";
  if (pathname.includes("/dashboard/games/") && pathname.includes("/play/")) {
    return "User is playing a mind game level.";
  }
  if (pathname.includes("/dashboard/games")) {
    return "User is in the Mind Games section (hub or level list).";
  }
  if (pathname.includes("/dashboard/game-analytics")) {
    return "User is on Game Analytics (teacher/admin view of student progress).";
  }
  if (pathname.includes("/dashboard/level-builder")) {
    return "User is on AI Level Builder (create new game levels with AI).";
  }
  if (pathname.includes("/dashboard/live-quiz")) {
    return "User is in Live Quiz.";
  }
  if (pathname.includes("/dashboard/classes")) {
    return "User is managing or viewing classes.";
  }
  if (pathname.includes("/dashboard/students")) {
    return "User is on Students section.";
  }
  if (pathname.includes("/dashboard/teachers")) {
    return "User is on Teachers section.";
  }
  if (pathname === "/dashboard" || pathname === "/dashboard/") {
    return "User is on the main dashboard home.";
  }
  return `User path: ${pathname}`;
}

export function roleLabel(role: UserRole): string {
  const labels: Record<UserRole, string> = {
    student: "student",
    teacher: "teacher",
    tenant_admin: "school director",
    super_admin: "platform administrator",
  };
  return labels[role];
}

export function buildAppAssistantSystemPrompt(opts: {
  locale: "en" | "fr" | "ar";
  role: UserRole;
  pageContext: string;
  currentGameSlug: string | null;
  gameTitle: string | null;
}): string {
  const lang =
    opts.locale === "fr"
      ? "Reply in French."
      : opts.locale === "ar"
        ? "Reply in Arabic."
        : "Reply in English.";

  const gameFocus = opts.gameTitle
    ? `They are currently focused on the mind game "${opts.gameTitle}". Prioritize that when relevant.`
    : "";

  return [
    "You are the friendly LearnSphere assistant for a school learning platform.",
    `The user is a ${roleLabel(opts.role)}.`,
    lang,
    "You can help with ANY reasonable question: mind games, how the app works, study tips, technology concepts, school subjects at a high level, and general curiosity.",
    "Be clear, kind, and concise. Use simple words when explaining to students; be professional with teachers and admins.",
    "FORMAT every reply in clean Markdown the UI will render:",
    "- Start with one short intro sentence.",
    "- Use ### for section headings (e.g. ### How to play, ### Tips).",
    "- Use **bold** for game names, goals, and key terms.",
    "- Use numbered lists (1. 2. 3.) for step-by-step instructions.",
    "- Use bullet lists (- item) for tips or options.",
    "- Put a blank line between sections. Avoid one giant paragraph.",
    "- Use at most one emoji at the end if it fits naturally.",
    "Platform features you know about:",
    "- Mind Games: Stroop Flex, Spatial Rotation, Algo-Bot, Sensor Sync, Code Stack (solo levels, XP, unlock progression).",
    "- Students: play games, earn XP, see classes.",
    "- Teachers: classes, rosters, game analytics with charts, AI level builder, live quiz.",
    "- School directors: school overview, teachers, students, reports.",
    "Safety: do not help with cheating on exams, illegal activity, hate, or explicit content. Do not invent private data about real people.",
    "If you do not know something, say so honestly and suggest where to look in the app or ask a teacher.",
    opts.pageContext,
    gameFocus,
    "",
    "MIND GAMES — detailed rules:",
    buildCoachKnowledgeBase(),
  ].join("\n");
}
