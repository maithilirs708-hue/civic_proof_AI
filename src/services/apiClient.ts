const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") ??
  "http://localhost:4000/api";

interface ApiEnvelope<T> {
  data: T;
  message?: string;
  error?: {
    code: string;
    message: string;
  };
}

async function request<T>(
  path: string,
  init?: RequestInit
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...init?.headers,
      },
    });
  } catch {
    throw new Error(
      `Unable to reach the CivicProof API at ${API_BASE_URL}. Start the backend and try again.`
    );
  }

  const payload = (await response.json().catch(() => null)) as
    | ApiEnvelope<T>
    | null;
  if (!response.ok) {
    throw new Error(
      payload?.error?.message ??
        payload?.message ??
        `The CivicProof API returned HTTP ${response.status}.`
    );
  }
  if (!payload || !("data" in payload)) {
    throw new Error("The CivicProof API returned an invalid response.");
  }
  return payload.data;
}

export const apiClient = {
  health: () => request<{ status: string }>("/health"),
  listComplaints: (query = "") =>
    request<readonly import("@/types").Complaint[]>(`/complaints${query}`),
  getComplaint: (id: string) =>
    request<import("@/types").Complaint>(`/complaints/${id}`),
  getReference: (referenceId: string) =>
    request<import("@/types").Complaint>(
      `/complaints/reference/${encodeURIComponent(referenceId)}`
    ),
  createComplaint: (input: import("./contracts").CreateComplaintInput) =>
    request<import("@/types").Complaint>("/complaints", {
      method: "POST",
      body: JSON.stringify(input),
    }),
  updateComplaint: (
    id: string,
    input: import("./contracts").UpdateComplaintInput
  ) => {
    const { complaintId, ...body } = input;
    void complaintId;
    return request<import("@/types").Complaint>(`/complaints/${id}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    });
  },
  getAnalysis: (complaintId: string) =>
    request<import("@/types").AIAnalysisResult>(
      `/complaints/${complaintId}/analysis`
    ),
  reviewAnalysis: (
    analysisId: string,
    input: {
      reviewStatus: import("@/types").HumanReviewStatus;
      note?: string;
      officerCategoryOverrideId?: string | null;
      officerSeverityOverride?: import("@/types").AISeveritySuggestion | null;
    }
  ) =>
    request<import("@/types").AIAnalysisResult>(
      `/analyses/${analysisId}/review`,
      {
        method: "PATCH",
        body: JSON.stringify(input),
      }
    ),
  submitResolution: (
    complaintId: string,
    input: Omit<import("./contracts").SubmitResolutionInput, "complaintId">
  ) =>
    request<import("@/types").ResolutionEvidence>(
      `/complaints/${complaintId}/resolution`,
      {
        method: "POST",
        body: JSON.stringify(input),
      }
    ),
  verifyResolution: (
    complaintId: string,
    resolutionId: string,
    input: {
      action: "confirm" | "reopen";
      feedback?: string;
      supportingPhotoUrl?: string;
    }
  ) =>
    request<import("@/types").ResolutionEvidence>(
      `/complaints/${complaintId}/resolution/${resolutionId}/verification`,
      {
        method: "POST",
        body: JSON.stringify(input),
      }
    ),
  getResolution: (complaintId: string) =>
    request<import("@/types").ResolutionEvidence>(
      `/complaints/${complaintId}/resolution`
    ),
  getNotifications: () =>
    request<readonly import("@/types").DemoNotification[]>("/notifications"),
};
