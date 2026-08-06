"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  BrainCircuit,
  CheckCircle2,
  ClipboardCheck,
  FileSearch,
  Route,
  ShieldAlert,
  Sparkles,
  UserRoundCheck,
} from "lucide-react";
import { PublicNavbar } from "@/components/layout";
import { getCase } from "@/lib/api/cases";
import { CaseRecord } from "@/lib/types";
const stages: [typeof ClipboardCheck, string, string][] = [
  [
    ClipboardCheck,
    "Complaint received",
    "Your report has been securely added to the case queue.",
  ],
  [
    FileSearch,
    "Information extracted",
    "Key details are organised for review.",
  ],
  [BrainCircuit, "Complaint classified", "A suggested category is prepared."],
  [
    ShieldAlert,
    "Urgency assessed",
    "Potential impact and safety signals are considered.",
  ],
  [
    Sparkles,
    "Similar cases checked",
    "Related reports are checked without exposing identities.",
  ],
  [Route, "Department recommended", "A suitable public office is identified."],
  [
    UserRoundCheck,
    "Human review",
    "Sensitive reports are paused for a person to assess.",
  ],
  [
    CheckCircle2,
    "Action plan prepared",
    "Clear next steps are prepared for you.",
  ],
];
export default function Processing() {
  const { caseId } = useParams<{ caseId: string }>(),
    [item, setItem] = useState<CaseRecord | null>(null),
    [active, setActive] = useState(0);
  useEffect(()=>{
  if(!caseId){
    console.error("Missing case ID");
    return;
  }

  getCase(caseId).then(setItem);

},[caseId]);
  useEffect(() => {
    if (!item) return;
    const t = setInterval(
      () => setActive((x) => (x < stages.length ? x + 1 : x)),
      850,
    );
    return () => clearInterval(t);
  }, [item]);
  const done = active >= stages.length;
  return (
    <>
      <PublicNavbar />
      <main className="shell max-w-3xl py-12">
        <p className="eyebrow">Case analysis</p>
        <h1 className="mt-2 text-3xl font-bold">
          We&apos;re preparing your case pathway.
        </h1>
        <p className="mt-2">
          {caseId} · Each step is shown so you can understand how your report is
          handled.
        </p>
        <div className="card mt-8">
          {stages.map(([I, t, d], i) => {
            const Icon = I as typeof ClipboardCheck;
            const status =
              i < active
                ? "completed"
                : i === active
                  ? "processing"
                  : "pending";
            const review =
              String(t) === "Human review" &&
              item?.status === "review_required";
            return (
              <div className="flex gap-4 py-4" key={String(t)}>
                <span
                  className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${status === "completed" ? "bg-emerald-100 text-emerald-700" : status === "processing" ? "bg-sky-100 text-sky-700" : "bg-slate-100 text-slate-400"}`}
                >
                  <Icon size={18} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-semibold text-navy">{t}</h2>
                    <span className="text-xs text-slate-500">
                      {review && status === "completed"
                        ? "review required"
                        : status}
                    </span>
                  </div>
                  <p className="text-sm text-slate-500">{d}</p>
                </div>
                {status === "completed" && (
                  <CheckCircle2 className="text-emerald-600" size={19} />
                )}
              </div>
            );
          })}
        </div>
        {done && (
          <div className="card mt-5 border-teal/30">
            <h2 className="font-bold">
              {item?.status === "review_required"
                ? "This case needs human review before further action"
                : "Case analysis complete"}
            </h2>
            <p className="mt-2 text-sm">
              You can now review the explanation, recommendations, and case
              timeline.
            </p>
            <Link className="btn-primary mt-4" href={`/cases/${caseId}`}>
              View case
            </Link>
          </div>
        )}
      </main>
    </>
  );
}
