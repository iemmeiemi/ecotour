import { auth } from "@/auth";

export const apiBaseUrl =
  process.env.ECOTOUR_API_URL ?? process.env.NEXT_PUBLIC_ECOTOUR_API_URL ?? "http://localhost:8080";

export const browserApiUrl = process.env.NEXT_PUBLIC_ECOTOUR_API_URL ?? "http://localhost:8080";

export type QrMissionSummary = {
  id: string;
  title: string;
  slug: string;
};

export type QrCodeResponse = {
  id: string;
  publicToken: string;
  payloadUrl: string;
  type: "LIMITED_USE" | "PERMANENT";
  status: "ACTIVE" | "INACTIVE";
  scanLimit: number | null;
  scanCount: number;
  expiresAt: string | null;
  source: "ADMIN" | "HOST";
  createdById: string;
  experienceId: string | null;
  missions: QrMissionSummary[];
  createdAt: string;
  updatedAt: string;
};

export type QrScanResponse = {
  result:
    | "SUCCESS"
    | "INVALID"
    | "EXPIRED"
    | "SCAN_LIMIT_REACHED"
    | "INACTIVE"
    | "MISSION_MISMATCH"
    | "PENDING_ADDITIONAL_VERIFICATION";
  qrCodeId: string | null;
  missions: QrMissionSummary[];
  verificationId: string | null;
  participationId: string | null;
  participationStatus: string | null;
  verificationRecorded: boolean;
  completionChanged: boolean;
  message: string;
};

export type MissionListItem = {
  id: string;
  title: string;
  slug: string;
};

export async function authedApi(path: string, init?: RequestInit): Promise<Response> {
  const session = await auth();
  if (!session?.accessToken) {
    throw new Error("Sign in required");
  }
  return fetch(`${apiBaseUrl}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session.accessToken}`,
      ...init?.headers,
    },
    cache: "no-store",
  });
}

export async function publicApi(path: string, init?: RequestInit): Promise<Response> {
  return fetch(`${apiBaseUrl}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
    cache: "no-store",
  });
}
