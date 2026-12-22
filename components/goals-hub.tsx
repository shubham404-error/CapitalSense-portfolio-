import { ArrowRight, Compass, ShieldCheck, Target, Wallet } from "lucide-react";
import styles from "./goals-hub.module.css";

type Props = { hasStartingPoint: boolean; onBuildGoal: () => void; onOpenSpending: () => void; onOpenHoldings: () => void; onOpenProfile: () => void };

export default function GoalsHub({ hasStartingPoint, onBuildGoal, onOpenSpending, onOpenHoldings, onOpenProfile }: Props) {
  return <section className={styles.shell} aria-label="Your goals">
    <div className={styles.lead}>
      <article className={styles.goalCard}>
        <div><span className={styles.eyebrow}>Your reason for showing up</span><h2>{hasStartingPoint ? "Turn your starting point into a plan." : "Give your money a direction."}</h2><p>Start with one goal. Stride will connect the amount, deadline and the habit that can move it forward without turning planning into a form-filling exercise.</p></div>
        <div className={styles.actions}><button className={styles.primary} type="button" onClick={onBuildGoal}>{hasStartingPoint ? "Continue my plan" : "Build my first goal"} <ArrowRight size={17}/></button><button className={styles.secondary} type="button" onClick={onOpenProfile}>Review what Stride knows</button></div>
      </article>
      <aside className={styles.foundationCard}><ShieldCheck size={28}/><h3>Protection before pressure.</h3><p>A goal should not depend on money that may be needed for essentials or an emergency. Stride checks the foundation when it affects the next action.</p><div className={styles.foundationState}><span>Foundation state</span><strong>{hasStartingPoint ? "Ready to review" : "Not checked yet"}</strong></div></aside>
    </div>
    <div className={styles.path} aria-label="Goal planning steps">
      <button className={styles.pathCard} type="button" onClick={onBuildGoal}><span><Target size={21}/></span><small>Plan</small><h3>Name the goal and deadline</h3><p>Only answer the questions that can change the plan.</p></button>
      <button className={styles.pathCard} type="button" onClick={onOpenSpending}><span><Wallet size={21}/></span><small>Make room</small><h3>Understand the monthly reality</h3><p>Use income and spending context to find a sustainable action.</p></button>
      <button className={styles.pathCard} type="button" onClick={onOpenHoldings}><span><Compass size={21}/></span><small>Connect</small><h3>See what is already working</h3><p>Bring existing investments into the goal before adding more.</p></button>
    </div>
  </section>;
}
