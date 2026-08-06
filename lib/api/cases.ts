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

export async function getCase(id: string): Promise<CaseRecord | null> {
  // console.log("getCase called with:", id);
  const response = await fetch(`${API}/cases/${id}`);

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

export async function getCases() {
  return [];
}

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
  return {
    total: 0,
    review: 0,
    high: 0,
    resolved: 0,
  };
}