import type { Request, Response } from "express";
import { ApiError, invalidRequest, jsonError } from "../errors/api-error";
import {
  createBooking,
  getBooking,
} from "../services/bookings.service";
import { validateCreateBookingRequest } from "../validation/bookings.validation";

export async function postBooking(req: Request, res: Response) {
  const validation = validateCreateBookingRequest(req.body);
  if (!validation.ok) {
    return jsonError(res, invalidRequest(validation.error));
  }

  try {
    const booking = await createBooking(validation.value);
    return res.status(201).json(booking);
  } catch (error) {
    if (error instanceof ApiError) {
      return jsonError(res, error);
    }
    throw error;
  }
}

export async function getBookingById(req: Request, res: Response) {
  const booking = await getBooking(req.params.id);
  return booking ? res.json(booking) : res.status(404).end();
}
