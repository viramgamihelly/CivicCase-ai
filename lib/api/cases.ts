import { AgentEvent, CaseInput, CaseRecord, Cluster } from "@/lib/types";

const API = process.env.NEXT_PUBLIC_API_BASE_URL!;
console.log("API =", API);

export async function createCase(
  input: CaseInput
): Promise<CaseRecord> {
  const response = await fetch(`${API}/cases`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      title: input.title,
      description: input.description,
      category: input.category,
      location: input.location,
      incident_date: input.incidentDate,
      department: input.department,
      people_affected: Number(input.peopleAffected ?? 1),
      anonymous: input.anonymous,
      contact: input.contact,
      attachments: [],
    }),
  });

  if (!response.ok) {
  const errorText = await response.text();
  console.error("Backend Error:", response.status, errorText);

  throw new Error(
    `Backend returned ${response.status}: ${errorText}`
  );
}

  const data = await response.json();

  console.log("Backend response:", data);

  return data;
}

export async function getCases(): Promise<CaseRecord[]> {
  const response = await fetch(`${API}/cases`, {
    method: "GET",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Unable to fetch cases");
  }

  return response.json();
}
export async function getCase(
  caseId: string
): Promise<CaseRecord | null> {
  const response = await fetch(`${API}/cases/${caseId}`, {
    method: "GET",
    cache: "no-store",
  });

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error("Unable to fetch case");
  }

  return response.json();
}
/*
Temporary placeholders.
We'll replace these in later phases.
*/

export async function getCaseEvents(
  caseId: string
): Promise<AgentEvent[]> {
  return [];
}

export async function resumeCase(
  id: string,
  decision: string
) {
  throw new Error("Not implemented yet");
}

export async function submitFeedback(
  id: string,
  feedback: string
) {
  throw new Error("Not implemented yet");
}

export async function getClusters(): Promise<Cluster[]> {
  return [];
}

export async function getDashboardStats() {
  const cases: CaseRecord[] = await getCases();

  return {
    total: cases.length,

    review: cases.filter(
      (item: CaseRecord) => item.status === "review_required"
    ).length,

    high: cases.filter(
      (item: CaseRecord) =>
        item.urgency === "high" ||
        item.urgency === "critical"
    ).length,

    resolved: cases.filter(
      (item: CaseRecord) =>
        item.status === "resolved" ||
        item.status === "closed"
    ).length,
  };
}