import nodemailer from "nodemailer";
import type { BookingInput } from "./validation";

export class SmtpConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SmtpConfigError";
  }
}

export interface EmailDispatchResult {
  ownerMessageId: string;
  customerMessageId: string;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function isPlaceholder(value: string | undefined): boolean {
  if (!value) return true;
  const trimmed = value.trim();
  return (
    trimmed.length === 0 ||
    trimmed.includes("your-gmail-address") ||
    trimmed.includes("your-16-char-gmail-app-password") ||
    trimmed.includes("owner-or-sales-desk")
  );
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isSmtpConfigured(): boolean {
  const smtpUser = process.env.SMTP_USER?.trim() ?? "";
  const smtpPass = (process.env.SMTP_PASS ?? "").replace(/\s+/g, "");
  const ownerEmail = process.env.OWNER_EMAIL?.trim() ?? "";

  return (
    !isPlaceholder(smtpUser) &&
    !isPlaceholder(smtpPass) &&
    !isPlaceholder(ownerEmail) &&
    EMAIL_REGEX.test(smtpUser) &&
    EMAIL_REGEX.test(ownerEmail)
  );
}

export async function sendBookingEmails(
  bookingId: string,
  booking: BookingInput
): Promise<EmailDispatchResult> {
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = (process.env.SMTP_PASS ?? "").replace(/\s+/g, "");
  const ownerEmail = process.env.OWNER_EMAIL?.trim();

  if (
    isPlaceholder(smtpUser) ||
    isPlaceholder(smtpPass) ||
    isPlaceholder(ownerEmail)
  ) {
    throw new SmtpConfigError(
      "Gmail SMTP is not configured. Set SMTP_USER, SMTP_PASS, and OWNER_EMAIL in backend/.env."
    );
  }

  if (!EMAIL_REGEX.test(smtpUser!) || !EMAIL_REGEX.test(ownerEmail!)) {
    throw new SmtpConfigError(
      "Invalid SMTP_USER or OWNER_EMAIL in backend/.env. Ensure both are complete email addresses including '@'."
    );
  }

  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 20000,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });

  // Verify SMTP handshake before attempting dispatch
  await transporter.verify();

  const safeName = escapeHtml(booking.fullName);
  const safeEmail = escapeHtml(booking.email);
  const safePhone = escapeHtml(booking.phone);
  const safeDate = escapeHtml(booking.preferredDate);
  const safeSlot = escapeHtml(booking.preferredTimeSlot);
  const safeInterest = escapeHtml(booking.residenceInterest);
  const safeMessage = booking.message
    ? escapeHtml(booking.message).replaceAll("\n", "<br />")
    : "<em>No additional notes provided.</em>";

  // 1. Project Owner Notification Email
  const ownerInfo = await transporter.sendMail({
    from: `"Aurelia Residences Concierge" <${smtpUser}>`,
    to: ownerEmail,
    replyTo: booking.email,
    subject: `[New Private Viewing] ${booking.fullName} — ${booking.preferredDate} (${bookingId})`,
    text: [
      `NEW PRIVATE VIEWING REQUEST — AURELIA RESIDENCES (${bookingId})`,
      `Full Name: ${booking.fullName}`,
      `Email: ${booking.email}`,
      `Phone: ${booking.phone}`,
      `Preferred Visit Date: ${booking.preferredDate}`,
      `Preferred Time Slot: ${booking.preferredTimeSlot}`,
      `Residence Interest: ${booking.residenceInterest}`,
      `Message: ${booking.message || "None"}`,
    ].join("\n"),
    html: `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; background:#09090b; color:#f6f2ea; padding:32px; max-width:620px; margin:0 auto; border:1px solid #c9a96e;">
        <p style="margin:0; font-size:11px; letter-spacing:3px; text-transform:uppercase; color:#c9a96e;">Aurelia Residences · Bangalore</p>
        <h2 style="margin:10px 0 4px; font-weight:400; font-size:24px; color:#f6f2ea;">New Private Viewing Request</h2>
        <p style="margin:0 0 24px; font-size:12px; color:#a69e91;">Reference: <strong style="color:#dfc18a;">${bookingId}</strong></p>
        <table style="width:100%; border-collapse:collapse; font-size:14px;">
          <tr><td style="padding:8px 0; color:#a69e91; width:165px;">Full Name</td><td style="padding:8px 0; color:#f6f2ea;">${safeName}</td></tr>
          <tr><td style="padding:8px 0; color:#a69e91;">Email Address</td><td style="padding:8px 0; color:#f6f2ea;">${safeEmail}</td></tr>
          <tr><td style="padding:8px 0; color:#a69e91;">Phone Number</td><td style="padding:8px 0; color:#f6f2ea;">${safePhone}</td></tr>
          <tr><td style="padding:8px 0; color:#a69e91;">Preferred Date</td><td style="padding:8px 0; color:#dfc18a;">${safeDate}</td></tr>
          <tr><td style="padding:8px 0; color:#a69e91;">Preferred Time Slot</td><td style="padding:8px 0; color:#f6f2ea;">${safeSlot}</td></tr>
          <tr><td style="padding:8px 0; color:#a69e91;">Residence Interest</td><td style="padding:8px 0; color:#f6f2ea;">${safeInterest}</td></tr>
        </table>
        <div style="margin-top:20px; padding:14px; background:#121216; border:1px solid #2a2722;">
          <p style="margin:0 0 6px; font-size:11px; letter-spacing:2px; text-transform:uppercase; color:#c9a96e;">Visitor Message</p>
          <p style="margin:0; font-size:13px; line-height:1.6; color:#eae4d7;">${safeMessage}</p>
        </div>
      </div>
    `,
  });

  // 2. Customer Confirmation Email
  const customerInfo = await transporter.sendMail({
    from: `"Aurelia Residences Private Desk" <${smtpUser}>`,
    to: booking.email,
    replyTo: ownerEmail,
    subject: `Your Private Viewing Request — Aurelia Residences (${bookingId})`,
    text: [
      `Dear ${booking.fullName},`,
      ``,
      `Thank you for requesting a private viewing at Aurelia Residences, Lavelle Road, Bangalore.`,
      ``,
      `Booking Reference: ${bookingId}`,
      `Residence Interest: ${booking.residenceInterest}`,
      `Preferred Visit Date: ${booking.preferredDate}`,
      `Preferred Time Slot: ${booking.preferredTimeSlot}`,
      ``,
      `Our Private Sales Concierge will reach out shortly on ${booking.phone} to confirm your arrival.`,
      `Gallery Address: 18/2 Lavelle Road, Shanthala Nagar, Ashok Nagar, Bengaluru 560001`,
      ``,
      `Warm regards,`,
      `Aurelia Residences Concierge · Olentra Technologies`,
    ].join("\n"),
    html: `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; background:#09090b; color:#f6f2ea; padding:32px; max-width:620px; margin:0 auto; border:1px solid #c9a96e;">
        <p style="margin:0; font-size:11px; letter-spacing:3px; text-transform:uppercase; color:#c9a96e;">Aurelia Residences · Beyond Living. Beyond Luxury.</p>
        <h2 style="margin:12px 0 8px; font-weight:400; font-size:26px; color:#f6f2ea;">Private Viewing Confirmed</h2>
        <p style="margin:0 0 22px; font-size:14px; line-height:1.6; color:#d8d1c4;">
          Dear ${safeName}, thank you for scheduling a private tour at our Lavelle Road Architectural Pavilion in Bangalore.
        </p>
        <div style="padding:18px; background:#121216; border:1px solid #c9a96e40;">
          <p style="margin:0 0 10px; font-size:11px; letter-spacing:2px; text-transform:uppercase; color:#c9a96e;">Appointment Summary</p>
          <p style="margin:4px 0; font-size:13px;"><strong>Reference:</strong> <span style="color:#dfc18a;">${bookingId}</span></p>
          <p style="margin:4px 0; font-size:13px;"><strong>Residence:</strong> ${safeInterest}</p>
          <p style="margin:4px 0; font-size:13px;"><strong>Preferred Date:</strong> ${safeDate}</p>
          <p style="margin:4px 0; font-size:13px;"><strong>Time Slot:</strong> ${safeSlot}</p>
        </div>
        <p style="margin:20px 0 0; font-size:12px; line-height:1.6; color:#a69e91;">
          Private Sales Gallery: 18/2 Lavelle Road, Shanthala Nagar, Ashok Nagar, Bengaluru, Karnataka 560001<br />
          Our concierge desk will contact you on ${safePhone} prior to your visit.
        </p>
      </div>
    `,
  });

  return {
    ownerMessageId: ownerInfo.messageId,
    customerMessageId: customerInfo.messageId,
  };
}
