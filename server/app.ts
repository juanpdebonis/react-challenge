import express from "express";
import { bookingsRouter } from "./routes/bookings.routes";
import { slotsRouter } from "./routes/slots.routes";
import { registerClientStatic } from "./static/client-static";

export const app = express();

app.use(express.json());
app.use("/api/slots", slotsRouter);
app.use("/api/bookings", bookingsRouter);
registerClientStatic(app);
