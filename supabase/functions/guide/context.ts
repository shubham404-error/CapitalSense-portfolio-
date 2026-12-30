export type HoldingRow = { id: string; payload: { id?: string; name?: string; invested?: number; value?: number | null; asOf?: string; status?: string }; updated_at: string };
export type GoalRow = { id: string; name: string; target: number; deadline: string; current_savings: number; status: string; updated_at: string };
export type HabitRow = { id: string; goal_id?: string | null; name: string; next_check_in: string; last_completed_at: string | null; status: string; updated_at: string };
export type ProfileRow = { monthly_income: number | null; essentials: number | null; debt_emi: number | null; liquid_savings: number | null; updated_at: string } | null;
export type OnboardingRow = { answers: unknown; updated_at: string };
type Observation = { id: string; kind: string; value: number; unit: string; method: string; source_ids: string[]; limitation?: string };

const finite = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value) && value >= 0;
const money = (value: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
const pct = (value: number) => `${value.toFixed(1)}%`;

export function assembleBucksContext(input: { onboarding: OnboardingRow; profile: ProfileRow; holdings: HoldingRow[]; goals: GoalRow[]; habits: HabitRow[]; today: string; recentTurns?: Array<{role:string;content:string}> }) {
  const holdings = input.holdings.slice(0, 100).map((row) => ({
    id: row.id, name: String(row.payload.name ?? "").slice(0, 180),
    invested: finite(row.payload.invested) ? row.payload.invested : null,
    value: finite(row.payload.value) ? row.payload.value : null,
    value_as_of: typeof row.payload.asOf === "string" ? row.payload.asOf : null,
    updated_at: row.updated_at,
  }));
  const known = holdings.filter((row) => row.value !== null);
  const totalValue = known.reduce((sum, row) => sum + (row.value ?? 0), 0);
  const observations: Observation[] = [];
  if (totalValue > 0 && known.length === holdings.length && holdings.length > 0) {
    const largest = [...known].sort((a, b) => (b.value ?? 0) - (a.value ?? 0))[0];
    observations.push({ id: "largest-holding-share", kind: "concentration", value: (largest.value ?? 0) / totalValue * 100, unit: "percent", method: "largest reported value / total reported value", source_ids: holdings.map((row) => row.id), limitation: "Self-reported values; no independent verification or fund look-through." });
  }
  const income = input.profile?.monthly_income;
  const essentials = input.profile?.essentials;
  const liquid = input.profile?.liquid_savings;
  if (finite(essentials) && essentials > 0 && finite(liquid)) observations.push({ id: "buffer-months", kind: "liquidity", value: liquid / essentials, unit: "months", method: "reported liquid savings / reported monthly essentials", source_ids: ["financial-profile"], limitation: "Does not assess access restrictions or emergency needs." });
  if (finite(income) && finite(essentials) && finite(input.profile?.debt_emi)) observations.push({ id: "reported-monthly-room", kind: "cash_flow", value: income - essentials - input.profile!.debt_emi!, unit: "INR", method: "reported income - essentials - debt EMI", source_ids: ["financial-profile"], limitation: "Other spending and irregular costs may be missing." });
  const version = [input.onboarding.updated_at, input.profile?.updated_at, ...input.holdings.map((row) => row.updated_at), ...input.goals.map((row) => row.updated_at), ...input.habits.map((row) => row.updated_at)].filter(Boolean).sort().at(-1) ?? input.today;
  return {
    schema_version: 1,
    context_version: `stride:${version}:${holdings.length}:${input.goals.length}:${input.habits.length}`,
    as_of_date: input.today,
    profile: { answers: input.onboarding.answers, financial: input.profile ? { monthly_income: income, essentials, debt_emi: input.profile.debt_emi, liquid_savings: liquid } : null },
    portfolio: { provenance: "self_reported", holdings, known_value_count: known.length, total_count: holdings.length, reported_value_total: totalValue > 0 && known.length === holdings.length ? totalValue : null },
    goals: input.goals.slice(0, 30).map((row) => ({ id: row.id, label: row.name, target: row.target, current_savings: row.current_savings, deadline: row.deadline, status: row.status })),
    habits: input.habits.slice(0, 30).map((row) => ({ id: row.id, goal_id: row.goal_id ?? null, label: row.name, next_check_in: row.next_check_in, last_completed_at: row.last_completed_at, status: row.status })),
    conversation: { recent_turns: (input.recentTurns??[]).slice(-8).filter((row)=>row.role==='user'||row.role==='bucks').map((row)=>({role:row.role,content:String(row.content).slice(0,500)})) },
    observations,
    missing_information: [...(holdings.length && known.length < holdings.length ? [`Current value missing for ${holdings.length - known.length} holding(s)`] : []), ...(!input.profile ? ["Financial foundation has not been saved"] : [])],
  };
}

export function answerBucks(question: string, context: ReturnType<typeof assembleBucksContext>) {
  const q = question.toLocaleLowerCase("en-IN");
  const intro = "I’m using your saved, self-reported Stride details. This is a dated explanation, not a trade or fund recommendation.";
  const sources: string[] = [];
  const observationIds: string[] = [];
  let body = "";
  if (/\b(buy|sell|redeem|subscribe|which fund|which stock|how much to invest|allocation)\b/.test(q)) {
    body = "I can explain your saved facts, but I can’t choose a fund, stock, amount or transaction for you. Check the dates and missing information here, then discuss any personal decision with your CapitalSense advisor.";
  } else if (/hold|portfolio|concentrat|diversif|overlap|invest/.test(q)) {
    const concentration = context.observations.find((item) => item.id === "largest-holding-share");
    if (!context.portfolio.total_count) body = "You have not added any holdings yet. Add an existing investment in My holdings, then return here for a portfolio check-in.";
    else if (concentration) {
      const dates=[...new Set(context.portfolio.holdings.map((row)=>row.value_as_of).filter(Boolean))];
      body = `You have ${context.portfolio.total_count} reported holding(s), with a combined reported value of ${money(context.portfolio.reported_value_total!)}. The largest is ${pct(concentration.value)} of that total. Reported values are dated ${dates.join(", ")||"as entered"}.${dates.length>1?" Because dates differ, this share is only an approximation.":""} This measures one-name concentration only; it does not detect overlap inside funds or assess suitability.`;
      sources.push(concentration.id);
      observationIds.push(concentration.id);
    } else body = `You have ${context.portfolio.total_count} reported holding(s), but ${context.missing_information.join("; ").toLowerCase() || "the current values are incomplete"}. I can’t calculate a reliable concentration share yet.`;
  } else if (/buffer|emergency|cash|spend|afford|income|debt/.test(q)) {
    const buffer = context.observations.find((item) => item.id === "buffer-months");
    const room = context.observations.find((item) => item.id === "reported-monthly-room");
    body = buffer ? `Your reported liquid savings cover about ${buffer.value.toFixed(1)} months of reported essentials.` : "I need your saved liquid savings and monthly essentials before I can estimate a buffer.";
    if (buffer) {sources.push(buffer.id);observationIds.push(buffer.id)}
    if (room) { body += ` Reported income less essentials and debt EMI leaves ${money(room.value)} before other spending. Check missing or irregular expenses before treating this as available cash.`; sources.push(room.id); observationIds.push(room.id); }
  } else if (/habit|check.in|routine|consistent/.test(q)) {
    const active = context.habits.filter((item) => item.status === "active");
    const due = active.filter((item) => item.next_check_in <= context.as_of_date);
    const linked = active.filter((item) => item.goal_id && context.goals.some((goal) => goal.id === item.goal_id));
    body = active.length ? `You have ${active.length} active habit(s), with ${linked.length} linked to a saved goal; ${due.length} have a check-in date on or before today. Open Journey to review the next small action and mark it only when completed.` : "You have no active saved habits. Start with one small check-in linked to a goal, then review it in Journey.";
    sources.push(...active.map((item) => item.id));
  } else {
    const active = context.goals.filter((item) => item.status === "active");
    body = active.length ? `You have ${active.length} active goal(s). The nearest saved deadline is ${[...active].sort((a, b) => a.deadline.localeCompare(b.deadline))[0].deadline}. Review its target, current savings and timeline in Goals before deciding on a next step.` : "Your next useful step is to save a goal with a timeline, then connect a small repeatable habit to it.";
    sources.push(...active.map((item) => item.id));
  }
  return { text: `${body}\n\n${intro}`, observation_ids: observationIds, source_ids: sources, context_version: context.context_version, as_of_date: context.as_of_date, limitations: context.missing_information };
}
