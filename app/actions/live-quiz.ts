"use server";

import { revalidatePath } from "next/cache";
import { getQuizTopicsCached } from "@/lib/cache/catalog-cache";
import {
  getLiveQuizRoomSnapshotCached,
  getLiveQuizSessionsCached,
  type LiveQuizRoomSnapshot,
} from "@/lib/cache/live-quiz-cache";
import {
  invalidateLiveQuizSession,
  invalidateLiveQuizSessionsForUser,
  invalidateQuizTopics,
} from "@/lib/cache/invalidate";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/get-profile";
import { QUIZ_SEED_TOPICS } from "@/lib/quiz/seed-data";
import type {
  LiveQuizSessionStatus,
  ParticipantAnswer,
  QuizQuestion,
  QuizTopicPayload,
} from "@/lib/quiz/types";
import type { Profile } from "@/lib/types";

export type LiveQuizActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string };

export type QuizTopicListItem = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  category: string;
  questionCount: number;
  questionDurationSec: number;
  createdBy: string | null;
  isMine: boolean;
};

export type LiveQuizSessionListItem = {
  id: string;
  classId: string;
  className: string;
  topicId: string;
  topicTitle: string;
  category: string;
  status: LiveQuizSessionStatus;
  allowOffline: boolean;
  joinCode: string;
  participantCount: number;
  questionCount: number;
  currentQuestionIndex: number;
  createdAt: string;
  hostTeacherId: string;
};

export type LiveQuizParticipantView = {
  id: string;
  studentId: string;
  fullName: string;
  score: number;
  joinedAt: string;
  finishedLiveAt: string | null;
  hasAnsweredCurrent: boolean;
};

export type LiveQuizRoomState = {
  session: {
    id: string;
    status: LiveQuizSessionStatus;
    allowOffline: boolean;
    joinCode: string;
    currentQuestionIndex: number;
    questionStartedAt: string | null;
    classId: string;
    className: string;
    hostTeacherId: string;
    isHost: boolean;
    isStudent: boolean;
  };
  topic: {
    id: string;
    title: string;
    category: string;
    questionDurationSec: number;
    questions: QuizQuestion[];
  };
  participants: LiveQuizParticipantView[];
  myParticipant: {
    id: string;
    score: number;
    offlineScore: number;
    answers: ParticipantAnswer[];
    offlineAnswers: ParticipantAnswer[];
    finishedLiveAt: string | null;
    finishedOfflineAt: string | null;
  } | null;
};

async function getActor(): Promise<
  { success: true; profile: Profile } | { success: false; error: string }
> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Not authenticated." };
  try {
    const profile = await getProfile(user);
    return { success: true, profile };
  } catch {
    return { success: false, error: "Profile not found." };
  }
}

function generateJoinCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export async function ensureQuizTopicsSeeded(): Promise<
  LiveQuizActionResult<number>
> {
  const supabase = await createClient();

  const { count } = await supabase
    .from("quiz_topics")
    .select("id", { count: "exact", head: true });

  if ((count ?? 0) > 0) {
    return { success: true, data: count ?? 0 };
  }

  const { data: seeded, error: rpcError } = await supabase.rpc(
    "seed_quiz_topics_if_empty"
  );

  if (!rpcError && (seeded ?? 0) > 0) {
    return { success: true, data: seeded as number };
  }

  if (!rpcError && (seeded === 0 || seeded === null)) {
    const { count: after } = await supabase
      .from("quiz_topics")
      .select("id", { count: "exact", head: true });
    if ((after ?? 0) > 0) {
      return { success: true, data: after ?? 0 };
    }
  }

  const rows = QUIZ_SEED_TOPICS.map((t, i) => ({
    slug: t.slug,
    title: t.title,
    description: t.description,
    category: t.category,
    questions: t.payload.questions,
    question_count: t.payload.questions.length,
    question_duration_sec: t.payload.questionDurationSec,
    sort_order: i,
  }));

  const { error: insertError } = await supabase.from("quiz_topics").insert(rows);

  if (insertError) {
    const hint = rpcError
      ? `Database seed failed (${rpcError.message}). Run migration 016_seed_quiz_topics.sql in Supabase.`
      : `Could not seed quiz topics (${insertError.message}). Run migration 016_seed_quiz_topics.sql in Supabase.`;
    return { success: false, error: hint };
  }

  return { success: true, data: rows.length };
}

export async function listQuizTopics(): Promise<
  LiveQuizActionResult<QuizTopicListItem[]>
> {
  const actorResult = await getActor();
  const userId = actorResult.success ? actorResult.profile.id : null;

  const seedResult = await ensureQuizTopicsSeeded();
  if (!seedResult.success) {
    return { success: false, error: seedResult.error };
  }

  const cached = await getQuizTopicsCached();
  if (cached !== null) {
    return {
      success: true,
      data: cached.map((row) => ({
        id: row.id,
        slug: row.slug,
        title: row.title,
        description: row.description,
        category: row.category,
        questionCount: row.question_count,
        questionDurationSec: row.question_duration_sec,
        createdBy: row.created_by ?? null,
        isMine: userId !== null && row.created_by === userId,
      })),
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("quiz_topics")
    .select(
      "id, slug, title, description, category, question_count, question_duration_sec, created_by"
    )
    .eq("is_active", true)
    .order("category")
    .order("sort_order");

  if (error) return { success: false, error: error.message };

  return {
    success: true,
    data: (data ?? []).map((row) => ({
      id: row.id,
      slug: row.slug,
      title: row.title,
      description: row.description,
      category: row.category,
      questionCount: row.question_count,
      questionDurationSec: row.question_duration_sec,
      createdBy: row.created_by ?? null,
      isMine: userId !== null && row.created_by === userId,
    })),
  };
}

type SessionRow = {
  id: string;
  class_id: string;
  topic_id: string;
  host_teacher_id: string;
  status: LiveQuizSessionStatus;
  allow_offline: boolean;
  current_question_index: number;
  join_code: string;
  created_at: string;
};

async function mapSessionList(
  supabase: Awaited<ReturnType<typeof createClient>>,
  rows: SessionRow[]
): Promise<LiveQuizSessionListItem[]> {
  if (rows.length === 0) return [];

  const sessionIds = rows.map((r) => r.id);
  const classIds = [...new Set(rows.map((r) => r.class_id))];
  const topicIds = [...new Set(rows.map((r) => r.topic_id))];

  const [{ data: counts }, { data: classes }, { data: topics }] = await Promise.all([
    supabase.from("live_quiz_participants").select("session_id").in("session_id", sessionIds),
    supabase.from("classes").select("id, name").in("id", classIds),
    supabase
      .from("quiz_topics")
      .select("id, title, category, question_count")
      .in("id", topicIds),
  ]);

  const countBySession = new Map<string, number>();
  for (const c of counts ?? []) {
    countBySession.set(c.session_id, (countBySession.get(c.session_id) ?? 0) + 1);
  }
  const classNameById = new Map((classes ?? []).map((c) => [c.id, c.name]));
  const topicById = new Map((topics ?? []).map((t) => [t.id, t]));

  return rows.map((row) => {
    const topic = topicById.get(row.topic_id);
    return {
      id: row.id,
      classId: row.class_id,
      className: classNameById.get(row.class_id) ?? "Class",
      topicId: row.topic_id,
      topicTitle: topic?.title ?? "Quiz",
      category: topic?.category ?? "",
      status: row.status,
      allowOffline: row.allow_offline,
      joinCode: row.join_code,
      participantCount: countBySession.get(row.id) ?? 0,
      questionCount: topic?.question_count ?? 0,
      currentQuestionIndex: row.current_question_index,
      createdAt: row.created_at,
      hostTeacherId: row.host_teacher_id,
    };
  });
}

export async function listLiveQuizSessions(): Promise<
  LiveQuizActionResult<LiveQuizSessionListItem[]>
> {
  const actorResult = await getActor();
  if (!actorResult.success) return { success: false, error: actorResult.error };
  const actor = actorResult.profile;
  const supabase = await createClient();

  const cachedRows = await getLiveQuizSessionsCached(actor.id, actor.role);
  if (cachedRows !== null) {
    return {
      success: true,
      data: await mapSessionList(supabase, cachedRows as SessionRow[]),
    };
  }

  let query = supabase
    .from("live_quiz_sessions")
    .select(
      "id, class_id, topic_id, host_teacher_id, status, allow_offline, current_question_index, join_code, created_at"
    )
    .order("created_at", { ascending: false })
    .limit(40);

  if (actor.role === "teacher") {
    query = query.eq("host_teacher_id", actor.id);
  } else if (actor.role === "student") {
    const { data: enrollments } = await supabase
      .from("class_enrollments")
      .select("class_id")
      .eq("student_id", actor.id);
    const classIds = (enrollments ?? []).map((e) => e.class_id);
    if (classIds.length === 0) return { success: true, data: [] };
    query = query.in("class_id", classIds);
  } else if (actor.role !== "super_admin" && actor.role !== "tenant_admin") {
    return { success: false, error: "Access denied." };
  }

  const { data, error } = await query;
  if (error) return { success: false, error: error.message };

  return {
    success: true,
    data: await mapSessionList(supabase, (data ?? []) as SessionRow[]),
  };
}

export async function createLiveQuizSession(input: {
  classId: string;
  topicId: string;
  allowOffline: boolean;
}): Promise<LiveQuizActionResult<{ sessionId: string; joinCode: string }>> {
  const actorResult = await getActor();
  if (!actorResult.success) return { success: false, error: actorResult.error };
  const actor = actorResult.profile;
  if (actor.role !== "teacher") {
    return { success: false, error: "Only teachers can host live quizzes." };
  }

  const seedResult = await ensureQuizTopicsSeeded();
  if (!seedResult.success) {
    return { success: false, error: seedResult.error };
  }

  const supabase = await createClient();

  const { data: topic } = await supabase
    .from("quiz_topics")
    .select("id, created_by")
    .eq("id", input.topicId)
    .eq("is_active", true)
    .maybeSingle();

  if (!topic) {
    return {
      success: false,
      error: "Quiz topic not found. Refresh the page to load topics.",
    };
  }

  if (topic.created_by && topic.created_by !== actor.id) {
    return { success: false, error: "You can only host quizzes you created." };
  }
  const { data: klass } = await supabase
    .from("classes")
    .select("id, teacher_id")
    .eq("id", input.classId)
    .maybeSingle();

  if (!klass || klass.teacher_id !== actor.id) {
    return { success: false, error: "You are not assigned to this class." };
  }

  let joinCode = generateJoinCode();
  for (let attempt = 0; attempt < 5; attempt++) {
    const { data, error } = await supabase
      .from("live_quiz_sessions")
      .insert({
        class_id: input.classId,
        topic_id: input.topicId,
        host_teacher_id: actor.id,
        allow_offline: input.allowOffline,
        join_code: joinCode,
        status: "lobby",
      })
      .select("id, join_code")
      .single();

    if (!error && data) {
      revalidatePath("/dashboard/live-quiz");
      invalidateLiveQuizSessionsForUser(actor.id);
      return {
        success: true,
        data: { sessionId: data.id, joinCode: data.join_code },
      };
    }
    if (error?.code !== "23505") {
      return { success: false, error: error?.message ?? "Could not create quiz." };
    }
    joinCode = generateJoinCode();
  }

  return { success: false, error: "Could not generate a unique room code." };
}

export async function joinLiveQuizSession(
  sessionId: string
): Promise<LiveQuizActionResult<{ participantId: string }>> {
  const actorResult = await getActor();
  if (!actorResult.success) return { success: false, error: actorResult.error };
  const actor = actorResult.profile;
  if (actor.role !== "student") {
    return { success: false, error: "Only students can join as participants." };
  }

  const supabase = await createClient();
  const { data: session } = await supabase
    .from("live_quiz_sessions")
    .select("id, class_id, status, allow_offline")
    .eq("id", sessionId)
    .maybeSingle();

  if (!session) return { success: false, error: "Quiz session not found." };

  if (session.status === "ended" && !session.allow_offline) {
    return { success: false, error: "This live quiz has already ended." };
  }

  const { data: enrollment } = await supabase
    .from("class_enrollments")
    .select("id")
    .eq("class_id", session.class_id)
    .eq("student_id", actor.id)
    .maybeSingle();

  if (!enrollment) {
    return { success: false, error: "You are not enrolled in this class." };
  }

  const { data: existing } = await supabase
    .from("live_quiz_participants")
    .select("id")
    .eq("session_id", sessionId)
    .eq("student_id", actor.id)
    .maybeSingle();

  if (existing) {
    return { success: true, data: { participantId: existing.id } };
  }

  const { data: created, error } = await supabase
    .from("live_quiz_participants")
    .insert({ session_id: sessionId, student_id: actor.id })
    .select("id")
    .single();

  if (error || !created) {
    return { success: false, error: error?.message ?? "Could not join." };
  }

  revalidatePath(`/dashboard/live-quiz/${sessionId}`);
  invalidateLiveQuizSession(sessionId, [actor.id]);
  return { success: true, data: { participantId: created.id } };
}

export async function joinLiveQuizByCode(
  joinCode: string
): Promise<LiveQuizActionResult<{ sessionId: string; participantId: string }>> {
  const normalized = joinCode.trim().toUpperCase().replace(/\s/g, "");
  if (!normalized || normalized.length !== 6) {
    return { success: false, error: "Enter a valid 6-character room code." };
  }

  const actorResult = await getActor();
  if (!actorResult.success) return { success: false, error: actorResult.error };
  if (actorResult.profile.role !== "student") {
    return { success: false, error: "Only students can join with an invitation code." };
  }

  const supabase = await createClient();
  const { data: session } = await supabase
    .from("live_quiz_sessions")
    .select("id")
    .eq("join_code", normalized)
    .maybeSingle();

  if (!session) {
    return { success: false, error: "No quiz found with that code. Check the code and try again." };
  }

  const join = await joinLiveQuizSession(session.id);
  if (!join.success) return join;

  revalidatePath("/dashboard/live-quiz");
  return {
    success: true,
    data: { sessionId: session.id, participantId: join.data.participantId },
  };
}

function parseQuestions(raw: unknown): QuizQuestion[] {
  if (!Array.isArray(raw)) return [];
  return raw as QuizQuestion[];
}

function parseAnswers(raw: unknown): ParticipantAnswer[] {
  if (!Array.isArray(raw)) return [];
  return raw as ParticipantAnswer[];
}

function buildLiveQuizRoomState(
  snapshot: LiveQuizRoomSnapshot,
  actor: Profile
): LiveQuizRoomState {
  const session = snapshot.session;
  const currentIdx = session.current_question_index;
  const participants: LiveQuizParticipantView[] = snapshot.participantRows.map((p) => {
    const answers = parseAnswers(p.answers);
    return {
      id: p.id,
      studentId: p.student_id,
      fullName: snapshot.profileNames[p.student_id] ?? "Student",
      score: p.score,
      joinedAt: p.joined_at,
      finishedLiveAt: p.finished_live_at,
      hasAnsweredCurrent: answers.some((a) => a.questionIndex === currentIdx),
    };
  });

  const mine = snapshot.participantRows.find((p) => p.student_id === actor.id);
  const myAnswers = parseAnswers(mine?.answers);
  const myOffline = parseAnswers(mine?.offline_answers);

  return {
    session: {
      id: session.id,
      status: session.status as LiveQuizSessionStatus,
      allowOffline: session.allow_offline,
      joinCode: session.join_code,
      currentQuestionIndex: session.current_question_index,
      questionStartedAt: session.question_started_at,
      classId: session.class_id,
      className: snapshot.className,
      hostTeacherId: session.host_teacher_id,
      isHost: actor.id === session.host_teacher_id,
      isStudent: actor.role === "student",
    },
    topic: {
      id: snapshot.topic?.id ?? session.topic_id,
      title: snapshot.topic?.title ?? "Quiz",
      category: snapshot.topic?.category ?? "",
      questionDurationSec: snapshot.topic?.question_duration_sec ?? 30,
      questions: parseQuestions(snapshot.topic?.questions),
    },
    participants,
    myParticipant: mine
      ? {
          id: mine.id,
          score: mine.score,
          offlineScore: mine.offline_score,
          answers: myAnswers,
          offlineAnswers: myOffline,
          finishedLiveAt: mine.finished_live_at,
          finishedOfflineAt: mine.finished_offline_at,
        }
      : null,
  };
}

export async function getLiveQuizRoomState(
  sessionId: string
): Promise<LiveQuizActionResult<LiveQuizRoomState>> {
  const actorResult = await getActor();
  if (!actorResult.success) return { success: false, error: actorResult.error };
  const actor = actorResult.profile;

  const cachedSnapshot = await getLiveQuizRoomSnapshotCached(sessionId);
  if (cachedSnapshot !== undefined) {
    if (!cachedSnapshot) {
      return { success: false, error: "Session not found." };
    }
    return {
      success: true,
      data: buildLiveQuizRoomState(cachedSnapshot, actor),
    };
  }

  const supabase = await createClient();
  const { data: session, error } = await supabase
    .from("live_quiz_sessions")
    .select(
      "id, class_id, topic_id, host_teacher_id, status, allow_offline, current_question_index, question_started_at, join_code"
    )
    .eq("id", sessionId)
    .maybeSingle();

  if (error || !session) {
    return { success: false, error: error?.message ?? "Session not found." };
  }

  const [{ data: klass }, { data: topicRow }, { data: participantRows }] =
    await Promise.all([
      supabase.from("classes").select("name").eq("id", session.class_id).maybeSingle(),
      supabase
        .from("quiz_topics")
        .select("id, title, category, question_duration_sec, questions")
        .eq("id", session.topic_id)
        .maybeSingle(),
      supabase
        .from("live_quiz_participants")
        .select(
          "id, student_id, score, offline_score, answers, offline_answers, joined_at, finished_live_at, finished_offline_at"
        )
        .eq("session_id", sessionId)
        .order("joined_at", { ascending: true }),
    ]);

  const studentIds = (participantRows ?? []).map((p) => p.student_id);
  const { data: profiles } =
    studentIds.length > 0
      ? await supabase.from("profiles").select("id, full_name").in("id", studentIds)
      : { data: [] as { id: string; full_name: string }[] };

  const profileNames: Record<string, string> = {};
  for (const p of profiles ?? []) {
    profileNames[p.id] = p.full_name;
  }

  return {
    success: true,
    data: buildLiveQuizRoomState(
      {
        session: session as LiveQuizRoomSnapshot["session"],
        className: klass?.name ?? "Class",
        topic: topicRow
          ? {
              id: topicRow.id,
              title: topicRow.title,
              category: topicRow.category,
              question_duration_sec: topicRow.question_duration_sec,
              questions: topicRow.questions,
            }
          : null,
        participantRows: (participantRows ?? []) as LiveQuizRoomSnapshot["participantRows"],
        profileNames,
      },
      actor
    ),
  };
}

export async function startLiveQuiz(
  sessionId: string
): Promise<LiveQuizActionResult> {
  const actorResult = await getActor();
  if (!actorResult.success) return { success: false, error: actorResult.error };

  const supabase = await createClient();
  const { data: session } = await supabase
    .from("live_quiz_sessions")
    .select("host_teacher_id, status, topic_id")
    .eq("id", sessionId)
    .maybeSingle();

  if (!session || session.host_teacher_id !== actorResult.profile.id) {
    return { success: false, error: "Only the host can start this quiz." };
  }
  if (session.status !== "lobby") {
    return { success: false, error: "Quiz already started or ended." };
  }

  const { data: topicMeta } = await supabase
    .from("quiz_topics")
    .select("question_count")
    .eq("id", session.topic_id)
    .maybeSingle();
  const qCount = topicMeta?.question_count ?? 0;
  if (qCount === 0) {
    return { success: false, error: "This topic has no questions." };
  }

  const now = new Date().toISOString();
  const { error } = await supabase
    .from("live_quiz_sessions")
    .update({
      status: "live",
      current_question_index: 0,
      question_started_at: now,
      started_at: now,
    })
    .eq("id", sessionId);

  if (error) return { success: false, error: error.message };
  revalidatePath(`/dashboard/live-quiz/${sessionId}`);
  invalidateLiveQuizSession(sessionId);
  return { success: true, data: undefined };
}

export async function advanceLiveQuizQuestion(
  sessionId: string
): Promise<LiveQuizActionResult> {
  const actorResult = await getActor();
  if (!actorResult.success) return { success: false, error: actorResult.error };

  const supabase = await createClient();
  const { data: session } = await supabase
    .from("live_quiz_sessions")
    .select("host_teacher_id, status, current_question_index, topic_id")
    .eq("id", sessionId)
    .maybeSingle();

  if (!session || session.host_teacher_id !== actorResult.profile.id) {
    return { success: false, error: "Only the host can advance questions." };
  }
  if (session.status !== "live") {
    return { success: false, error: "Quiz is not live." };
  }

  const { data: topicMeta } = await supabase
    .from("quiz_topics")
    .select("question_count")
    .eq("id", session.topic_id)
    .maybeSingle();
  const total = topicMeta?.question_count ?? 0;
  const next = session.current_question_index + 1;
  const now = new Date().toISOString();

  if (next >= total) {
    const { error } = await supabase
      .from("live_quiz_sessions")
      .update({
        status: "ended",
        current_question_index: total - 1,
        ended_at: now,
      })
      .eq("id", sessionId);
    if (error) return { success: false, error: error.message };
  } else {
    const { error } = await supabase
      .from("live_quiz_sessions")
      .update({
        current_question_index: next,
        question_started_at: now,
      })
      .eq("id", sessionId);
    if (error) return { success: false, error: error.message };
  }

  revalidatePath(`/dashboard/live-quiz/${sessionId}`);
  invalidateLiveQuizSession(sessionId);
  return { success: true, data: undefined };
}

export async function endLiveQuiz(sessionId: string): Promise<LiveQuizActionResult> {
  const actorResult = await getActor();
  if (!actorResult.success) return { success: false, error: actorResult.error };

  const supabase = await createClient();
  const { data: session } = await supabase
    .from("live_quiz_sessions")
    .select("host_teacher_id, status")
    .eq("id", sessionId)
    .maybeSingle();

  if (!session || session.host_teacher_id !== actorResult.profile.id) {
    return { success: false, error: "Only the host can end this quiz." };
  }

  const { error } = await supabase
    .from("live_quiz_sessions")
    .update({
      status: "ended",
      ended_at: new Date().toISOString(),
    })
    .eq("id", sessionId);

  if (error) return { success: false, error: error.message };
  revalidatePath(`/dashboard/live-quiz/${sessionId}`);
  invalidateLiveQuizSession(sessionId);
  return { success: true, data: undefined };
}

export async function submitLiveQuizAnswer(input: {
  sessionId: string;
  questionIndex: number;
  selectedIndex: number;
  responseMs: number;
}): Promise<LiveQuizActionResult<{ correct: boolean; score: number }>> {
  const actorResult = await getActor();
  if (!actorResult.success) return { success: false, error: actorResult.error };
  if (actorResult.profile.role !== "student") {
    return { success: false, error: "Only students submit answers." };
  }

  const supabase = await createClient();
  const room = await getLiveQuizRoomState(input.sessionId);
  if (!room.success) return { success: false, error: room.error };

  const { session, topic, myParticipant } = room.data;
  if (session.status !== "live") {
    return { success: false, error: "Quiz is not live right now." };
  }
  if (input.questionIndex !== session.currentQuestionIndex) {
    return { success: false, error: "This question is no longer active." };
  }
  if (!myParticipant) {
    return { success: false, error: "Join the quiz before answering." };
  }

  const question = topic.questions[input.questionIndex];
  if (!question) return { success: false, error: "Invalid question." };

  if (myParticipant.answers.some((a) => a.questionIndex === input.questionIndex)) {
    return { success: false, error: "You already answered this question." };
  }

  const correct = question.correctIndex === input.selectedIndex;
  const entry: ParticipantAnswer = {
    questionIndex: input.questionIndex,
    selectedIndex: input.selectedIndex,
    correct,
    answeredAt: new Date().toISOString(),
    responseMs: input.responseMs,
  };

  const newAnswers = [...myParticipant.answers, entry];
  const newScore = newAnswers.filter((a) => a.correct).length;
  const isLast = input.questionIndex >= topic.questions.length - 1;

  const { error } = await supabase
    .from("live_quiz_participants")
    .update({
      answers: newAnswers,
      score: newScore,
      finished_live_at: isLast ? new Date().toISOString() : myParticipant.finishedLiveAt,
    })
    .eq("id", myParticipant.id);

  if (error) return { success: false, error: error.message };
  invalidateLiveQuizSession(input.sessionId);
  return { success: true, data: { correct, score: newScore } };
}

export async function submitOfflineQuizAnswer(input: {
  sessionId: string;
  questionIndex: number;
  selectedIndex: number;
}): Promise<LiveQuizActionResult<{ correct: boolean; score: number }>> {
  const actorResult = await getActor();
  if (!actorResult.success) return { success: false, error: actorResult.error };
  if (actorResult.profile.role !== "student") {
    return { success: false, error: "Only students can practice offline." };
  }

  const supabase = await createClient();
  const room = await getLiveQuizRoomState(input.sessionId);
  if (!room.success) return { success: false, error: room.error };

  const { session, topic, myParticipant } = room.data;
  if (session.status !== "ended" || !session.allowOffline) {
    return { success: false, error: "Offline practice is not available." };
  }
  if (!myParticipant) {
    const join = await joinLiveQuizSession(input.sessionId);
    if (!join.success) return join;
    const refreshed = await getLiveQuizRoomState(input.sessionId);
    if (!refreshed.success || !refreshed.data.myParticipant) {
      return { success: false, error: "Could not start offline attempt." };
    }
    return submitOfflineQuizAnswer(input);
  }

  const question = topic.questions[input.questionIndex];
  if (!question) return { success: false, error: "Invalid question." };

  if (
    myParticipant.offlineAnswers.some((a) => a.questionIndex === input.questionIndex)
  ) {
    return { success: false, error: "Already answered in offline mode." };
  }

  const correct = question.correctIndex === input.selectedIndex;
  const entry: ParticipantAnswer = {
    questionIndex: input.questionIndex,
    selectedIndex: input.selectedIndex,
    correct,
    answeredAt: new Date().toISOString(),
    responseMs: 0,
  };

  const newOffline = [...myParticipant.offlineAnswers, entry];
  const newScore = newOffline.filter((a) => a.correct).length;
  const done = newOffline.length >= topic.questions.length;

  const { error } = await supabase
    .from("live_quiz_participants")
    .update({
      offline_answers: newOffline,
      offline_score: newScore,
      finished_offline_at: done ? new Date().toISOString() : null,
    })
    .eq("id", myParticipant.id);

  if (error) return { success: false, error: error.message };
  invalidateLiveQuizSession(input.sessionId);
  return { success: true, data: { correct, score: newScore } };
}

function slugifyTitle(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
  return base || "quiz";
}

function validateQuizQuestions(questions: QuizQuestion[]): string | null {
  if (questions.length < 1) return "Add at least one question.";
  if (questions.length > 50) return "Maximum 50 questions per quiz.";

  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    if (!q.text?.trim()) return `Question ${i + 1} needs prompt text.`;
    if (!q.options || q.options.length !== 4) {
      return `Question ${i + 1} must have exactly 4 options.`;
    }
    for (let j = 0; j < 4; j++) {
      if (!q.options[j]?.trim()) {
        return `Question ${i + 1}, option ${j + 1} cannot be empty.`;
      }
    }
    if (q.correctIndex < 0 || q.correctIndex > 3) {
      return `Question ${i + 1} needs a valid correct answer.`;
    }
  }
  return null;
}

export type CreateTeacherQuizInput = {
  title: string;
  description?: string;
  questionDurationSec: number;
  questions: QuizQuestion[];
};

export async function createTeacherQuizTopic(
  input: CreateTeacherQuizInput
): Promise<LiveQuizActionResult<{ topicId: string }>> {
  const actorResult = await getActor();
  if (!actorResult.success) return { success: false, error: actorResult.error };
  const actor = actorResult.profile;
  if (actor.role !== "teacher") {
    return { success: false, error: "Only teachers can create custom quizzes." };
  }

  const title = input.title?.trim();
  if (!title) return { success: false, error: "Quiz title is required." };

  const duration = input.questionDurationSec;
  if (!Number.isFinite(duration) || duration < 5 || duration > 300) {
    return { success: false, error: "Question timer must be between 5 and 300 seconds." };
  }

  const validationError = validateQuizQuestions(input.questions);
  if (validationError) return { success: false, error: validationError };

  const questions = input.questions.map((q, i) => ({
    id: q.id?.trim() || `q-${i + 1}`,
    text: q.text.trim(),
    options: q.options.map((o) => o.trim()) as QuizQuestion["options"],
    correctIndex: q.correctIndex,
    ...(q.explanation?.trim() ? { explanation: q.explanation.trim() } : {}),
  }));

  const slug = `custom-${actor.id.slice(0, 8)}-${slugifyTitle(title)}-${Date.now()}`;
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("quiz_topics")
    .insert({
      slug,
      title,
      description: input.description?.trim() || null,
      category: "custom",
      questions,
      question_count: questions.length,
      question_duration_sec: Math.round(duration),
      created_by: actor.id,
      sort_order: 999,
    })
    .select("id")
    .single();

  if (error || !data) {
    return { success: false, error: error?.message ?? "Could not save quiz." };
  }

  invalidateQuizTopics();
  revalidatePath("/dashboard/live-quiz");
  return { success: true, data: { topicId: data.id } };
}

export async function deleteTeacherQuizTopic(
  topicId: string
): Promise<LiveQuizActionResult> {
  const actorResult = await getActor();
  if (!actorResult.success) return { success: false, error: actorResult.error };
  if (actorResult.profile.role !== "teacher") {
    return { success: false, error: "Only teachers can delete their quizzes." };
  }

  const supabase = await createClient();
  const { data: topic } = await supabase
    .from("quiz_topics")
    .select("id, created_by")
    .eq("id", topicId)
    .maybeSingle();

  if (!topic || topic.created_by !== actorResult.profile.id) {
    return { success: false, error: "Quiz not found or not yours." };
  }

  const { error } = await supabase.from("quiz_topics").delete().eq("id", topicId);
  if (error) return { success: false, error: error.message };

  invalidateQuizTopics();
  revalidatePath("/dashboard/live-quiz");
  return { success: true, data: undefined };
}
