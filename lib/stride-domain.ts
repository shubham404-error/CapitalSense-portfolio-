export type SourceKind = "user" | "import" | "calculated" | "provider";
export type Confidence = "unconfirmed" | "confirmed" | "verified";
export type Provenance = { source: SourceKind; confidence: Confidence; effectiveDate: string; confirmedAt?: string; note?: string };
export type IncomeStability = "stable" | "variable" | "unpredictable";
export type Foundation = { monthlyIncome: number | null; essentials: number | null; debtEmi: number | null; liquidSavings: number | null; dependants: number | null; incomeStability: IncomeStability | null; provenance: Partial<Record<keyof Omit<Foundation,"provenance">,Provenance>> };
export type GoalStatus = "draft" | "active" | "paused" | "complete";
export type Goal = { id: string; name: string; target: number; targetBasis: "today" | "future"; deadline: string; currentSavings: number; monthlyContribution: number; annualReturn: number; inflation: number; status: GoalStatus; createdAt: string; updatedAt: string };
export type HabitFrequency = "weekly" | "monthly" | "quarterly";
export type ConfirmationMethod = "self_reported" | "statement_derived" | "imported" | "provider_verified";
export type Habit = { id: string; goalId: string | null; name: string; frequency: HabitFrequency; targetAction: string; amount: number | null; nextCheckIn: string; lastCompletedAt: string | null; confirmationMethod: ConfirmationMethod; status: "active" | "paused"; recoveryAction: string };
export type CheckIn = { id: string; habitId: string; completedAt: string; note: string; confirmationMethod: ConfirmationMethod };
export type MonthlyReview = { id: string; month: string; headline: string; change: string; action: string; completedAt: string | null };
export type Workspace = { foundation: Foundation; goals: Goal[]; habits: Habit[]; checkIns: CheckIn[]; reviews: MonthlyReview[]; loading: boolean; cloudAvailable: boolean; error: string };

export const emptyFoundation: Foundation = { monthlyIncome:null, essentials:null, debtEmi:null, liquidSavings:null, dependants:null, incomeStability:null, provenance:{} };
export const emptyWorkspace: Workspace = { foundation:emptyFoundation, goals:[], habits:[], checkIns:[], reviews:[], loading:false, cloudAvailable:true, error:"" };
export const inr = (value:number) => `₹${Math.round(value).toLocaleString("en-IN")}`;
export const indiaToday = () => new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata"}).format(new Date());

export function foundationAssessment(foundation: Foundation) {
  const income=foundation.monthlyIncome??0,essentials=foundation.essentials??0,debt=foundation.debtEmi??0,savings=foundation.liquidSavings??0,dependants=foundation.dependants??0;
  const known=income>0&&essentials>0&&foundation.incomeStability!==null;
  const outflow=essentials+debt;
  const base=foundation.incomeStability==="unpredictable"?9:foundation.incomeStability==="variable"?6:3;
  const months=Math.min(12,base+Math.min(2,Math.ceil(dependants/2)));
  const target=outflow*months, gap=Math.max(0,target-savings), coverage=outflow>0?savings/outflow:0, surplus=Math.max(0,income-outflow);
  const state=!known?"Unknown":gap>0?"Building":coverage>months+3?"Review required":"Protected";
  return {known,outflow,months,target,gap,coverage,surplus,state};
}

export function projectGoal(goal: Goal) {
  const months=Math.max(1,Math.round((Date.parse(goal.deadline)-Date.now())/2_629_800_000));
  const monthlyRate=Math.pow(1+goal.annualReturn/100,1/12)-1;
  let corpus=goal.currentSavings;
  for(let month=0;month<months;month+=1) corpus=corpus*(1+monthlyRate)+goal.monthlyContribution;
  const years=months/12;
  const target=goal.targetBasis==="today"?goal.target*Math.pow(1+goal.inflation/100,years):goal.target;
  const noContribution=goal.currentSavings*Math.pow(1+monthlyRate,months);
  const factor=monthlyRate===0?months:(Math.pow(1+monthlyRate,months)-1)/monthlyRate;
  const requiredMonthly=Math.max(0,(target-noContribution)/Math.max(1,factor));
  return {months,corpus,target,gap:Math.max(0,target-corpus),fundingRatio:Math.min(1,corpus/target),requiredMonthly};
}

export type Priority = { kind:"foundation"|"goal"|"habit"|"review"|"start"; eyebrow:string; title:string; reason:string; action:string; goalId?:string; habitId?:string };
export function todayPriority(workspace: Workspace): Priority {
  const foundation=foundationAssessment(workspace.foundation);
  if(!foundation.known) return {kind:"foundation",eyebrow:"Build the base",title:"Find the amount your life can safely support.",reason:"Income, essential commitments and accessible savings decide what a sustainable goal habit looks like.",action:"Check my foundation"};
  if(foundation.gap>0) return {kind:"foundation",eyebrow:"Protect the plan",title:`Build ${inr(foundation.gap)} more breathing room.`,reason:`Your current inputs support about ${foundation.coverage.toFixed(1)} months of essential commitments.`,action:"See the reserve path"};
  const active=workspace.goals.filter(goal=>goal.status==="active");
  if(!active.length) return {kind:"start",eyebrow:"Give money a job",title:"Choose one goal worth showing up for.",reason:"One clear goal is enough to create the first useful monthly action.",action:"Build my first goal"};
  const pressured=active.map(goal=>({goal,projection:projectGoal(goal)})).sort((a,b)=>b.projection.gap-a.projection.gap)[0];
  if(pressured.projection.gap>0) return {kind:"goal",goalId:pressured.goal.id,eyebrow:"One decision",title:`${pressured.goal.name} needs a workable lever.`,reason:`The current path has a projected gap of ${inr(pressured.projection.gap)}. Compare contribution, time and target before changing return assumptions.`,action:"Compare the paths"};
  const due=workspace.habits.filter(h=>h.status==="active").sort((a,b)=>a.nextCheckIn.localeCompare(b.nextCheckIn))[0];
  if(due) return {kind:"habit",habitId:due.id,eyebrow:"Keep the promise",title:due.targetAction,reason:due.goalId?"This action is connected to a goal, so completing it updates the journey rather than a generic streak.":"This is your next chosen financial habit.",action:"Mark it done"};
  return {kind:"review",eyebrow:"Monthly review",title:"Check what changed before adding another task.",reason:"A short review keeps the plan current without asking you to rebuild it.",action:"Review this month"};
}

export function coverage(workspace: Workspace) {
  const foundationFields=[workspace.foundation.monthlyIncome,workspace.foundation.essentials,workspace.foundation.liquidSavings,workspace.foundation.incomeStability];
  const foundation=foundationFields.filter(value=>value!==null&&value!==0).length/foundationFields.length;
  return { foundation, goals:workspace.goals.length?1:0, habits:workspace.habits.length?1:0, reviews:workspace.reviews.some(r=>r.completedAt)?1:0 };
}

export function nextSmartQuestion(foundation: Foundation) {
  const questions=[
    {key:"essentials" as const,title:"What do essentials cost in a typical month?",reason:"This sets the protected cash buffer and money that must continue during an income pause."},
    {key:"monthlyIncome" as const,title:"What is your usual monthly take-home income?",reason:"This shows whether there is dependable room after essential commitments."},
    {key:"liquidSavings" as const,title:"How much accessible savings could you use today?",reason:"This decides whether protection needs attention before a longer-term goal."},
    {key:"debtEmi" as const,title:"How much must go to EMIs and debt each month?",reason:"Debt payments continue during disruption, so a confirmed zero is useful too."},
    {key:"incomeStability" as const,title:"How predictable is this income?",reason:"Income variability can change a useful reserve range more than a small return change."},
    {key:"dependants" as const,title:"How many people depend on this income?",reason:"Dependants can widen the reserve range when the difference is material."},
  ];
  return questions.find(question=>foundation[question.key]===null)??null;
}
