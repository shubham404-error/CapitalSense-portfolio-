type Turn = { role: string; content: string };

const prompts = {
  goals: [
    "Which saved goal has the nearest deadline?",
    "How do my habits connect to my goals?",
    "What does my emergency buffer show for planning?",
    "Which saved goal should I review first?",
  ],
  habits: [
    "Which of my habits has a check-in due?",
    "How do my habits connect to my goals?",
    "Which saved goal has the nearest deadline?",
    "What does my emergency buffer show?",
  ],
  holdings: [
    "How concentrated are my reported holdings?",
    "What dates were my reported holdings last valued?",
    "Which saved goal has the nearest deadline?",
    "What does my emergency buffer show?",
  ],
  foundation: [
    "What does my emergency buffer show?",
    "What monthly room do my saved figures show?",
    "Which saved goal has the nearest deadline?",
    "How do my habits connect to my goals?",
  ],
  general: [
    "How do my goals and habits connect?",
    "How concentrated are my holdings?",
    "What does my emergency buffer show?",
    "Which saved goal has the nearest deadline?",
  ],
} as const;

export function bucksPrompts(turns: Turn[]): string[] {
  const recent = [...turns].reverse().find(turn => turn.role === "user")?.content.toLowerCase() ?? "";
  const group = /goal|deadline|target|timeline/.test(recent) ? prompts.goals
    : /habit|check.in|routine/.test(recent) ? prompts.habits
    : /hold|portfolio|concentrat|diversif|overlap|invest/.test(recent) ? prompts.holdings
    : /buffer|emergency|cash|spend|afford|income|debt/.test(recent) ? prompts.foundation
    : prompts.general;
  const asked = new Set(turns.filter(turn => turn.role === "user").slice(-6).map(turn => turn.content.trim().toLowerCase()));
  return [...group.filter(prompt => !asked.has(prompt.toLowerCase())), ...group.filter(prompt => asked.has(prompt.toLowerCase()))].slice(0, 3);
}
