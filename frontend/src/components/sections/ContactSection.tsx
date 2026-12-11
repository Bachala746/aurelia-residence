"use client";

import { useState } from "react";
import { Calendar, Check, Clock, Copy, Mail, MapPin, Phone } from "lucide-react";
import { PROJECT_INFO } from "@/data/residence-overview";

interface ContactSectionProps {
  onBookViewing: () => void;
}

export function ContactSection({ onBookViewing }: ContactSectionProps) {
  const [copiedField, setCopiedField] = useState<"phone" | "email" | null>(null);

  const handleCopy = async (field: "phone" | "email", value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(null), 2000);
    } catch {
      // Ignore if clipboard permission is unavailable
    }
  };

  return (
    <footer
      id="contact"
      className="border-t border-[#C9A96E]/20 bg-[#070709] py-24 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          {/* Left Editorial Column */}
          <div className="lg:col-span-6">
            <p className="text-[11px] uppercase tracking-[0.34em] text-[#C9A96E]">
              Private Sales Gallery
            </p>
            <h2 className="mt-4 font-serif text-4xl font-light text-[#F6F2EA] sm:text-5xl">
              Experience Aurelia in Person.
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#A69E91]">
              Private appointments are hosted at our Lavelle Road Architectural
              Pavilion in Bangalore, featuring a bespoke scale model and
              materiality suite.
            </p>

            <div className="mt-8">
              <button
                type="button"
                onClick={onBookViewing}
                className="inline-flex cursor-pointer items-center gap-2.5 bg-[#C9A96E] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.22em] text-[#09090B] transition-colors hover:bg-[#DFC18A]"
              >
                <Calendar className="h-4 w-4" />
                Book a Viewing
              </button>
            </div>
          </div>

          {/* Right Concierge Details */}
          <div className="grid gap-6 border border-white/10 bg-[#0E0E12] p-7 sm:grid-cols-2 sm:p-9 lg:col-span-6">
            <div>
              <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.28em] text-[#C9A96E]">
                <MapPin className="h-3.5 w-3.5" />
                Address
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-[#EAE4D7]">
                {PROJECT_INFO.address}
              </p>
            </div>

            <div>
              <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.28em] text-[#C9A96E]">
                <Clock className="h-3.5 w-3.5" />
                Gallery Hours
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-[#EAE4D7]">
                {PROJECT_INFO.galleryHours}
              </p>
            </div>

            <div>
              <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.28em] text-[#C9A96E]">
                <Phone className="h-3.5 w-3.5" />
                Private Desk
              </div>
              <div className="mt-2.5 flex items-center gap-3">
                <a
                  href={`tel:${PROJECT_INFO.phone.replace(/\s+/g, "")}`}
                  className="text-sm text-[#EAE4D7] hover:text-[#C9A96E]"
                >
                  {PROJECT_INFO.phone}
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy("phone", PROJECT_INFO.phone)}
                  aria-label="Copy phone number"
                  className="cursor-pointer text-[#A69E91] hover:text-[#C9A96E]"
                >
                  {copiedField === "phone" ? (
                    <Check className="h-3.5 w-3.5 text-[#C9A96E]" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.28em] text-[#C9A96E]">
                <Mail className="h-3.5 w-3.5" />
                Concierge Email
              </div>
              <div className="mt-2.5 flex items-center gap-3">
                <a
                  href={`mailto:${PROJECT_INFO.email}`}
                  className="truncate text-sm text-[#EAE4D7] hover:text-[#C9A96E]"
                >
                  {PROJECT_INFO.email}
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy("email", PROJECT_INFO.email)}
                  aria-label="Copy email address"
                  className="shrink-0 cursor-pointer text-[#A69E91] hover:text-[#C9A96E]"
                >
                  {copiedField === "email" ? (
                    <Check className="h-3.5 w-3.5 text-[#C9A96E]" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Strip */}
        <div className="mt-16 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-[11px] uppercase tracking-[0.2em] text-[#787166] sm:flex-row sm:items-center">
          <p>
            © 2026 {PROJECT_INFO.name} · {PROJECT_INFO.developer}
          </p>
          <p>{PROJECT_INFO.reraNote}</p>
        </div>
      </div>
    </footer>
  );
}
