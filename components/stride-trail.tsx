"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Compass, Flag, Footprints, RotateCcw } from "lucide-react";
import styles from "./stride-trail.module.css";

const appBase = process.env.NEXT_PUBLIC_BASE_PATH || "/stride";

const routes = [
  {
    id: "start",
    label: "I’m starting",
    title: "Give a goal its first foothold.",
    intro: "Begin with the decision in front of you. A useful path starts with a target you can explain and an amount that fits your life.",
    icon: Compass,
    stops: [
      { title: "Choose a real destination", copy: "Name the goal, its amount and when you need it. Stride shows the gap using visible planning assumptions.", action: "Build a goal", href: "#goals" },
      { title: "Check your footing", copy: "Add the financial foundation facts that can change your next move. A confirmed zero is more useful than a guess.", action: "Review my foundation", href: "#goals" },
      { title: "Make one repeatable move", copy: "Connect a monthly habit to the goal. The plan becomes something you can practise, not just a distant number.", action: "Create a habit", href: "#goals" },
    ],
  },
  {
    id: "rhythm",
    label: "I’m building rhythm",
    title: "Make progress visible without chasing a streak.",
    intro: "A steady month is made of small decisions. Use Stride to see what happened, record context and choose the next useful action.",
    icon: Footprints,
    stops: [
      { title: "See today’s useful move", copy: "Today brings your goal, foundation and next action into one place so you can begin without scanning a feed.", action: "Open Today", href: "" },
      { title: "Mark the action you chose", copy: "A connected habit can be checked off when you actually do it. Planned investment activity is not counted as completed.", action: "Open Goals", href: "#goals" },
      { title: "Look back with context", copy: "Journey collects your check-ins, reviews and moments. You can see the story behind the numbers.", action: "See my journey", href: "#journey" },
    ],
  },
  {
    id: "reset",
    label: "I need a reset",
    title: "A difficult month is still part of the path.",
    intro: "You do not need to preserve a perfect streak. Revisit the goal, adjust what changed and leave with one manageable next step.",
    icon: RotateCcw,
    stops: [
      { title: "Notice what changed", copy: "Review your journey and the last action you completed. A pause is information, not a verdict.", action: "Review my journey", href: "#journey" },
      { title: "Try a different lever", copy: "Compare contribution and time against the same return assumption. Choose an adjustment you can sustain.", action: "Compare goal levers", href: "#goals" },
      { title: "Ask for a clear explanation", copy: "Bucks can explain Stride’s concepts and your saved context in plain language. You remain in charge of the decision.", action: "Ask Bucks", href: "#bucks" },
    ],
  },
] as const;

export default function StrideTrail() {
  const [routeIndex, setRouteIndex] = useState(0);
  const [stopIndex, setStopIndex] = useState(0);
  const route = routes[routeIndex];
  const stop = route.stops[stopIndex];
  const selectRoute = (index: number) => { setRouteIndex(index); setStopIndex(0); };
  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("route");
    const index = routes.findIndex((item) => item.id === requested);
    if (index >= 0) selectRoute(index);
  }, []);

  return <main className={styles.page} id="main-content" tabIndex={-1}>
    <div className={styles.topline}><a href={`${appBase}/`}>← Back to Stride</a><span>Stride field guide / 01</span></div>
    <section className={styles.hero} aria-labelledby="trail-title">
      <div className={styles.heroCopy}>
        <span className={styles.eyebrow}>A guide to your own pace</span>
        <h1 id="trail-title">There is more than one way <em>up the mountain.</em></h1>
        <p>Stride helps you turn a financial goal into a practice you can return to. Pick the path that fits today, then take one useful step.</p>
        <a className={styles.heroLink} href="#choose-path">Choose your path <ArrowRight size={18} /></a>
      </div>
      <div className={styles.heroAside}><span>01 / 03</span><p>No perfect pace required.<br />Just a clear next move.</p></div>
    </section>

    <section className={styles.mapSection} id="choose-path" aria-labelledby="choose-title">
      <div className={styles.sectionHead}><span className={styles.eyebrow}>Choose your route</span><h2 id="choose-title">Where are you today?</h2><p>You can switch routes at any time. This guide does not change or save your Stride data.</p></div>
      <div className={styles.routeTabs} aria-label="Choose a Stride journey">
        {routes.map((item, index) => <a key={item.id} href={`${appBase}/guide/?route=${item.id}#choose-path`} className={index === routeIndex ? styles.selected : ""} aria-current={index === routeIndex ? "true" : undefined} onClick={(event) => { event.preventDefault(); selectRoute(index); window.history.replaceState(null, "", `?route=${item.id}#choose-path`); }}><item.icon size={19} aria-hidden="true" /><span>{item.label}</span><ArrowRight size={16} aria-hidden="true" /></a>)}
      </div>

      <div className={styles.mapLayout}>
        <div className={styles.scene} style={{ backgroundImage: `url('${appBase}/stride-guide-mountains.jpg')` }} role="group" aria-label="Mountain trail checkpoints">
          <div className={styles.sceneCaption}><span>THE STRIDE TRAIL</span><strong>{route.label}</strong></div>
          <svg className={styles.routeLine} viewBox="0 0 1000 660" preserveAspectRatio="none" aria-hidden="true"><path d="M30 604 C144 520 195 517 310 505 S542 480 566 403 S491 359 660 344 S831 315 806 242 S886 191 921 129" /></svg>
          {route.stops.map((item, index) => <button type="button" key={item.title} className={`${styles.marker} ${styles[`marker${index}`]} ${index === stopIndex ? styles.activeMarker : ""}`} aria-label={`Stop ${index + 1}: ${item.title}`} aria-current={index === stopIndex ? "step" : undefined} onClick={() => setStopIndex(index)}>{index + 1}</button>)}
          <span className={styles.summit} aria-hidden="true"><Flag size={15} /> Your next step</span>
        </div>
        <article className={styles.stopCard} aria-live="polite">
          <div className={styles.stopMeta}><span>{route.label}</span><span>Stop {stopIndex + 1} of {route.stops.length}</span></div>
          <div className={styles.stopProgress} aria-hidden="true"><i style={{ width: `${((stopIndex + 1) / route.stops.length) * 100}%` }} /></div>
          <span className={styles.stopNumber}>0{stopIndex + 1}</span>
          <h3>{stop.title}</h3>
          <p>{stop.copy}</p>
          <a className={styles.action} href={`${appBase}/${stop.href}`}>{stop.action} <ArrowRight size={18} /></a>
          <div className={styles.stopNav}><button type="button" onClick={() => setStopIndex(Math.max(0, stopIndex - 1))} disabled={stopIndex === 0}>← Previous</button><button type="button" onClick={() => setStopIndex((stopIndex + 1) % route.stops.length)}>{stopIndex === route.stops.length - 1 ? "Start again ↻" : "Next stop →"}</button></div>
        </article>
      </div>
    </section>

    <section className={styles.close}><span className={styles.eyebrow}>The view from here</span><h2>Your path can change.<br />Your progress still counts.</h2><p>Keep the goal honest, the action manageable and the learning tied to a decision. Stride is a planning and reflection space; it does not place investments or promise returns.</p><a href={`${appBase}/`}>Open Stride <ArrowRight size={18} /></a></section>
  </main>;
}
