import type { Metadata } from "next";
import StrideTrail from "../../components/stride-trail";

export const metadata: Metadata = {
  title: "Find your path | Stride guide",
  description: "Three practical routes through Stride: start a goal, understand saved holdings, or find your footing after a difficult month.",
  alternates: { canonical: "/stride/guide/" },
};

export default function GuidePage() {
  return <main id="main-content" tabIndex={-1}><StrideTrail /></main>;
}
