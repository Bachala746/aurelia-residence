import {
  ARCHITECTURAL_METRICS,
  MATERIAL_PALETTE,
  PROJECT_INFO,
} from "@/data/residence-overview";

export function AboutSection() {
  return (
    <section
      id="about"
      className="relative border-t border-[#C9A96E]/15 bg-[#09090B] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Editorial Intro */}
        <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="text-[11px] uppercase tracking-[0.34em] text-[#C9A96E]">
              Architectural Philosophy · {PROJECT_INFO.developer}
            </p>
            <h2 className="mt-4 font-serif text-4xl font-light leading-tight text-[#F6F2EA] sm:text-5xl">
              Sculpted Vertical Serenity in the Heart of Bangalore.
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-sm leading-relaxed text-[#A69E91] sm:text-base">
              Conceived along the storied canopy of Lavelle Road, Aurelia
              Residences pairs timeless Roman travertine geometry with warm
              champagne-bronze mullions and generous wrap-around sky decks—
              bringing estate-scale quietude to vertical living.
            </p>
          </div>
        </div>

        {/* Key Architectural Metrics */}
        <div className="mt-16 grid gap-px border border-[#C9A96E]/20 bg-[#C9A96E]/20 sm:grid-cols-2 lg:grid-cols-4">
          {ARCHITECTURAL_METRICS.map((metric) => (
            <div key={metric.label} className="bg-[#0D0D10] p-7 sm:p-8">
              <p className="font-serif text-4xl font-light text-[#C9A96E] sm:text-5xl">
                {metric.value}
              </p>
              <p className="mt-3 text-xs font-semibold uppercase tracking-[0.24em] text-[#F6F2EA]">
                {metric.label}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#A69E91]">
                {metric.detail}
              </p>
            </div>
          ))}
        </div>

        {/* Materiality Palette */}
        <div className="mt-16 grid gap-6 md:grid-cols-3">
          {MATERIAL_PALETTE.map((material) => (
            <div
              key={material.name}
              className="flex items-start gap-4 border border-white/10 bg-[#111115] p-6"
            >
              <span
                className="mt-0.5 h-10 w-10 shrink-0 border border-white/20"
                style={{ backgroundColor: material.swatch }}
                aria-hidden="true"
              />
              <div>
                <h3 className="font-serif text-xl text-[#F6F2EA]">
                  {material.name}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#A69E91]">
                  {material.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
