import { readFileSync, writeFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const dir = dirname(fileURLToPath(import.meta.url));
const src = readFileSync(join(dir, "../lib/quiz/seed-data.ts"), "utf8");
const match = src.match(/export const QUIZ_SEED_TOPICS[^=]*=\s*(\[[\s\S]*\]);/);
if (!match) throw new Error("Could not parse QUIZ_SEED_TOPICS");

const topics = eval(match[1]);
const lines = [
  "-- Auto-generated quiz topic seeds. Run after 015_live_quiz.sql",
  "create or replace function public.seed_quiz_topics_if_empty()",
  "returns integer",
  "language plpgsql",
  "security definer",
  "set search_path = public",
  "as $$",
  "declare",
  "  inserted integer := 0;",
  "begin",
  "  if exists (select 1 from public.quiz_topics limit 1) then",
  "    return 0;",
  "  end if;",
];

for (const [i, t] of topics.entries()) {
  const questions = JSON.stringify(t.payload.questions).replace(/'/g, "''");
  const title = t.title.replace(/'/g, "''");
  const desc = (t.description || "").replace(/'/g, "''");
  lines.push(`  insert into public.quiz_topics (slug, title, description, category, questions, question_count, question_duration_sec, sort_order)`);
  lines.push(`  values ('${t.slug}', '${title}', '${desc}', '${t.category}', '${questions}'::jsonb, ${t.payload.questions.length}, ${t.payload.questionDurationSec}, ${i});`);
  lines.push("  inserted := inserted + 1;");
}

lines.push("  return inserted;");
lines.push("end;");
lines.push("$$;");
lines.push("");
lines.push("grant execute on function public.seed_quiz_topics_if_empty() to authenticated;");

const out = join(dir, "../supabase/migrations/016_seed_quiz_topics.sql");
writeFileSync(out, lines.join("\n"));
console.log("Wrote", out);
