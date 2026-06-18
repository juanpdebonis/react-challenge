export const officeTimeZone =
  process.env.OFFICE_TIME_ZONE ?? "America/Argentina/Buenos_Aires";

export const mongoDbUri = process.env.MONGODB_URI;
export const mongoDbName = process.env.MONGODB_DB ?? "booking_widget";

export const emailProvider = process.env.EMAIL_PROVIDER ?? "console";
export const emailFrom = process.env.EMAIL_FROM ?? "appointments@example.com";
export const emailReplyTo = process.env.EMAIL_REPLY_TO ?? "office@example.com";

export function isMongoEnabled(): boolean {
  return typeof mongoDbUri === "string" && mongoDbUri.trim() !== "";
}
