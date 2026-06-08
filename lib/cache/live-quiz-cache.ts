import { unstable_cache } from "next/cache";
import {
  cacheReadsEnabled,
  getAdminReadClient,
  readLiveQuizSessionsForActor,
  type LiveQuizSessionRow,
} from "@/lib/cache/admin-read";
import { CacheTags } from "@/lib/cache/tags";
import type { UserRole } from "@/lib/types";

const SESSION_LIST_REVALIDATE_SEC = 10;
const ROOM_STATE_REVALIDATE_SEC = 2;

export type LiveQuizRoomSnapshot = {
  session: {
    id: string;
    class_id: string;
    topic_id: string;
    host_teacher_id: string;
    status: string;
    allow_offline: boolean;
    current_question_index: number;
    question_started_at: string | null;
    join_code: string;
  };
  className: string;
  topic: {
    id: string;
    title: string;
    category: string;
    question_duration_sec: number;
    questions: unknown;
  } | null;
  participantRows: Array<{
    id: string;
    student_id: string;
    score: number;
    offline_score: number;
    answers: unknown;
    offline_answers: unknown;
    joined_at: string;
    finished_live_at: string | null;
    finished_offline_at: string | null;
  }>;
  profileNames: Record<string, string>;
};

async function readLiveQuizRoomSnapshot(sessionId: string): Promise<LiveQuizRoomSnapshot | null> {
  const supabase = getAdminReadClient();
  const { data: session, error } = await supabase
    .from("live_quiz_sessions")
    .select(
      "id, class_id, topic_id, host_teacher_id, status, allow_offline, current_question_index, question_started_at, join_code"
    )
    .eq("id", sessionId)
    .maybeSingle();

  if (error || !session) return null;

  const [{ data: klass }, { data: topicRow }, { data: participantRows }] = await Promise.all([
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
  };
}

function cachedLiveQuizSessions(userId: string, role: UserRole) {
  return unstable_cache(
    async (): Promise<LiveQuizSessionRow[]> => readLiveQuizSessionsForActor(userId, role),
    ["live-quiz-sessions-v1", userId, role],
    {
      revalidate: SESSION_LIST_REVALIDATE_SEC,
      tags: [CacheTags.liveQuizSessions(userId)],
    }
  );
}

function cachedLiveQuizRoomSnapshot(sessionId: string) {
  return unstable_cache(
    async (): Promise<LiveQuizRoomSnapshot | null> => readLiveQuizRoomSnapshot(sessionId),
    ["live-quiz-room-v1", sessionId],
    {
      revalidate: ROOM_STATE_REVALIDATE_SEC,
      tags: [CacheTags.liveQuizRoom(sessionId)],
    }
  );
}

export async function getLiveQuizSessionsCached(
  userId: string,
  role: UserRole
): Promise<LiveQuizSessionRow[] | null> {
  if (!cacheReadsEnabled()) return null;
  try {
    return await cachedLiveQuizSessions(userId, role)();
  } catch {
    return null;
  }
}

export async function getLiveQuizRoomSnapshotCached(
  sessionId: string
): Promise<LiveQuizRoomSnapshot | null | undefined> {
  if (!cacheReadsEnabled()) return undefined;
  try {
    return await cachedLiveQuizRoomSnapshot(sessionId)();
  } catch {
    return undefined;
  }
}
