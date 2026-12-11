import { Elysia } from "elysia";
import { cors } from "@elysiajs/cors";
import { validateBookingPayload } from "./validation";
import {
  SmtpConfigError,
  isSmtpConfigured,
  sendBookingEmails,
} from "./mailer";

const port = Number(process.env.PORT) || 4000;
const isProduction = process.env.NODE_ENV === "production";
const hostname = process.env.HOST || (isProduction ? "0.0.0.0" : undefined);

const configuredOrigins = (process.env.FRONTEND_URL || "")
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

const allowedOrigins =
  configuredOrigins.length > 0
    ? configuredOrigins
    : isProduction
      ? []
      : ["http://localhost:3000"];

if (isProduction && allowedOrigins.length === 0) {
  console.warn(
    "[Aurelia Backend] FRONTEND_URL is not set in production. Cross-origin browser requests will be blocked until FRONTEND_URL is configured."
  );
}

function generateBookingId(): string {
  const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `AUR-${rand}`;
}

export const app = new Elysia()
  .use(
    cors({
      origin: allowedOrigins.length > 0 ? allowedOrigins : false,
      methods: ["GET", "POST", "OPTIONS"],
      allowedHeaders: ["Content-Type"],
    })
  )
  .get("/health", () => ({
    status: "ok",
    service: "aurelia-residences-backend",
    runtime: typeof Bun !== "undefined" ? `bun-${Bun.version}` : "node",
    environment: isProduction ? "production" : "development",
    smtpConfigured: isSmtpConfigured(),
    allowedOrigins,
    timestamp: new Date().toISOString(),
  }))
  .post("/api/bookings", async ({ body, set }) => {
    const validation = validateBookingPayload(body);

    if (!validation.valid) {
      set.status = 400;
      return {
        success: false,
        message: validation.message,
        errors: validation.errors,
      };
    }

    const bookingId = generateBookingId();

    try {
      const dispatch = await sendBookingEmails(bookingId, validation.data);
      set.status = 201;
      return {
        success: true,
        bookingId,
        message:
          "Your private viewing request has been received. Confirmation emails have been dispatched.",
        emailDelivery: {
          ownerNotified: Boolean(dispatch.ownerMessageId),
          customerConfirmed: Boolean(dispatch.customerMessageId),
        },
      };
    } catch (error) {
      if (error instanceof SmtpConfigError) {
        set.status = 503;
        return {
          success: false,
          message: error.message,
        };
      }

      const detail =
        error instanceof Error ? error.message : "Unknown SMTP delivery error";
      console.error("[Aurelia Booking SMTP Error]", detail);

      const isAuthError =
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error as { code?: string }).code === "EAUTH";

      set.status = 502;
      return {
        success: false,
        message: isAuthError
          ? "Gmail SMTP authentication failed (535). Please verify SMTP_USER and your Google App Password in backend/.env."
          : "Unable to send booking confirmation email via Gmail SMTP. Please verify SMTP credentials or try again shortly.",
      };
    }
  });

if (import.meta.main) {
  app.listen(hostname ? { port, hostname } : port);
  console.log(
    `Aurelia Residences Elysia backend listening on ${hostname ?? "localhost"}:${port}`
  );
}
