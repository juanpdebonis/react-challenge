import { Router } from "express";
import {
  getBookingById,
  postBooking,
} from "../controllers/bookings.controller";

export const bookingsRouter = Router();

bookingsRouter.post("/", postBooking);
bookingsRouter.get("/:id", getBookingById);
