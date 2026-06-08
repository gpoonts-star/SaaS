import type { QuizCategory, QuizTopicPayload } from "@/lib/quiz/types";

export type SeedTopic = {
  slug: string;
  title: string;
  description: string;
  category: QuizCategory;
  payload: QuizTopicPayload;
};

export const QUIZ_SEED_TOPICS: SeedTopic[] = [
  {
    slug: "robotics-motors-sensors",
    title: "Robotics: Motors & Sensors",
    description: "How robots move, sense, and react to the world.",
    category: "robotics",
    payload: {
      questionDurationSec: 25,
      questions: [
        {
          id: "r1",
          text: "Which sensor is best for measuring distance to an obstacle without touching it?",
          options: ["Thermistor", "Ultrasonic", "Photoresistor", "Accelerometer"],
          correctIndex: 1,
          explanation: "Ultrasonic sensors use sound echoes to measure distance.",
        },
        {
          id: "r2",
          text: "A DC motor's speed is most often controlled with…",
          options: ["PWM", "GPS", "Bluetooth pairing", "A compass"],
          correctIndex: 0,
        },
        {
          id: "r3",
          text: "What does a servo motor provide that a basic DC motor usually does not?",
          options: ["Precise angle position", "Wi-Fi connectivity", "Solar charging", "Touch screen input"],
          correctIndex: 0,
        },
        {
          id: "r4",
          text: "In robotics, 'closed-loop' control means…",
          options: [
            "The robot ignores feedback",
            "Sensors feed back to adjust output",
            "Only manual remote control is used",
            "The loop is physically closed with tape",
          ],
          correctIndex: 1,
        },
        {
          id: "r5",
          text: "Which part turns electrical energy into physical motion?",
          options: ["Actuator", "Resistor", "LED", "Capacitor"],
          correctIndex: 0,
        },
      ],
    },
  },
  {
    slug: "robotics-programming-logic",
    title: "Robotics: Programming Logic",
    description: "Loops, decisions, and how robot code is structured.",
    category: "robotics",
    payload: {
      questionDurationSec: 30,
      questions: [
        {
          id: "r6",
          text: "A robot should stop if distance < 10 cm. This is an example of…",
          options: ["A loop only", "A conditional (if/else)", "A comment", "A battery check only"],
          correctIndex: 1,
        },
        {
          id: "r7",
          text: "Why use a loop in robot code?",
          options: [
            "To repeat actions continuously",
            "To delete the program",
            "To disable sensors",
            "To increase weight",
          ],
          correctIndex: 0,
        },
        {
          id: "r8",
          text: "Debugging a robot program usually starts with…",
          options: [
            "Replacing all motors",
            "Reading sensor values and logs",
            "Painting the chassis",
            "Removing the battery",
          ],
          correctIndex: 1,
        },
        {
          id: "r9",
          text: "Odometry helps a robot estimate…",
          options: ["Its position from wheel movement", "The weather", "Wi-Fi password", "Battery color"],
          correctIndex: 0,
        },
        {
          id: "r10",
          text: "A state machine in robotics is used to…",
          options: [
            "Switch between behaviors (e.g. search, grab, return)",
            "Measure temperature only",
            "Print 3D parts",
            "Charge phones",
          ],
          correctIndex: 0,
        },
      ],
    },
  },
  {
    slug: "math-fractions-percent",
    title: "Math: Fractions & Percentages",
    description: "Quick mental math for fractions, ratios, and percent.",
    category: "math",
    payload: {
      questionDurationSec: 35,
      questions: [
        {
          id: "m1",
          text: "What is 1/4 as a percentage?",
          options: ["20%", "25%", "40%", "50%"],
          correctIndex: 1,
        },
        {
          id: "m2",
          text: "Simplify 12/18",
          options: ["2/3", "3/4", "4/6", "6/9"],
          correctIndex: 0,
        },
        {
          id: "m3",
          text: "A price drops from $80 to $60. The percent decrease is…",
          options: ["20%", "25%", "30%", "33%"],
          correctIndex: 1,
        },
        {
          id: "m4",
          text: "Which is greater?",
          options: ["3/5", "2/3", "They are equal", "Cannot tell"],
          correctIndex: 1,
        },
        {
          id: "m5",
          text: "50% of 96 equals…",
          options: ["48", "52", "46", "56"],
          correctIndex: 0,
        },
      ],
    },
  },
  {
    slug: "math-algebra-patterns",
    title: "Math: Algebra & Patterns",
    description: "Variables, simple equations, and sequences.",
    category: "math",
    payload: {
      questionDurationSec: 40,
      questions: [
        {
          id: "m6",
          text: "If x + 7 = 15, then x = ?",
          options: ["6", "7", "8", "9"],
          correctIndex: 2,
        },
        {
          id: "m7",
          text: "Next number in the sequence 2, 4, 8, 16, …",
          options: ["24", "32", "20", "18"],
          correctIndex: 1,
        },
        {
          id: "m8",
          text: "Evaluate 3a when a = 5",
          options: ["8", "15", "35", "53"],
          correctIndex: 1,
        },
        {
          id: "m9",
          text: "Which expression means '5 less than twice n'?",
          options: ["2n - 5", "5 - 2n", "2(n - 5)", "5n - 2"],
          correctIndex: 0,
        },
        {
          id: "m10",
          text: "The slope of a horizontal line is…",
          options: ["0", "1", "Undefined", "Infinity"],
          correctIndex: 0,
        },
      ],
    },
  },
  {
    slug: "chess-opening-principles",
    title: "Chess: Opening Principles",
    description: "Development, center control, and king safety.",
    category: "chess",
    payload: {
      questionDurationSec: 30,
      questions: [
        {
          id: "c1",
          text: "In the opening, a key goal is to…",
          options: [
            "Develop pieces and control the center",
            "Move the king to the center immediately",
            "Trade the queen on move one",
            "Ignore development",
          ],
          correctIndex: 0,
        },
        {
          id: "c2",
          text: "Castling mainly helps…",
          options: ["Promote a pawn", "Safeguard the king", "Win instantly", "Lose a tempo"],
          correctIndex: 1,
        },
        {
          id: "c3",
          text: "Controlling the center with pawns (e4, d4) often…",
          options: [
            "Restricts your pieces",
            "Gives pieces more mobility",
            "Ends the game",
            "Is illegal",
          ],
          correctIndex: 1,
        },
        {
          id: "c4",
          text: "Bringing knights out before moving the same pawn many times follows…",
          options: ["Opening principles", "Stalemate rules", "En passant only", "Nothing important"],
          correctIndex: 0,
        },
        {
          id: "c5",
          text: "Scholar's mate is a trap targeting…",
          options: ["The f7/f2 squares near the king", "The rook corner", "The bishop only", "The clock"],
          correctIndex: 0,
        },
      ],
    },
  },
  {
    slug: "chess-tactics-basics",
    title: "Chess: Tactics Basics",
    description: "Forks, pins, and winning material.",
    category: "chess",
    payload: {
      questionDurationSec: 35,
      questions: [
        {
          id: "c6",
          text: "A fork is when one piece…",
          options: [
            "Attacks two or more enemy pieces at once",
            "Blocks all checks forever",
            "Cannot move",
            "Promotes to queen automatically",
          ],
          correctIndex: 0,
        },
        {
          id: "c7",
          text: "A pin restricts movement because moving would expose…",
          options: ["A more valuable piece behind", "The clock", "The board edge", "A pawn only"],
          correctIndex: 0,
        },
        {
          id: "c8",
          text: "In checkmate, the king is…",
          options: ["In check and has no legal escape", "In stalemate", "Able to capture", "Off the board"],
          correctIndex: 0,
        },
        {
          id: "c9",
          text: "Promoting a pawn to a queen on the last rank is…",
          options: ["Always required", "A powerful goal", "Illegal", "Only for beginners"],
          correctIndex: 1,
        },
        {
          id: "c10",
          text: "Stalemate occurs when…",
          options: [
            "The side to move has no legal move and is not in check",
            "The king is in check",
            "A pawn promotes",
            "Both players resign",
          ],
          correctIndex: 0,
        },
      ],
    },
  },
];
