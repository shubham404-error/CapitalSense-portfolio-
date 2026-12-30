"use client";

import { CSSProperties, useEffect, useRef, useState } from "react";

type Destination = "Feed" | "Goals" | "My journey" | "Funds" | "Account" | "Bucks";
type Props = { signedIn: boolean; onSignIn: () => void; onNavigate: (destination: Destination) => void };
const storageKey = "capitalsense-stride-tour-v1";
const promptKey = `${storageKey}-prompted`;
const steps = [
  { target: ".sidebar", eyebrow: "WELCOME TO STRIDE", title: "Find one useful next step.", copy: "Stride connects a goal, the habit behind it and the questions you bring to Bucks. Today shows the next move; Journey shows what you have actually done.", destination: "Feed" as const, action: "Open Today" },
  { target: '[data-tour="account"]', eyebrow: "ONE CAPITALSENSE ACCOUNT", title: "Sign in to keep your progress.", copy: "You can explore first. Sign in to keep your goals, habits and private Bucks conversation across sessions and devices.", signIn: true },
  { target: '[data-tour="goals"]', eyebrow: "YOUR PRIVATE CORE", title: "Turn a goal into a practice.", copy: "Start with a goal, connect it to your monthly reality and build the habit that moves it forward. Stride asks for more detail only when it can change the next action.", destination: "Goals" as const, action: "Open Goals" },
  { target: '[data-tour="research"]', eyebrow: "CHOOSE YOUR PATH", title: "Use the Guide when you need a starting point.", copy: "Choose a route for starting, understanding your holdings or resetting after a difficult month. Each stop leads to a real Stride action.", destination: "Funds" as const, action: "Open Guide" },
  { target: '[data-tour="bucks"]', eyebrow: "ASK BUCKS", title: "Use the guide when the next step is unclear.", copy: "Bucks explains the journey, research concepts and your saved answers in plain language. The calculations stay structured and the explanation stays readable.", destination: "Bucks" as const, action: "Ask Bucks" },
  { target: '[data-tour="profile"]', eyebrow: "YOUR SPACE", title: "Keep your context in your control.", copy: "Review your starting point, account and privacy here. Your saved context helps make Bucks more relevant.", destination: "Account" as const, action: "Open You" },
] as const;

export default function StrideGuidedTour({ signedIn, onSignIn, onNavigate }: Props) {
  const [open, setOpen] = useState(false), [index, setIndex] = useState(0), [showPrompt, setShowPrompt] = useState(false);
  const step = steps[index];
  const cardRef = useRef<HTMLElement>(null);
  const [position, setPosition] = useState<{ top: number; left: number; placement: "top" | "right" | "bottom" | "left" } | null>(null);
  useEffect(() => { if (localStorage.getItem(storageKey) || localStorage.getItem(promptKey)) return; localStorage.setItem(promptKey, "shown"); setShowPrompt(true); }, []);
  useEffect(() => {
    const target = open ? document.querySelector<HTMLElement>(step.target) : null;
    if (!target) return;
    target.classList.add("tour-target-active");
    const targetRect = target.getBoundingClientRect();
    if (targetRect.bottom < 72 || targetRect.top > window.innerHeight - 72) target.scrollIntoView({ behavior: "smooth", block: "center" });
    const place = () => {
      const card = cardRef.current;
      if (!card) return;
      const rect = target.getBoundingClientRect();
      const cardRect = card.getBoundingClientRect();
      const gap = 14, edge = 12;
      const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), Math.max(min, max));
      let left: number, top: number, placement: "top" | "right" | "bottom" | "left";
      if (window.innerWidth - rect.right >= cardRect.width + gap) {
        placement = "right";
        left = rect.right + gap;
        top = clamp(rect.top, edge, window.innerHeight - cardRect.height - edge);
      } else if (rect.left >= cardRect.width + gap) {
        placement = "left";
        left = rect.left - cardRect.width - gap;
        top = clamp(rect.top, edge, window.innerHeight - cardRect.height - edge);
      } else if (window.innerHeight - rect.bottom >= cardRect.height + gap) {
        placement = "bottom";
        left = clamp(rect.left + rect.width / 2 - cardRect.width / 2, edge, window.innerWidth - cardRect.width - edge);
        top = rect.bottom + gap;
      } else {
        placement = "top";
        left = clamp(rect.left + rect.width / 2 - cardRect.width / 2, edge, window.innerWidth - cardRect.width - edge);
        top = clamp(rect.top - cardRect.height - gap, edge, window.innerHeight - cardRect.height - edge);
      }
      setPosition({ top, left, placement });
    };
    setPosition(null);
    const frame = requestAnimationFrame(place);
    const observer = new ResizeObserver(place);
    observer.observe(target);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
      target.classList.remove("tour-target-active");
    };
  }, [open, step.target]);
  useEffect(() => { if (!open) return; const close = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); }; document.addEventListener("keydown", close); return () => document.removeEventListener("keydown", close); }, [open]);
  const finish = () => { localStorage.setItem(storageKey, "complete"); setOpen(false); setIndex(0); };
  const start = () => { setShowPrompt(false); setIndex(0); setOpen(true); };
  const explore = () => { if ("destination" in step && step.destination) onNavigate(step.destination); setOpen(false); window.scrollTo({ top: 0 }); };
  return <>
    <button className={`tour-launcher${showPrompt ? " is-prompt" : ""}`} type="button" onClick={start} aria-label={showPrompt ? "New here? Take tour of Stride" : "Tour Stride"}><span className="tour-launcher-icon" aria-hidden="true">?</span><span className="tour-launcher-copy">{showPrompt ? "New here? Take tour" : "Tour"}</span></button>
    {open && <div className="tour-overlay" role="presentation"><section ref={cardRef} className="tour-card" data-placement={position?.placement} role="dialog" aria-labelledby="tour-title" style={{ "--tour-top": `${position?.top ?? 12}px`, "--tour-left": `${position?.left ?? 12}px`, visibility: position ? "visible" : "hidden" } as CSSProperties}>
      <header><span>{index + 1} of {steps.length}</span><button type="button" onClick={finish}>Skip tour</button></header><div className="tour-progress" aria-hidden="true"><i style={{ width: `${((index + 1) / steps.length) * 100}%` }} /></div>
      <span className="tour-eyebrow">{step.eyebrow}</span><h2 id="tour-title">{step.title}</h2><p>{step.copy}</p>
      {"signIn" in step && step.signIn && <div className="tour-account-state"><strong>{signedIn ? "You are signed in" : "Recommended"}</strong><span>{signedIn ? "Your Stride journey can stay connected." : "Continue with Google before saving your journey or publishing moments."}</span>{!signedIn && <button type="button" onClick={() => { setOpen(false); onSignIn(); }}>Continue with Google</button>}</div>}
      {"destination" in step && <button className="tour-deep-link" type="button" onClick={explore}>{step.action}<span aria-hidden="true">→</span></button>}
      <footer><button type="button" disabled={index === 0} onClick={() => setIndex((value) => value - 1)}>Back</button>{index === steps.length - 1 ? <button className="tour-next" type="button" onClick={finish}>Start exploring</button> : <button className="tour-next" type="button" onClick={() => setIndex((value) => value + 1)}>Next</button>}</footer>
    </section></div>}
  </>;
}
