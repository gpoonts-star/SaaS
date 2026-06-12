export type QuizCategory = "robotics" | "math" | "chess" | "custom";

export type QuizQuestion = {
  id: string;
  text: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation?: string;
};

export type QuizTopicPayload = {
  questions: QuizQuestion[];
  questionDurationSec: number;
};

export type LiveQuizSessionStatus = "lobby" | "live" | "ended";

export type ParticipantAnswer = {
  questionIndex: number;
  selectedIndex: number;
  correct: boolean;
  answeredAt: string;
  responseMs: number;
};
