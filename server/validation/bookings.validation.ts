import type { CreateBookingRequest } from "../../shared/types";

type ValidationResult =
  | { ok: true; value: CreateBookingRequest }
  | { ok: false; error: string };

export function validateCreateBookingRequest(body: unknown): ValidationResult {
  if (!isRecord(body)) {
    return { ok: false, error: "request body must be an object" };
  }

  if (typeof body.slotId !== "string" || body.slotId.trim() === "") {
    return { ok: false, error: "slotId is required and must be a non-empty string" };
  }

  if (typeof body.customerEmail !== "string" || body.customerEmail.trim() === "") {
    return { ok: false, error: "customerEmail is required and must be a non-empty string" };
  }

  if (body.customerName !== undefined && typeof body.customerName !== "string") {
    return { ok: false, error: "customerName must be a string when provided" };
  }

  if (body.customerPhone !== undefined && typeof body.customerPhone !== "string") {
    return { ok: false, error: "customerPhone must be a string when provided" };
  }

  return {
    ok: true,
    value: {
      slotId: body.slotId.trim(),
      customerEmail: body.customerEmail.trim(),
      customerName: body.customerName?.trim(),
      customerPhone: body.customerPhone?.trim(),
    },
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
