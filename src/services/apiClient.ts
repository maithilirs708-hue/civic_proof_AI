const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") ??
  "/api";
export const SESSION_EXPIRED_EVENT = "civicproof:session-expired";

interface ApiEnvelope<T> {
  data: T;
  message?: string;
  error?: {
    code: string;
    message: string;
  };
}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code: string | null
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(
  path: string,
  init?: RequestInit
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      credentials: init?.credentials ?? "include",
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
    if (
      response.status === 401 &&
      !["/auth/login", "/auth/register", "/auth/me"].includes(path) &&
      typeof window !== "undefined"
    ) {
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
    }
    throw new ApiError(
      payload?.error?.message ?? payload?.message ?? `The CivicProof API returned HTTP ${response.status}.`,
      response.status,
      payload?.error?.code ?? null
    );
  }
  if (!payload || !("data" in payload)) {
    throw new Error("The CivicProof API returned an invalid response.");
  }
  return payload.data;
}

export const apiClient = {
  login: (email: string, password: string) =>
    request<{ user: AuthenticatedUser }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  register: (email: string, password: string) =>
    request<{ user: AuthenticatedUser }>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  logout: () =>
    request<{ loggedOut: boolean }>("/auth/logout", { method: "POST" }),
  me: () => request<{ user: AuthenticatedUser | null }>("/auth/me"),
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
  reverseGeocode: (lat: number, lng: number, lang: "en" | "kn" = "en") =>
    request<ReverseGeocodeResult>(
      `/location/reverse-geocode?lat=${encodeURIComponent(String(lat))}&lng=${encodeURIComponent(String(lng))}&lang=${encodeURIComponent(lang)}`
    ),
  searchPlaces: (q: string, lang: "en" | "kn" = "en") =>
    request<PlaceSearchResponse>(
      `/location/search?q=${encodeURIComponent(q)}&lang=${encodeURIComponent(lang)}`
    ),
  analyzeImage: (fileName: string) =>
    request<{
      provider: string | null;
      model: string | null;
      analysisUnavailable?: boolean;
      message?: string;
      detectedIssue: string | null;
      suggestedCategoryId: string | null;
      suggestedCategoryName: string | null;
      visibleDamageDescription: string | null;
      suggestedSeverity: string | null;
      publicSafetyRisks: string | null;
      recommendedServiceGroup: string | null;
      confidence: number | null;
      uncertainty: string | null;
      evidenceSummary: string;
      rawResponse: string;
      timingMs: { upload: number; inference: number; total: number } | null;
    }>("/uploads/analyze", {
      method: "POST",
      body: JSON.stringify({ fileName }),
    }),
};

export interface ReverseGeocodeResult {
  readonly address: string | null;
  readonly displayName: string | null;
  readonly nearestPlace: string | null;
  readonly matchDistanceMeters: number | null;
  readonly isApproximate: boolean;
  readonly locality: string | null;
  readonly city: string | null;
  readonly state: string | null;
  readonly country: string | null;
  readonly cached: boolean;
  readonly attribution: string;
}

export interface PlaceSearchResult {
  readonly id: string;
  readonly name: string;
  readonly displayName: string;
  readonly address: string;
  readonly lat: number;
  readonly lng: number;
  readonly category: string | null;
  readonly type: string | null;
  readonly source: "nominatim" | "photon";
}

export interface PlaceSearchResponse {
  readonly results: readonly PlaceSearchResult[];
  readonly cached: boolean;
  readonly attribution: string;
}

export interface AuthenticatedUser {
  readonly id: string;
  readonly email: string;
  readonly role: "Citizen" | "Officer";
}
