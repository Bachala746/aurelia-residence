"use client";

import { useEffect, useState } from "react";
import { Calendar, Compass, Menu, X } from "lucide-react";
import { PROJECT_INFO } from "@/data/residence-overview";

interface NavbarProps {
  onBookViewing: () => void;
  onOpenRoomTour: () => void;
}

const NAV_LINKS = [
  { label: "About", href: "#about" },
  { label: "Residences", href: "#residences" },
  { label: "Contact", href: "#contact" },
];

export function Navbar({ onBookViewing, onOpenRoomTour }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLinkClick = (href: string) => {
    setMobileOpen(false);
    const el = document.querySelector(href);
    el?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ${
        scrolled
          ? "border-b border-[#C9A96E]/20 bg-[#09090B]/88 py-3.5 backdrop-blur-xl"
          : "bg-gradient-to-b from-[#09090B]/85 via-[#09090B]/40 to-transparent py-5"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 sm:px-8">
        {/* Brand Monogram & Wordmark */}
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick("#hero");
          }}
          className="group flex items-center gap-3.5"
        >
          <span className="flex h-9 w-9 items-center justify-center border border-[#C9A96E]/60 bg-[#09090B]/60 font-serif text-lg text-[#C9A96E] transition-colors group-hover:border-[#C9A96E] group-hover:bg-[#C9A96E]/10">
            A
          </span>
          <div className="leading-tight">
            <span className="block font-serif text-base tracking-[0.22em] text-[#F6F2EA] sm:text-lg">
              {PROJECT_INFO.name}
            </span>
            <span className="block text-[9px] uppercase tracking-[0.32em] text-[#C9A96E]">
              Bangalore · India
            </span>
          </div>
        </a>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick(item.href);
              }}
              className="text-xs uppercase tracking-[0.24em] text-[#EAE4D7]/85 transition-colors hover:text-[#C9A96E]"
            >
              {item.label}
            </a>
          ))}

          <button
            type="button"
            onClick={onOpenRoomTour}
            className="inline-flex cursor-pointer items-center gap-1.5 text-xs uppercase tracking-[0.24em] text-[#DFC18A] transition-colors hover:text-[#F6F2EA]"
          >
            <Compass className="h-3.5 w-3.5" />
            360° Tour
          </button>

          <button
            type="button"
            onClick={onBookViewing}
            className="inline-flex cursor-pointer items-center gap-2 border border-[#C9A96E] bg-[#C9A96E] px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#09090B] transition-all hover:bg-[#DFC18A]"
          >
            <Calendar className="h-3.5 w-3.5" />
            Book a Viewing
          </button>
        </nav>

        {/* Mobile Menu Trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-[#C9A96E]/35 bg-[#09090B]/70 text-[#F6F2EA] md:hidden"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#C9A96E]/20 bg-[#09090B]/96 px-6 py-6 backdrop-blur-xl md:hidden">
          <div className="flex flex-col gap-5">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.href);
                }}
                className="text-xs uppercase tracking-[0.26em] text-[#F6F2EA] transition-colors hover:text-[#C9A96E]"
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenRoomTour();
              }}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 border border-[#C9A96E]/50 bg-[#C9A96E]/10 px-5 py-3 text-xs uppercase tracking-[0.22em] text-[#DFC18A]"
            >
              <Compass className="h-3.5 w-3.5" />
              360° Room Tour
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onBookViewing();
              }}
              className="mt-1 inline-flex w-full cursor-pointer items-center justify-center gap-2 bg-[#C9A96E] px-5 py-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#09090B]"
            >
              <Calendar className="h-3.5 w-3.5" />
              Book a Viewing
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
