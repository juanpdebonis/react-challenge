import type { ApiErrorResponse } from "../types";

export class ApiClientError extends Error {
  constructor(
    message: string,
    public readonly code?: ApiErrorResponse["code"],
  ) {
    super(message);
  }
}

export async function parseApiResponse<T>(response: Response): Promise<T> {
  const data = await response.json().catch(() => undefined);

  if (!response.ok) {
    const error = data as Partial<ApiErrorResponse> | undefined;
    throw new ApiClientError(
      userMessageForError(response.status, error?.code, error?.error),
      error?.code,
    );
  }

  if (data === undefined) {
    throw new ApiClientError(
      "The API returned an unexpected response. Check that the backend is running and /api is routed correctly.",
    );
  }

  return data as T;
}

function userMessageForError(
  status: number,
  code?: ApiErrorResponse["code"],
  fallback = "Booking failed",
): string {
  if (status === 404 && !code) {
    return "The API endpoint was not found. Check that the backend server and /api proxy are configured.";
  }

  switch (code) {
    case "SLOT_ALREADY_BOOKED":
      return "That time was just booked. Please choose another slot.";
    case "SLOT_IN_PAST":
      return "That time is no longer available. Please choose a future slot.";
    case "SLOT_NOT_FOUND":
      return "That slot is no longer available. Please refresh and choose another time.";
    case "INVALID_REQUEST":
      return fallback;
    default:
      return fallback;
  }
}
