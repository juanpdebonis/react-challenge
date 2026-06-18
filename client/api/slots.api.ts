import type { Slot, SlotsResponse } from "../types";
import { ApiClientError, parseApiResponse } from "./http";

export async function fetchSlots(): Promise<Slot[]> {
  const response = await fetch("/api/slots");
  const data = await parseApiResponse<SlotsResponse>(response);
  if (!Array.isArray(data.slots)) {
    throw new ApiClientError(
      "The slots API returned an unexpected response. Check the /api routing configuration.",
    );
  }

  return data.slots;
}
