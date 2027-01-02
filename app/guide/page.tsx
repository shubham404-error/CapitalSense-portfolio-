import type { Metadata } from "next";
import StrideTrail from "../../components/stride-trail";

export const metadata: Metadata = {
  title: "Find your path | Stride guide",
  description: "Four practical routes and a feature map for Stride: goals, habits, spending, CAS holdings, Bucks and account controls.",
  alternates: { canonical: "/stride/guide/" },
};

export default function GuidePage() {
  return <main id="main-content" tabIndex={-1}><StrideTrail /></main>;
}
