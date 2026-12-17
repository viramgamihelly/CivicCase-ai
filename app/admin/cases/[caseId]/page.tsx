"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { AdminShell } from "@/components/layout";
import { Alert, Modal, Success } from "@/components/ui";
import { CaseDetails, StatusBadge } from "@/components/case-ui";
import { getCase, resumeCase } from "@/lib/api/cases";
import { CaseRecord } from "@/lib/types";
const actions = [
  "Approve recommendation",
  "Change department",
  "Request more information",
  "Mark as duplicate",
  "Reject AI classification",
  "Escalate for human handling",
];
export default function AdminCase() {
  const { case_id: caseId } = useParams<{ case_id: string }>(),
    [item, setItem] = useState<CaseRecord | null>(null),
    [action, setAction] = useState(""),
    [toast, setToast] = useState("");
  useEffect(() => {
    getCase(caseId).then(setItem);
  }, [caseId]);
  async function confirm() {
    if (!item) return;
    const updated = await resumeCase(item.case_id, action);
    setItem({ ...updated });
    setAction("");
    setToast(`${action} recorded successfully.`);
    setTimeout(() => setToast(""), 3500);
  }
  return (
    <AdminShell>
      <div className="p-5 md:p-8">
        {!item ? (
          "Loading case…"
        ) : (
          <>
            <div className="flex flex-wrap justify-between gap-4">
              <div>
                <p className="eyebrow">Moderator review</p>
                <h1 className="mt-1 text-3xl font-bold">{item.case_id}</h1>
              </div>
              <StatusBadge status={item.status} />
            </div>
            {toast && (
              <div className="mt-4">
                <Success>{toast}</Success>
              </div>
            )}
            <Alert>
              <strong>Privacy warning:</strong> Treat this report as sensitive.
              Do not copy personal details outside authorised review processes.
            </Alert>
            <div className="mt-5 grid gap-5 xl:grid-cols-[1fr_330px]">
              <div>
                <CaseDetails caseItem={item} />
                <section className="card mt-5">
                  <h2 className="font-bold">Original complaint</h2>
                  <p className="mt-3 whitespace-pre-wrap leading-7">
                    {item.description}
                  </p>
                </section>
                <section className="card mt-5">
                  <h2 className="font-bold">AI reasoning & confidence</h2>
                  <p className="mt-3 text-sm leading-6">
                    The system matched the reported issue to{" "}
                    <b>{item.category}</b>, assessed {item.urgency} urgency, and
                    recommended <b>{item.department}</b>. This is a
                    recommendation, not a finding.
                  </p>
                  <p className="mt-2 text-sm">
                    Confidence score:{" "}
                    <b title="A model estimate; verify against the original report.">
                      {Math.round(item.confidence * 100)}%
                    </b>
                  </p>
                </section>
              </div>
              <aside className="space-y-5">
                <section className="card">
                  <h2 className="font-bold">Moderator actions</h2>
                  <div className="mt-3 grid gap-2">
                    {actions.map((x) => (
                      <button
                        className="btn-secondary justify-start"
                        onClick={() => setAction(x)}
                        key={x}
                      >
                        {x}
                      </button>
                    ))}
                  </div>
                </section>
                <section className="card">
                  <h2 className="font-bold">Extracted information</h2>
                  {(
                    item.extracted || [
                      { entity: "Location", value: item.location },
                      { entity: "Category", value: item.category },
                    ]
                  ).map((x) => (
                    <p className="mt-3 text-sm" key={x.entity}>
                      <b>{x.entity}:</b> {x.value}
                    </p>
                  ))}
                </section>
                <section className="card">
                  <h2 className="font-bold">Risk flags</h2>
                  {item.riskFlags.length ? (
                    item.riskFlags.map((x) => (
                      <p className="mt-2 text-sm" key={x}>
                        • {x}
                      </p>
                    ))
                  ) : (
                    <p className="mt-2 text-sm">No elevated flags detected.</p>
                  )}
                </section>
                <section className="card">
                  <h2 className="font-bold">Audit log</h2>
                  {(item.auditLog || []).map((x) => (
                    <div className="mt-3 text-xs" key={x.at}>
                      <b>{x.action}</b>
                      <p>
                        {x.actor} · {new Date(x.at).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </section>
              </aside>
            </div>
            <Modal
              open={!!action}
              title="Confirm moderator action"
              onClose={() => setAction("")}
            >
              <p className="text-sm">
                Are you sure you want to <b>{action.toLowerCase()}</b>? This
                will be recorded in the audit log.
              </p>
              <div className="mt-6 flex justify-end gap-2">
                <button className="btn-secondary" onClick={() => setAction("")}>
                  Cancel
                </button>
                <button className="btn-primary" onClick={confirm}>
                  Confirm action
                </button>
              </div>
            </Modal>
          </>
        )}
      </div>
    </AdminShell>
  );
}
