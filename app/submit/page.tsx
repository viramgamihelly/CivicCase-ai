"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { FileUp, Mic } from "lucide-react";
import { PublicNavbar } from "@/components/layout";
import { Alert } from "@/components/ui";
import { createCase } from "@/lib/api/cases";
import { Category } from "@/lib/types";
const cats: Category[] = [
  "Alleged corruption",
  "Public-service failure",
  "Police misconduct",
  "Identity document issue",
  "Discrimination",
  "Workplace exploitation",
  "Environmental complaint",
  "General information request",
];
const schema = z.object({
  title: z.string().optional(),
  description: z
    .string()
    .min(20, "Please describe what happened in at least 20 characters."),
  category: z.string().optional(),
  location: z.string().min(2, "Please tell us where this happened."),
  incidentDate: z.string().optional(),
  department: z.string().optional(),
  peopleAffected: z.string().optional(),
  anonymous: z.boolean(),
  contact: z.string().optional(),
  consent: z
    .boolean()
    .refine(Boolean, "Please confirm that you understand the privacy notice."),
});
type Values = z.infer<typeof schema>;
export default function Submit() {
  const router = useRouter(),
    [step, setStep] = useState(1),
    [busy, setBusy] = useState(false);
  const f = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { anonymous: true, consent: false },
  });
  const desc = f.watch("description") || "";
  const check: Record<number, (keyof Values)[]> = {
    1: ["description"],
    2: ["location"],
    3: ["consent"],
    4: [],
  };
  async function next() {
    if (await f.trigger(check[step])) setStep(step + 1);
  }
  async function send(v: Values) {
    setBusy(true);
    const c = await createCase({
      ...v,
      category: v.category as Category | undefined,
    });
    console.log("CASE CREATED:",c);
    router.push(`/cases/${c.case_id}/processing`);
  }
  return (
    <>
      <PublicNavbar />
      <main className="shell max-w-3xl py-10">
        <p className="eyebrow">Citizen intake</p>
        <h1 className="mt-2 text-3xl font-bold">Submit a complaint</h1>
        <p className="mt-2">
          Share only what you feel safe sharing. You do not need to know the
          legal category.
        </p>
        <div className="mt-7 flex gap-2">
          {["What happened", "Context", "Privacy", "Review"].map((x, i) => (
            <div className="flex-1" key={x}>
              <div
                className={`h-1 rounded ${i < step ? "bg-teal" : "bg-slate-200"}`}
              />
              <p className="mt-2 text-xs">
                {i + 1}. {x}
              </p>
            </div>
          ))}
        </div>
        <form onSubmit={f.handleSubmit(send)} className="card mt-7">
          {step === 1 && (
            <>
              <h2 className="text-xl font-bold">Tell us what happened</h2>
              <label className="label mt-5">Complaint title (optional)</label>
              <input
                className="field"
                {...f.register("title")}
                placeholder="A short description"
              />
              <label className="label mt-5">Describe your experience</label>
              <textarea
                className="field min-h-44"
                {...f.register("description")}
                placeholder="What happened, when, and what impact did it have?"
              />
              <div className="mt-2 flex justify-between text-xs">
                <span className="text-red-600">
                  {f.formState.errors.description?.message}
                </span>
                <span>{desc.length} characters</span>
              </div>
              <button type="button" className="btn-secondary mt-4">
                <Mic size={17} /> Use voice input (coming soon)
              </button>
              <p className="mt-4 text-xs text-slate-500">
                Examples: “My service request has been ignored for weeks.” · “I
                was asked for an unofficial payment.”
              </p>
            </>
          )}
          {step === 2 && (
            <>
              <h2 className="text-xl font-bold">Add context</h2>
              <label className="label mt-5">
                What kind of issue is this? (optional)
              </label>
              <select className="field" {...f.register("category")}>
                <option value="">I&apos;m not sure</option>
                {cats.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
              <label className="label mt-4">Location</label>
              <input
                className="field"
                {...f.register("location")}
                placeholder="Neighbourhood, ward, or city"
              />
              <p className="text-xs text-red-600">
                {f.formState.errors.location?.message}
              </p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <input
                  type="date"
                  className="field"
                  {...f.register("incidentDate")}
                />
                <input
                  className="field"
                  {...f.register("peopleAffected")}
                  placeholder="People affected"
                />
              </div>
              <label className="label mt-4">Office involved (optional)</label>
              <input
                className="field"
                {...f.register("department")}
                placeholder="If you know it"
              />
              <div className="mt-5 rounded-xl border border-dashed p-5 text-center text-sm">
                <FileUp className="mx-auto mb-2 text-teal" />
                Attachment upload area (mock only)
                <p className="mt-2 text-xs">
                  example-photo.jpg · appointment-note.pdf
                </p>
              </div>
            </>
          )}
          {step === 3 && (
            <>
              <h2 className="text-xl font-bold">Privacy and contact</h2>
              <label className="mt-5 flex gap-3 rounded-xl bg-slate-50 p-4">
                <input type="checkbox" {...f.register("anonymous")} />
                <span>
                  <b>Submit anonymously</b>
                  <br />
                  We will not show a name on your case.
                </span>
              </label>
              <label className="label mt-5">Email or phone (optional)</label>
              <input
                className="field"
                {...f.register("contact")}
                placeholder="Only if you would like updates"
              />
              <label className="mt-5 flex gap-3 text-sm">
                <input type="checkbox" {...f.register("consent")} />
                <span>
                  I understand the privacy notice and that this service provides
                  administrative guidance.
                </span>
              </label>
              <p className="text-xs text-red-600">
                {f.formState.errors.consent?.message}
              </p>
              <Alert>
                <b>Urgent danger?</b> Contact your local emergency service. Do
                not wait for a case response.
              </Alert>
            </>
          )}
          {step === 4 && (
            <>
              <h2 className="text-xl font-bold">Review your report</h2>
              {[
                ["Title", f.watch("title") || "Not provided"],
                ["Description", desc],
                ["Category", f.watch("category") || "Not specified"],
                ["Location", f.watch("location")],
                [
                  "Privacy",
                  f.watch("anonymous")
                    ? "Anonymous"
                    : "Contact details provided",
                ],
              ].map(([a, b]) => (
                <div
                  className="mt-4 rounded-lg bg-slate-50 p-3 text-sm"
                  key={a}
                >
                  <b>{a}</b>
                  <p>{b}</p>
                </div>
              ))}
            </>
          )}
          <div className="mt-7 flex justify-between border-t pt-5">
            {step > 1 ? (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setStep(step - 1)}
              >
                Back
              </button>
            ) : (
              <span />
            )}
            {step < 4 ? (
              <button type="button" className="btn-primary" onClick={next}>
                Continue
              </button>
            ) : (
              <button disabled={busy} className="btn-primary">
                {busy ? "Creating case…" : "Submit complaint"}
              </button>
            )}
          </div>
        </form>
      </main>
    </>
  );
}
