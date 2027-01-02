"use client";

import { ArrowRight, Sparkles } from "lucide-react";
import BucksMascot from "./bucks-mascot";

export default function Bucks({
  onAction,
  compact = false,
}: {
  onAction: () => void;
  compact?: boolean;
}) {
  return (
    <section className={compact ? "bucks-card bucks-card-compact" : "bucks-card"}>
      <div className="bucks-copy">
        <span className="bucks-kicker">
          <Sparkles size={13} /> MEET BUCKS
        </span>
        <h2>Ask what your money picture means.</h2>
        <p>
          Bucks connects your saved goals, habits and holdings, explains what is known,
          and helps you find a useful question to take forward.
        </p>
        <button className="bucks-action" onClick={onAction}>
          Ask Bucks <ArrowRight size={16} />
        </button>
      </div>
      <div className="bucks-portrait" aria-hidden="true">
        <BucksMascot />
        <span>Bucks · your money sidekick</span>
      </div>
    </section>
  );
}
