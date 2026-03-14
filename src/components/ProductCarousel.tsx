"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";

const slides = [
  {
    src: "/screens/Screen1.png",
    label: "Dashboard",
    title: "Your Firm at a Glance",
    description:
      "See every client's financials and return status in one view. Track what's completed, what's in review, and what's pending — across your entire portfolio.",
  },
  {
    src: "/screens/Screen2.png",
    label: "Upload",
    title: "Upload Any Document, Any Format",
    description:
      "Drag and drop bank statements, invoices, and prior year financials. Supports PDF, JPG, PNG — Hindi, Tamil, Gujarati, Kannada and more.",
  },
  {
    src: "/screens/Screen3.png",
    label: "Processing",
    title: "Watch Vakya Work in Real Time",
    description:
      "Document extraction, invoice classification, bank reconciliation — all running autonomously with a live activity log you can follow.",
  },
  {
    src: "/screens/Screen4.png",
    label: "Financials",
    title: "Financial Statements, Ready to Review",
    description:
      "Trial Balance, P&L, Balance Sheet, and Cash Flow — generated automatically with prior year comparatives. Download as PDF or proceed to returns.",
  },
  {
    src: "/screens/Screen5a.png",
    label: "Returns",
    title: "All Returns Prepared Automatically",
    description:
      "GSTR-1, GSTR-3B, TDS returns, and income tax computation — with taxable values, net payable amounts, and due dates. One click to review.",
  },
  {
    src: "/screens/section6.png",
    label: "Review",
    title: "Review With Full Transparency",
    description:
      "GSTR-3B summary with ITC reconciliation, matched vs unmatched invoices, and notes for client records. Request corrections or approve and file.",
  },
  {
    src: "/screens/section7.png",
    label: "Filed",
    title: "Returns Filed Successfully",
    description:
      "GSTR-1, GSTR-3B, and TDS returns filed with ARN numbers recorded. Filing summary downloadable. Acknowledgement copies sent automatically.",
  },
];

export function ProductCarousel() {
  const [active, setActive] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [direction, setDirection] = useState<"left" | "right">("right");

  const goTo = useCallback(
    (index: number) => {
      setDirection(index > active ? "right" : "left");
      setActive(index);
      setIsAutoPlaying(false);
    },
    [active]
  );

  const next = useCallback(() => {
    setDirection("right");
    setActive((prev) => (prev + 1) % slides.length);
  }, []);

  const prev = useCallback(() => {
    setDirection("left");
    setActive((prev) => (prev - 1 + slides.length) % slides.length);
    setIsAutoPlaying(false);
  }, []);

  // Auto-advance
  useEffect(() => {
    if (!isAutoPlaying) return;
    const timer = setInterval(next, 5000);
    return () => clearInterval(timer);
  }, [isAutoPlaying, next]);

  // Keyboard navigation
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") {
        setIsAutoPlaying(false);
        next();
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [next, prev]);

  const slide = slides[active];

  return (
    <div className="relative">
      {/* Step indicators - timeline style */}
      <div className="flex items-center justify-center gap-1 mb-8">
        {slides.map((s, i) => (
          <button
            key={s.label}
            onClick={() => goTo(i)}
            className="group flex items-center"
          >
            <div
              className={`
                relative flex items-center justify-center rounded-full transition-all duration-500
                ${
                  i === active
                    ? "w-10 h-10 bg-amber text-white shadow-lg shadow-amber/30 scale-110"
                    : i < active
                    ? "w-8 h-8 bg-success/20 text-success"
                    : "w-8 h-8 bg-border text-text-dim hover:bg-navy/10"
                }
              `}
            >
              <span className="text-xs font-bold">{i + 1}</span>
            </div>
            {i < slides.length - 1 && (
              <div
                className={`h-0.5 w-6 sm:w-10 transition-colors duration-500 ${
                  i < active ? "bg-success/40" : "bg-border"
                }`}
              />
            )}
          </button>
        ))}
      </div>

      {/* Labels below steps */}
      <div className="hidden sm:flex items-center justify-center gap-1 -mt-5 mb-8">
        {slides.map((s, i) => (
          <div key={s.label} className="flex items-center">
            <div className="w-8 sm:w-10 flex justify-center">
              <span
                className={`text-[10px] font-medium transition-colors duration-300 ${
                  i === active ? "text-amber" : "text-text-dim"
                }`}
              >
                {s.label}
              </span>
            </div>
            {i < slides.length - 1 && <div className="w-6 sm:w-10" />}
          </div>
        ))}
      </div>

      {/* Main content */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-center">
        {/* Text */}
        <div className="lg:col-span-2 order-2 lg:order-1">
          <div
            key={active}
            className="carousel-text-enter"
          >
            <p className="text-xs font-semibold text-amber uppercase tracking-wide mb-2">
              Step {active + 1} of {slides.length} — {slide.label}
            </p>
            <h3 className="font-[var(--font-display)] text-2xl sm:text-3xl font-bold text-navy">
              {slide.title}
            </h3>
            <p className="mt-4 text-text-secondary leading-relaxed">
              {slide.description}
            </p>

            {/* Nav buttons */}
            <div className="mt-6 flex items-center gap-3">
              <button
                onClick={prev}
                className="w-10 h-10 rounded-full border border-border flex items-center justify-center hover:bg-warm-gray transition-colors"
                aria-label="Previous step"
              >
                <ChevronLeft size={18} className="text-navy" />
              </button>
              <button
                onClick={() => {
                  setIsAutoPlaying(false);
                  next();
                }}
                className="w-10 h-10 rounded-full border border-border flex items-center justify-center hover:bg-warm-gray transition-colors"
                aria-label="Next step"
              >
                <ChevronRight size={18} className="text-navy" />
              </button>
              <button
                onClick={() => setIsAutoPlaying(!isAutoPlaying)}
                className={`text-xs font-medium px-3 py-1.5 rounded-full transition-colors ${
                  isAutoPlaying
                    ? "bg-amber/10 text-amber"
                    : "bg-border text-text-dim hover:bg-navy/10"
                }`}
              >
                {isAutoPlaying ? "Auto-playing" : "Paused"}
              </button>
            </div>
          </div>
        </div>

        {/* Screenshot */}
        <div className="lg:col-span-3 order-1 lg:order-2 relative">
          <div className="relative overflow-hidden rounded-2xl border border-border shadow-2xl bg-white">
            {/* Progress bar */}
            {isAutoPlaying && (
              <div className="absolute top-0 left-0 right-0 h-0.5 bg-border z-10">
                <div
                  key={`progress-${active}`}
                  className="h-full bg-amber carousel-progress"
                />
              </div>
            )}

            <div
              key={active}
              className={`carousel-slide-${direction}`}
            >
              <Image
                src={slide.src}
                alt={slide.title}
                width={800}
                height={500}
                className="w-full h-auto"
                priority={active === 0}
              />
            </div>
          </div>

          {/* Floating reflection */}
          <div className="absolute -bottom-4 left-4 right-4 h-8 bg-gradient-to-b from-navy/5 to-transparent rounded-b-2xl blur-sm" />
        </div>
      </div>
    </div>
  );
}
