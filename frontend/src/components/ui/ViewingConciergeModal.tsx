"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import {
  AlertCircle,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Send,
  X,
} from "lucide-react";
import { PROJECT_INFO } from "@/data/residence-overview";

interface ViewingConciergeModalProps {
  open: boolean;
  onClose: () => void;
  selectedResidence?: string | null;
}

const TIME_SLOTS = [
  "10:00 AM – 11:30 AM",
  "12:00 PM – 1:30 PM",
  "3:00 PM – 4:30 PM",
  "5:00 PM – 6:30 PM",
] as const;

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  (process.env.NODE_ENV === "development" ? "http://localhost:4000" : "")
).replace(/\/+$/, "");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const subscribeNoop = () => () => {};

function getTodayIsoLocal(): string {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, "0");
  const dd = String(today.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function ViewingConciergeModal({
  open,
  onClose,
  selectedResidence,
}: ViewingConciergeModalProps) {
  const [preferredWing, setPreferredWing] = useState("Aurelia North (Tower I)");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [preferredTimeSlot, setPreferredTimeSlot] = useState<string>(
    TIME_SLOTS[0]
  );
  const [message, setMessage] = useState("");
  const minDate = useSyncExternalStore(
    subscribeNoop,
    getTodayIsoLocal,
    () => ""
  );

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingResult, setBookingResult] = useState<{
    bookingId: string;
    message: string;
    email: string;
  } | null>(null);
  const [copiedKey, setCopiedKey] = useState<"phone" | "email" | null>(null);

  const submittingLockRef = useRef(false);

  if (!open) return null;

  const copyValue = async (key: "phone" | "email", value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // Ignore if clipboard permission unavailable
    }
  };

  const validateClientForm = (): Record<string, string> => {
    const errors: Record<string, string> = {};
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    const phoneDigits = phone.replace(/\D/g, "");

    if (trimmedName.length < 2 || trimmedName.length > 120) {
      errors.fullName = "Please enter your full name (at least 2 characters).";
    }
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = "Please enter a valid email address.";
    }
    if (phoneDigits.length < 7 || phoneDigits.length > 15) {
      errors.phone = "Please enter a valid phone number (7–15 digits).";
    }
    if (!preferredDate) {
      errors.preferredDate = "Please select a preferred visit date.";
    } else if (minDate && preferredDate < minDate) {
      errors.preferredDate = "Preferred visit date cannot be in the past.";
    }
    if (message.trim().length > 1500) {
      errors.message = "Message must be 1,500 characters or fewer.";
    }

    return errors;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submittingLockRef.current || isSubmitting) return;

    setSubmitError(null);
    const clientErrors = validateClientForm();
    setFieldErrors(clientErrors);
    if (Object.keys(clientErrors).length > 0) return;

    if (!API_BASE_URL) {
      setSubmitError(
        "Booking service URL is not configured (NEXT_PUBLIC_API_URL). Please configure the backend API URL in your deployment settings."
      );
      return;
    }

    submittingLockRef.current = true;
    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          preferredDate,
          preferredTimeSlot,
          message: message.trim(),
          residenceInterest: selectedResidence || preferredWing,
        }),
      });

      const payload = (await response.json().catch(() => null)) as {
        success?: boolean;
        bookingId?: string;
        message?: string;
        errors?: Record<string, string>;
      } | null;

      if (!response.ok || !payload?.success || !payload.bookingId) {
        if (payload?.errors) {
          setFieldErrors(payload.errors);
        }
        setSubmitError(
          payload?.message ||
            "Unable to complete your booking request. Please review your details and try again."
        );
        return;
      }

      setBookingResult({
        bookingId: payload.bookingId,
        message: payload.message || "Your private viewing request is confirmed.",
        email: email.trim(),
      });
    } catch {
      setSubmitError(
        `Unable to reach the booking server (${API_BASE_URL}). Please ensure the Bun + Elysia backend is running and try again.`
      );
    } finally {
      submittingLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleResetForm = () => {
    setBookingResult(null);
    setSubmitError(null);
    setFieldErrors({});
    setFullName("");
    setEmail("");
    setPhone("");
    setPreferredDate("");
    setPreferredTimeSlot(TIME_SLOTS[0]);
    setMessage("");
  };

  const handleClose = () => {
    if (bookingResult) {
      handleResetForm();
    } else {
      setSubmitError(null);
    }
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="concierge-modal-title"
      className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-[#050507]/85 p-4 backdrop-blur-md"
    >
      <div className="relative my-auto max-h-[92vh] w-full max-w-xl overflow-y-auto border border-[#C9A96E]/35 bg-[#101013] p-6 shadow-2xl sm:p-8">
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close private viewing dialog"
          className="absolute right-4 top-4 inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-white/10 text-[#A69E91] transition-colors hover:border-[#C9A96E]/50 hover:text-[#F6F2EA]"
        >
          <X className="h-4 w-4" />
        </button>

        <p className="text-[10px] uppercase tracking-[0.32em] text-[#C9A96E]">
          Private Sales Gallery · Lavelle Road
        </p>
        <h3
          id="concierge-modal-title"
          className="mt-2 font-serif text-3xl font-light text-[#F6F2EA]"
        >
          Book a Private Viewing
        </h3>

        {bookingResult ? (
          <div className="mt-6 space-y-5">
            <div className="border border-emerald-400/40 bg-emerald-500/10 p-5">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-300">
                    Viewing Request Confirmed · {bookingResult.bookingId}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#EAE4D7]">
                    {bookingResult.message}
                  </p>
                  <p className="mt-2 text-xs text-[#A69E91]">
                    Confirmation sent to{" "}
                    <span className="text-[#F6F2EA]">{bookingResult.email}</span>{" "}
                    and our private concierge desk.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={handleResetForm}
                className="inline-flex flex-1 cursor-pointer items-center justify-center border border-[#C9A96E]/45 px-5 py-3 text-xs uppercase tracking-[0.2em] text-[#DFC18A] transition-colors hover:bg-[#C9A96E]/15"
              >
                Book Another Viewing
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="inline-flex flex-1 cursor-pointer items-center justify-center bg-[#C9A96E] px-5 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#09090B] transition-colors hover:bg-[#DFC18A]"
              >
                Return to Residences
              </button>
            </div>
          </div>
        ) : (
          <>
            <p className="mt-2 text-sm leading-relaxed text-[#A69E91]">
              {selectedResidence ? (
                <>
                  Scheduling a private appointment for{" "}
                  <span className="text-[#DFC18A]">{selectedResidence}</span>.
                </>
              ) : (
                "Complete your details below and our Bangalore private concierge will confirm your tour via email."
              )}
            </p>

            <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
              {!selectedResidence && (
                <div>
                  <span className="block text-[10px] uppercase tracking-[0.24em] text-[#C9A96E]">
                    Tower Preference
                  </span>
                  <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {[
                      "Aurelia North (Tower I)",
                      "Aurelia South (Tower II)",
                    ].map((wing) => (
                      <button
                        key={wing}
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => setPreferredWing(wing)}
                        className={`cursor-pointer border px-3.5 py-2.5 text-left text-xs transition-colors ${
                          preferredWing === wing
                            ? "border-[#C9A96E] bg-[#C9A96E]/12 text-[#F6F2EA]"
                            : "border-white/10 bg-[#16161A] text-[#A69E91] hover:border-white/25"
                        }`}
                      >
                        {wing}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="booking-full-name"
                    className="block text-[10px] uppercase tracking-[0.24em] text-[#C9A96E]"
                  >
                    Full Name <span className="text-amber-400">*</span>
                  </label>
                  <input
                    id="booking-full-name"
                    type="text"
                    required
                    disabled={isSubmitting}
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (fieldErrors.fullName) {
                        setFieldErrors((p) => ({ ...p, fullName: "" }));
                      }
                    }}
                    placeholder="e.g. Aarav Mehta"
                    className="mt-1.5 w-full border border-white/15 bg-[#16161A] px-3.5 py-2.5 text-sm text-[#F6F2EA] placeholder:text-[#6A645B] outline-none transition-colors focus:border-[#C9A96E] disabled:opacity-60"
                  />
                  {fieldErrors.fullName && (
                    <p className="mt-1 text-[11px] text-rose-400">
                      {fieldErrors.fullName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="booking-email"
                    className="block text-[10px] uppercase tracking-[0.24em] text-[#C9A96E]"
                  >
                    Email Address <span className="text-amber-400">*</span>
                  </label>
                  <input
                    id="booking-email"
                    type="email"
                    required
                    disabled={isSubmitting}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (fieldErrors.email) {
                        setFieldErrors((p) => ({ ...p, email: "" }));
                      }
                    }}
                    placeholder="name@example.com"
                    className="mt-1.5 w-full border border-white/15 bg-[#16161A] px-3.5 py-2.5 text-sm text-[#F6F2EA] placeholder:text-[#6A645B] outline-none transition-colors focus:border-[#C9A96E] disabled:opacity-60"
                  />
                  {fieldErrors.email && (
                    <p className="mt-1 text-[11px] text-rose-400">
                      {fieldErrors.email}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="booking-phone"
                    className="block text-[10px] uppercase tracking-[0.24em] text-[#C9A96E]"
                  >
                    Phone Number <span className="text-amber-400">*</span>
                  </label>
                  <input
                    id="booking-phone"
                    type="tel"
                    required
                    disabled={isSubmitting}
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (fieldErrors.phone) {
                        setFieldErrors((p) => ({ ...p, phone: "" }));
                      }
                    }}
                    placeholder="+91 98765 43210"
                    className="mt-1.5 w-full border border-white/15 bg-[#16161A] px-3.5 py-2.5 text-sm text-[#F6F2EA] placeholder:text-[#6A645B] outline-none transition-colors focus:border-[#C9A96E] disabled:opacity-60"
                  />
                  {fieldErrors.phone && (
                    <p className="mt-1 text-[11px] text-rose-400">
                      {fieldErrors.phone}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="booking-visit-date"
                    className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.24em] text-[#C9A96E]"
                  >
                    <Calendar className="h-3 w-3" />
                    Preferred Visit Date <span className="text-amber-400">*</span>
                  </label>
                  <input
                    id="booking-visit-date"
                    type="date"
                    required
                    min={minDate || undefined}
                    disabled={isSubmitting}
                    value={preferredDate}
                    onChange={(e) => {
                      setPreferredDate(e.target.value);
                      if (fieldErrors.preferredDate) {
                        setFieldErrors((p) => ({ ...p, preferredDate: "" }));
                      }
                    }}
                    className="mt-1.5 w-full border border-white/15 bg-[#16161A] px-3.5 py-2.5 text-sm text-[#F6F2EA] outline-none transition-colors focus:border-[#C9A96E] disabled:opacity-60"
                  />
                  {fieldErrors.preferredDate && (
                    <p className="mt-1 text-[11px] text-rose-400">
                      {fieldErrors.preferredDate}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="booking-time-slot"
                  className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.24em] text-[#C9A96E]"
                >
                  <Clock className="h-3 w-3" />
                  Preferred Time Slot
                </label>
                <select
                  id="booking-time-slot"
                  disabled={isSubmitting}
                  value={preferredTimeSlot}
                  onChange={(e) => setPreferredTimeSlot(e.target.value)}
                  className="mt-1.5 w-full border border-white/15 bg-[#16161A] px-3.5 py-2.5 text-sm text-[#F6F2EA] outline-none transition-colors focus:border-[#C9A96E] disabled:opacity-60"
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot} IST
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="booking-message"
                  className="block text-[10px] uppercase tracking-[0.24em] text-[#C9A96E]"
                >
                  Message (Optional)
                </label>
                <textarea
                  id="booking-message"
                  rows={3}
                  disabled={isSubmitting}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (fieldErrors.message) {
                      setFieldErrors((p) => ({ ...p, message: "" }));
                    }
                  }}
                  placeholder="Share any preferred floor height, residence typology, or consultation requests..."
                  className="mt-1.5 w-full resize-none border border-white/15 bg-[#16161A] px-3.5 py-2.5 text-sm text-[#F6F2EA] placeholder:text-[#6A645B] outline-none transition-colors focus:border-[#C9A96E] disabled:opacity-60"
                />
                {fieldErrors.message && (
                  <p className="mt-1 text-[11px] text-rose-400">
                    {fieldErrors.message}
                  </p>
                )}
              </div>

              {submitError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 border border-rose-500/40 bg-rose-500/10 p-3.5 text-xs leading-relaxed text-rose-200"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                  <span>{submitError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 bg-[#C9A96E] px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.22em] text-[#09090B] transition-colors hover:bg-[#DFC18A] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Confirming Private Viewing...
                  </>
                ) : (
                  <>
                    <Send className="h-3.5 w-3.5" />
                    Confirm Private Viewing
                  </>
                )}
              </button>
            </form>
          </>
        )}

        {/* Direct Gallery Contact Strip */}
        <div className="mt-6 space-y-2 border-t border-white/10 pt-4 text-xs text-[#A69E91]">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2">
              <Phone className="h-3.5 w-3.5 text-[#C9A96E]" />
              {PROJECT_INFO.phone}
            </span>
            <button
              type="button"
              onClick={() => copyValue("phone", PROJECT_INFO.phone)}
              className="inline-flex cursor-pointer items-center gap-1 text-[10px] uppercase tracking-[0.2em] text-[#C9A96E] hover:underline"
            >
              {copiedKey === "phone" ? (
                <>
                  <Check className="h-3 w-3" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  Copy
                </>
              )}
            </button>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2">
              <Mail className="h-3.5 w-3.5 text-[#C9A96E]" />
              {PROJECT_INFO.email}
            </span>
            <button
              type="button"
              onClick={() => copyValue("email", PROJECT_INFO.email)}
              className="inline-flex cursor-pointer items-center gap-1 text-[10px] uppercase tracking-[0.2em] text-[#C9A96E] hover:underline"
            >
              {copiedKey === "email" ? (
                <>
                  <Check className="h-3 w-3" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  Copy
                </>
              )}
            </button>
          </div>
          <div className="flex items-start gap-2 pt-1">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C9A96E]" />
            <span>{PROJECT_INFO.address}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
