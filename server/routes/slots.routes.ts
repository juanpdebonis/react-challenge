import { Router } from "express";
import { getSlots } from "../controllers/slots.controller";

export const slotsRouter = Router();

slotsRouter.get("/", getSlots);
