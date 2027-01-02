"use client";

import { useEffect, useState } from "react";
import { ArrowRight, BookOpen, Compass, Flag, Footprints, RotateCcw, ShieldCheck, Sparkles, Wallet } from "lucide-react";
import BucksMascot from "./bucks-mascot";
import styles from "./stride-trail.module.css";

const appBase = process.env.NEXT_PUBLIC_BASE_PATH || "/stride";
const path = (destination: string) => `${appBase}/${destination}`;

const routes = [
  { id:"start", label:"I’m starting", title:"Give a goal its first foothold.", intro:"Begin with what you want to make possible, then check the amount against your everyday reality.", icon:Compass, stops:[
    {title:"Find today's next move",copy:"Today gives you a starting action. If you have not saved any context, begin with one goal instead of filling every screen.",action:"Open Today",href:""},
    {title:"Name a real destination",copy:"In Goals → Plan, enter a target, deadline, current savings and monthly amount. The projected gap uses stated assumptions, not a promised return.",action:"Build a goal",href:"#goals"},
    {title:"Check your footing",copy:"Open Financial foundation in Goals. Save the income, essential spending, debt and accessible savings you actually know; unknown is allowed.",action:"Review foundation",href:"#goals"},
    {title:"Make it repeatable",copy:"In Goals → Habit, connect a monthly action to your goal. Mark it done only when completed, then see the record in Journey.",action:"Create a habit",href:"#goals"},
  ]},
  { id:"holdings", label:"I have holdings", title:"Understand what you already hold.", intro:"Build a private, dated picture before asking what it means. Your statement is never treated as a live price feed.", icon:Footprints, stops:[
    {title:"Bring a statement or add a holding",copy:"Open Journey → Investments. Import a CAMS or KFintech summary CAS PDF on your device, or add a mutual fund holding manually. Review every extracted value before saving.",action:"Open Investments",href:"?journey=investments#journey"},
    {title:"Confirm what is known",copy:"Check the scheme name, actual invested amount, current value and valuation date. A CAS import keeps your existing manual entries; you can edit or delete saved rows later.",action:"Review holdings",href:"?journey=investments#journey"},
    {title:"Ask Bucks a grounded question",copy:"After saving your starting point, ask Bucks about concentration, dates or missing context. Its follow-up prompts adapt to the topic; it cannot verify a statement or choose a fund.",action:"Ask Bucks",href:"#bucks"},
    {title:"Put the picture in context",copy:"Open You for your coverage report, or connect the portfolio question to a real goal. Keep any personal decision for a conversation with your advisor.",action:"Open You",href:"#you"},
  ]},
  { id:"everyday", label:"I want a routine", title:"Make the everyday part visible.", intro:"Use only the records that help you make a better next decision, then return to a simple progress story.", icon:Wallet, stops:[
    {title:"See your spending",copy:"Journey → Spending lets you record expenses and set a flexible monthly budget. Entries are private and should reflect what actually happened.",action:"Open Spending",href:"?journey=spending#journey"},
    {title:"Connect a habit to a goal",copy:"Create a monthly habit in Goals, then check it off when completed. Stride keeps the action linked to its purpose.",action:"Open Goals",href:"#goals"},
    {title:"Read your progress",copy:"Journey brings completed check-ins and reviews into one timeline. Use it to see what changed and choose one next action.",action:"Open Journey",href:"#journey"},
    {title:"Compare a practical change",copy:"Goals → Levers shows how a larger monthly amount or a later deadline changes the same projection. The return assumption stays visible.",action:"Compare levers",href:"#goals"},
  ]},
  { id:"reset", label:"I need a reset", title:"A difficult month is still part of the path.", intro:"A pause is information. Review what changed and leave with one manageable next step.", icon:RotateCcw, stops:[
    {title:"Look at your last action",copy:"Journey shows your completed habits and reviews. Nothing here requires a perfect streak.",action:"Review Journey",href:"#journey"},
    {title:"Check your foundation again",copy:"If income, debt or accessible savings changed, update Financial foundation before changing a goal plan.",action:"Review foundation",href:"#goals"},
    {title:"Try a different lever",copy:"Use Goals → Levers to compare contribution and time under the same return assumption, then edit only what is sustainable.",action:"Compare levers",href:"#goals"},
    {title:"Talk it through",copy:"Bucks can explain your saved context and point out missing information. Use the conversation to prepare questions for your advisor.",action:"Ask Bucks",href:"#bucks"},
  ]},
] as const;

const features = [
 {icon:Compass,where:"Today",title:"One clear next move",copy:"See the next action suggested by your saved goal and foundation, then go straight to it.",href:""},
 {icon:Flag,where:"Goals",title:"Plans, habits and levers",copy:"Create a goal, connect a monthly habit, mark completed actions and compare practical plan changes.",href:"#goals"},
 {icon:Wallet,where:"Journey → Spending",title:"Spending and budgets",copy:"Record actual expenses and set a flexible monthly budget. Review the pattern before changing a plan.",href:"?journey=spending#journey"},
 {icon:Footprints,where:"Journey → Investments",title:"Holdings and CAS import",copy:"Add a holding manually or review a CAMS/KFintech CAS import before saving dated fund values.",href:"?journey=investments#journey"},
 {icon:RotateCcw,where:"Journey → Progress",title:"Check-ins and reviews",copy:"See completed habits and revisit the practical reviews when your circumstances change.",href:"?journey=progress#journey"},
 {icon:Sparkles,where:"Bucks",title:"Private questions with context",copy:"Ask about saved goals, habits or holdings, use relevant follow-up prompts and return to your chat history.",href:"#bucks"},
 {icon:ShieldCheck,where:"You",title:"Starting point and coverage",copy:"Review your saved answers, see which facts are missing and decide what to discuss next.",href:"#you"},
 {icon:BookOpen,where:"You → Account",title:"Your data and controls",copy:"Open account settings to export your private records, manage your profile or remove your Stride account.",href:"#account"},
] as const;

export default function StrideTrail({ embedded = false }: { embedded?: boolean }) {
  const [routeIndex, setRouteIndex] = useState(0);
  const [stopIndex, setStopIndex] = useState(0);
  const route = routes[routeIndex];
  const stop = route.stops[stopIndex];
  const selectRoute = (index: number) => { setRouteIndex(index); setStopIndex(0); };
  useEffect(() => { const requested = new URLSearchParams(window.location.search).get("route"); const index = routes.findIndex(item => item.id === requested); if (index >= 0) selectRoute(index); }, []);

  return <section className={`${styles.page}${embedded ? ` ${styles.embedded}` : ""}`}>
    {!embedded && <div className={styles.topline}><a href={path("")}>← Back to Stride</a><span>Stride field guide / current build</span></div>}
    <section className={styles.hero} aria-labelledby="trail-title"><div className={styles.heroCopy}><span className={styles.eyebrow}>A guide to your own pace</span><h1 id="trail-title">There is more than one way <em>up the mountain.</em></h1><p>Choose a path, try the feature and return when your question changes. Each stop leads to something Stride supports today.</p><a className={styles.heroLink} href="#choose-path">Choose your path <ArrowRight size={18}/></a></div><div className={styles.heroAside}><span>01 / 04</span><p>No perfect pace required.<br/>Just a clear next move.</p></div></section>

    <section className={styles.bucksSpotlight} aria-labelledby="bucks-spotlight-title"><div className={styles.bucksFigure}><BucksMascot/></div><div><span className={styles.eyebrow}>Meet Bucks · your private sidekick</span><h2 id="bucks-spotlight-title">Bring a question. Leave with a clearer one.</h2><p>Bucks uses saved Stride context to explain goals, habits and self-reported holdings. It shows missing information and offers related prompts as you talk. Start with your profile, then keep the conversation in your account.</p><a href={path("#bucks")}>Ask Bucks <ArrowRight size={18}/></a></div></section>

    <section className={styles.mapSection} id="choose-path" aria-labelledby="choose-title"><div className={styles.sectionHead}><span className={styles.eyebrow}>Choose your route</span><h2 id="choose-title">Where are you today?</h2><p>Switch routes whenever you like. The guide does not change or save your Stride data.</p></div><div className={styles.routeTabs} aria-label="Choose a Stride journey">{routes.map((item,index)=><a key={item.id} href={embedded?"#choose-path":`${appBase}/guide/?route=${item.id}#choose-path`} className={index===routeIndex?styles.selected:""} aria-current={index===routeIndex?"true":undefined} onClick={event=>{event.preventDefault();selectRoute(index);if(!embedded)window.history.replaceState(null,"",`?route=${item.id}#choose-path`);}}><item.icon size={19} aria-hidden="true"/><span>{item.label}</span><ArrowRight size={16} aria-hidden="true"/></a>)}</div>
      <div className={styles.mapLayout}><div className={styles.scene} style={{backgroundImage:`url('${appBase}/stride-guide-mountains.jpg')`}} role="group" aria-label="Mountain trail checkpoints"><div className={styles.sceneCaption}><span>THE STRIDE TRAIL</span><strong>{route.label}</strong></div><svg className={styles.routeLine} viewBox="0 0 1000 660" preserveAspectRatio="none" aria-hidden="true"><path d="M30 604 C144 520 195 517 310 505 S542 480 566 403 S491 359 660 344 S831 315 806 242 S886 191 921 129"/></svg>{route.stops.map((item,index)=><button type="button" key={item.title} className={`${styles.marker} ${styles[`marker${index}`]} ${index===stopIndex?styles.activeMarker:""}`} aria-label={`Stop ${index+1}: ${item.title}`} aria-current={index===stopIndex?"step":undefined} onClick={()=>setStopIndex(index)}>{index+1}</button>)}<span className={styles.summit} aria-hidden="true"><Flag size={15}/> Your next step</span></div><article className={styles.stopCard} aria-live="polite"><div className={styles.stopMeta}><span>{route.label}</span><span>Stop {stopIndex+1} of {route.stops.length}</span></div><div className={styles.stopProgress} aria-hidden="true"><i style={{width:`${((stopIndex+1)/route.stops.length)*100}%`}}/></div><span className={styles.stopNumber}>0{stopIndex+1}</span><h3>{stop.title}</h3><p>{stop.copy}</p><a className={styles.action} href={path(stop.href)}>{stop.action}<ArrowRight size={18}/></a><div className={styles.stopNav}><button type="button" onClick={()=>setStopIndex(Math.max(0,stopIndex-1))} disabled={stopIndex===0}>← Previous</button><button type="button" onClick={()=>setStopIndex((stopIndex+1)%route.stops.length)}>{stopIndex===route.stops.length-1?"Start again ↻":"Next stop →"}</button></div></article></div>
    </section>

    <section className={styles.featureSection} aria-labelledby="feature-title"><div className={styles.sectionHead}><span className={styles.eyebrow}>What you can use now</span><h2 id="feature-title">The whole trail, at a glance.</h2><p>Every feature below has a real destination in the current Stride build.</p></div><div className={styles.featureGrid}>{features.map(item=><a key={item.title} href={path(item.href)}><item.icon size={22} aria-hidden="true"/><span>{item.where}</span><h3>{item.title}</h3><p>{item.copy}</p><strong>Open feature <ArrowRight size={16}/></strong></a>)}</div></section>
    <section className={styles.close}><BookOpen size={25} aria-hidden="true"/><span className={styles.eyebrow}>The view from here</span><h2>Your path can change.<br/>Your progress still counts.</h2><p>Keep the goal honest, confirm your holdings and use Bucks to explain the next question. Stride does not verify statements, place investments or promise returns.</p><a href={path("")}>Open Stride <ArrowRight size={18}/></a></section>
  </section>;
}
