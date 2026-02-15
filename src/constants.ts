
import { Phase, QuestionData } from './types';

export const QUESTIONS: QuestionData[] = [
  {
    id: Phase.Q1,
    text: "Do you remember the exact spot we had our first date?",
    placeholder: "Tell me the memory..."
  },
  {
    id: Phase.Q2,
    text: "What was the very first thing you got mad at me about? (Be honest!)",
    placeholder: "I promise I won't get mad now..."
  },
  {
    id: Phase.Q3,
    text: "When was the first moment you realized you were actually in love with me?",
    placeholder: "The exact moment..."
  }
];

export const REVERSE_PSYCHOLOGY_MESSAGES = [
  "Error: Heart not found.",
  "Are you sure? I'm literally the best thing that happened to you.",
  "Try again, your finger slipped.",
  "Computing... Probability of 'No' is 0.00%.",
  "Nice try, Einstein.",
  "The 'No' button is currently in maintenance.",
  "Redirecting to 'Yes'..."
];
