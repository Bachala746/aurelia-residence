export interface BookingInput {
  fullName: string;
  email: string;
  phone: string;
  preferredDate: string;
  preferredTimeSlot: string;
  message: string;
  residenceInterest: string;
}

export type BookingValidationResult =
  | { valid: true; data: BookingInput }
  | { valid: false; message: string; errors: Record<string, string> };

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export const ALLOWED_TIME_SLOTS = [
  "10:00 AM – 11:30 AM",
  "12:00 PM – 1:30 PM",
  "3:00 PM – 4:30 PM",
  "5:00 PM – 6:30 PM",
] as const;

function sanitizeString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function validateBookingPayload(
  payload: unknown
): BookingValidationResult {
  if (!payload || typeof payload !== "object") {
    return {
      valid: false,
      message: "Request body must be a valid JSON object.",
      errors: { form: "Invalid request payload." },
    };
  }

  const raw = payload as Record<string, unknown>;
  const fullName = sanitizeString(raw.fullName);
  const email = sanitizeString(raw.email).toLowerCase();
  const phone = sanitizeString(raw.phone);
  const preferredDate = sanitizeString(raw.preferredDate);
  const preferredTimeSlot =
    sanitizeString(raw.preferredTimeSlot) || ALLOWED_TIME_SLOTS[0];
  const message = sanitizeString(raw.message);
  const residenceInterest =
    sanitizeString(raw.residenceInterest) || "Aurelia Residences — General Inquiry";

  const errors: Record<string, string> = {};

  if (fullName.length < 2 || fullName.length > 120) {
    errors.fullName = "Please enter your full name (2–120 characters).";
  }

  if (!email || !EMAIL_REGEX.test(email) || email.length > 180) {
    errors.email = "Please provide a valid email address.";
  }

  const phoneDigits = phone.replace(/\D/g, "");
  if (phoneDigits.length < 7 || phoneDigits.length > 15) {
    errors.phone = "Please provide a valid phone number (7–15 digits).";
  }

  if (!DATE_REGEX.test(preferredDate)) {
    errors.preferredDate = "Please select a valid preferred visit date (YYYY-MM-DD).";
  } else {
    const [year, month, day] = preferredDate.split("-").map(Number);
    const parsed = new Date(Date.UTC(year, month - 1, day));
    const now = new Date();
    const todayUtc = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
    );
    if (
      Number.isNaN(parsed.getTime()) ||
      parsed.getUTCFullYear() !== year ||
      parsed.getUTCMonth() !== month - 1 ||
      parsed.getUTCDate() !== day
    ) {
      errors.preferredDate = "Preferred visit date is not a valid calendar date.";
    } else if (parsed.getTime() < todayUtc.getTime()) {
      errors.preferredDate = "Preferred visit date cannot be in the past.";
    }
  }

  if (message.length > 1500) {
    errors.message = "Message must be 1,500 characters or fewer.";
  }

  if (Object.keys(errors).length > 0) {
    const firstError = Object.values(errors)[0];
    return {
      valid: false,
      message: firstError,
      errors,
    };
  }

  return {
    valid: true,
    data: {
      fullName,
      email,
      phone,
      preferredDate,
      preferredTimeSlot,
      message,
      residenceInterest,
    },
  };
}
