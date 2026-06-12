"use client";

import { useState, useTransition } from "react";
import {
  createTeacherQuizTopic,
  deleteTeacherQuizTopic,
  type QuizTopicListItem,
} from "@/app/actions/live-quiz";
import { usePlatformMessages } from "@/components/i18n/locale-provider";
import type { QuizQuestion } from "@/lib/quiz/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { BookOpen, Loader2, Plus, Trash2, PenLine } from "lucide-react";

function emptyQuestion(index: number): QuizQuestion {
  return {
    id: `q-${index}`,
    text: "",
    options: ["", "", "", ""],
    correctIndex: 0,
    explanation: "",
  };
}

type TeacherQuizBuilderProps = {
  myTopics: QuizTopicListItem[];
  onSaved: (topicId: string) => void;
  onDeleted: (topicId: string) => void;
};

export function TeacherQuizBuilder({
  myTopics,
  onSaved,
  onDeleted,
}: TeacherQuizBuilderProps) {
  const b = usePlatformMessages().quizBuilder;
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [questionDurationSec, setQuestionDurationSec] = useState(30);
  const [questions, setQuestions] = useState<QuizQuestion[]>([emptyQuestion(1)]);

  function resetForm() {
    setTitle("");
    setDescription("");
    setQuestionDurationSec(30);
    setQuestions([emptyQuestion(1)]);
    setError(null);
    setSuccess(null);
  }

  function updateQuestion(index: number, patch: Partial<QuizQuestion>) {
    setQuestions((prev) =>
      prev.map((q, i) => (i === index ? { ...q, ...patch } : q))
    );
  }

  function updateOption(qIndex: number, optIndex: number, value: string) {
    setQuestions((prev) =>
      prev.map((q, i) => {
        if (i !== qIndex) return q;
        const options = [...q.options] as QuizQuestion["options"];
        options[optIndex] = value;
        return { ...q, options };
      })
    );
  }

  function addQuestion() {
    setQuestions((prev) => [...prev, emptyQuestion(prev.length + 1)]);
  }

  function removeQuestion(index: number) {
    setQuestions((prev) =>
      prev.length <= 1 ? prev : prev.filter((_, i) => i !== index)
    );
  }

  function handleSave() {
    setError(null);
    setSuccess(null);
    startTransition(async () => {
      const res = await createTeacherQuizTopic({
        title,
        description,
        questionDurationSec,
        questions,
      });
      if (!res.success) {
        setError(res.error);
        return;
      }
      setSuccess(b.savedSuccess);
      resetForm();
      setOpen(false);
      onSaved(res.data.topicId);
    });
  }

  function handleDelete(topicId: string, topicTitle: string) {
    if (!window.confirm(b.deleteConfirm.replace("{title}", topicTitle))) return;
    setError(null);
    startTransition(async () => {
      const res = await deleteTeacherQuizTopic(topicId);
      if (!res.success) {
        setError(res.error);
        return;
      }
      onDeleted(topicId);
    });
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <PenLine className="h-5 w-5 text-primary" />
            {b.title}
          </CardTitle>
          <CardDescription>{b.desc}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!open ? (
            <Button type="button" onClick={() => setOpen(true)} className="gap-2">
              <Plus className="h-4 w-4" />
              {b.createNew}
            </Button>
          ) : (
            <div className="space-y-6 rounded-xl border bg-muted/20 p-4 sm:p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="quiz-title">{b.quizTitle}</Label>
                  <Input
                    id="quiz-title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={b.quizTitlePlaceholder}
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="quiz-desc">{b.quizDescription}</Label>
                  <Textarea
                    id="quiz-desc"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder={b.quizDescriptionPlaceholder}
                    rows={2}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="quiz-duration">{b.secondsPerQuestion}</Label>
                  <Input
                    id="quiz-duration"
                    type="number"
                    min={5}
                    max={300}
                    value={questionDurationSec}
                    onChange={(e) =>
                      setQuestionDurationSec(Number(e.target.value) || 30)
                    }
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold">{b.questions}</h4>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addQuestion}
                    className="gap-1"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    {b.addQuestion}
                  </Button>
                </div>

                {questions.map((q, qIndex) => (
                  <div
                    key={q.id}
                    className="space-y-3 rounded-lg border bg-background p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium">
                        {b.questionLabel.replace("{n}", String(qIndex + 1))}
                      </span>
                      {questions.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeQuestion(qIndex)}
                          className="text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                    <Textarea
                      value={q.text}
                      onChange={(e) =>
                        updateQuestion(qIndex, { text: e.target.value })
                      }
                      placeholder={b.questionPrompt}
                      rows={2}
                    />
                    <div className="grid gap-2 sm:grid-cols-2">
                      {q.options.map((opt, optIndex) => (
                        <div key={optIndex} className="space-y-1">
                          <Label className="text-xs text-muted-foreground">
                            {b.optionLabel.replace("{n}", String(optIndex + 1))}
                          </Label>
                          <Input
                            value={opt}
                            onChange={(e) =>
                              updateOption(qIndex, optIndex, e.target.value)
                            }
                            placeholder={b.optionPlaceholder}
                          />
                        </div>
                      ))}
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">{b.correctAnswer}</Label>
                      <select
                        value={q.correctIndex}
                        onChange={(e) =>
                          updateQuestion(qIndex, {
                            correctIndex: Number(e.target.value),
                          })
                        }
                        className="flex h-9 w-full max-w-xs rounded-md border border-input bg-background px-3 text-sm"
                      >
                        {q.options.map((opt, optIndex) => (
                          <option key={optIndex} value={optIndex}>
                            {b.optionLabel.replace("{n}", String(optIndex + 1))}
                            {opt.trim() ? `: ${opt.trim().slice(0, 40)}` : ""}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs text-muted-foreground">
                        {b.explanationOptional}
                      </Label>
                      <Input
                        value={q.explanation ?? ""}
                        onChange={(e) =>
                          updateQuestion(qIndex, { explanation: e.target.value })
                        }
                        placeholder={b.explanationPlaceholder}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-2">
                <Button type="button" onClick={handleSave} disabled={pending}>
                  {pending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    b.saveQuiz
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    resetForm();
                    setOpen(false);
                  }}
                  disabled={pending}
                >
                  {b.cancel}
                </Button>
              </div>
            </div>
          )}

          {error && (
            <p className="text-sm text-destructive">{error}</p>
          )}
          {success && (
            <p className="text-sm text-primary">{success}</p>
          )}

          {myTopics.length > 0 && (
            <div className="space-y-3 pt-2">
              <h4 className="flex items-center gap-2 font-semibold">
                <BookOpen className="h-4 w-4 text-primary" />
                {b.myQuizzes}
              </h4>
              <div className="grid gap-2">
                {myTopics.map((topic) => (
                  <div
                    key={topic.id}
                    className={cn(
                      "flex flex-wrap items-center justify-between gap-2 rounded-lg border px-4 py-3"
                    )}
                  >
                    <div>
                      <p className="font-medium">{topic.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {topic.questionCount} {b.questionsCount} ·{" "}
                        {topic.questionDurationSec}s
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="text-destructive"
                      disabled={pending}
                      onClick={() => handleDelete(topic.id, topic.title)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
