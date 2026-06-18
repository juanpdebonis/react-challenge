import type { Request, Response } from "express";
import { listAvailableSlots } from "../services/slots.service";

export async function getSlots(_req: Request, res: Response) {
  res.json(await listAvailableSlots());
}
