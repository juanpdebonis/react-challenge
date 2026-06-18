import type { Response } from "express";
import type { ApiErrorResponse } from "../../shared/types";

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: ApiErrorResponse["code"],
    message: string,
  ) {
    super(message);
  }
}

export function jsonError(res: Response, error: ApiError) {
  return res.status(error.status).json({
    code: error.code,
    error: error.message,
  } satisfies ApiErrorResponse);
}

export function invalidRequest(message: string) {
  return new ApiError(400, "INVALID_REQUEST", message);
}

export function slotNotFound() {
  return new ApiError(404, "SLOT_NOT_FOUND", "slot not found");
}

export function slotAlreadyBooked() {
  return new ApiError(409, "SLOT_ALREADY_BOOKED", "slot already booked");
}

export function slotInPast() {
  return new ApiError(400, "SLOT_IN_PAST", "slot is in the past");
}
