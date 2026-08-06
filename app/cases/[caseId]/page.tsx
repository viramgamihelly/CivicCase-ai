"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { PublicNavbar } from "@/components/layout";
import { Alert } from "@/components/ui";
import { CaseDetails, CaseTimeline, StatusBadge } from "@/components/case-ui";
import { getCase, submitFeedback } from "@/lib/api/cases";
import { CaseRecord } from "@/lib/types";
export default function CasePage() {
  const { caseId } = useParams<{ caseId: string }>(),
    [item, setItem] = useState<CaseRecord | null>(null),
    [feedback, setFeedback] = useState(""),
    [sent, setSent] = useState(false);
  useEffect(() => {
    getCase(caseId).then(setItem);
  }, [caseId]);
  if (!item) return <main className="shell py-20">Loading case…</main>;
  return (
    <>
      <PublicNavbar />
      <main className="shell max-w-5xl py-10">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="eyebrow">Citizen case</p>
            <h1 className="mt-1 text-3xl font-bold">{item.case_id}</h1>
            <p className="mt-2 text-sm">
              Submitted {new Date(item.createdAt).toLocaleDateString()} ·{" "}
              {item.anonymous ? "Anonymous report" : "Contact details provided"}
            </p>
          </div>
          <StatusBadge status={item.status} />
        </div>
        <Alert>
          <strong>Important:</strong> CivicCase AI provides administrative
          guidance and triage support. It does not make legal findings or
          replace official authorities.
        </Alert>
        <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_280px]">
          <div>
            <CaseDetails caseItem={item} />
          </div>
          <aside className="space-y-5">
            <section className="card">
              <h2 className="font-bold">Case timeline</h2>
              <div className="mt-5">
                <CaseTimeline caseItem={item} />
              </div>
            </section>
            <section className="card">
              <h2 className="font-bold">Help improve this case</h2>
              <p className="mt-2 text-sm">
                Correct information or add a short update.
              </p>
              <textarea
                className="field mt-3 min-h-24"
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="Your feedback"
              />
              <button
                className="btn-primary mt-3 w-full"
                onClick={async () => {
                  await submitFeedback(item.case_id, feedback);
                  setSent(true);
                  setFeedback("");
                }}
              >
                Submit feedback
              </button>
              {sent && (
                <p className="mt-2 text-xs text-emerald-700">
                  Feedback saved to the mock case record.
                </p>
              )}
            </section>
          </aside>
        </div>
      </main>
    </>
  );
}
