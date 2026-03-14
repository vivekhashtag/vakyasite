"use client";

import { useState, type FormEvent } from "react";
import { ScrollReveal } from "@/components/ScrollReveal";
import { Mail, MapPin } from "lucide-react";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);

    const form = e.currentTarget;
    const data = new FormData(form);

    try {
      await fetch("https://formspree.io/f/mdawdvbg", {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" },
      });
      setSubmitted(true);
    } catch {
      alert("Something went wrong. Please email us directly at reachvivekd@gmail.com");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      {/* Hero */}
      <section className="pt-28 pb-16 px-6">
        <div className="max-w-[1200px] mx-auto text-center">
          <ScrollReveal>
            <h1 className="font-[var(--font-display)] text-4xl sm:text-5xl font-extrabold text-navy">
              Request a Demo
            </h1>
            <p className="mt-5 text-lg text-text-secondary max-w-2xl mx-auto">
              We are currently working with CA firms in Mumbai as pilot partners.
              If you manage 50 or more client companies and want to see Vakya
              working on real financial documents, we would like to talk.
            </p>
          </ScrollReveal>
        </div>
      </section>

      {/* Form */}
      <section className="pb-20 px-6">
        <div className="max-w-[600px] mx-auto">
          {submitted ? (
            <ScrollReveal>
              <div className="bg-success/10 rounded-2xl p-10 text-center border border-success/20">
                <h2 className="font-[var(--font-display)] text-2xl font-bold text-navy">
                  Thank you.
                </h2>
                <p className="mt-3 text-text-secondary">
                  We will be in touch within 24 hours.
                </p>
              </div>
            </ScrollReveal>
          ) : (
            <ScrollReveal>
              <form
                onSubmit={handleSubmit}
                className="bg-warm-gray rounded-2xl p-8 border border-border space-y-5"
              >
                <div>
                  <label className="block text-sm font-medium text-navy mb-1.5">
                    Name <span className="text-amber">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    required
                    className="w-full px-4 py-2.5 rounded-lg border border-border bg-white text-text focus:outline-none focus:ring-2 focus:ring-amber/30 focus:border-amber text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-navy mb-1.5">
                    Firm Name <span className="text-amber">*</span>
                  </label>
                  <input
                    type="text"
                    name="firm"
                    required
                    className="w-full px-4 py-2.5 rounded-lg border border-border bg-white text-text focus:outline-none focus:ring-2 focus:ring-amber/30 focus:border-amber text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-navy mb-1.5">
                    City <span className="text-amber">*</span>
                  </label>
                  <input
                    type="text"
                    name="city"
                    required
                    className="w-full px-4 py-2.5 rounded-lg border border-border bg-white text-text focus:outline-none focus:ring-2 focus:ring-amber/30 focus:border-amber text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-navy mb-1.5">
                    Number of client companies (approximate){" "}
                    <span className="text-amber">*</span>
                  </label>
                  <select
                    name="clients"
                    required
                    className="w-full px-4 py-2.5 rounded-lg border border-border bg-white text-text focus:outline-none focus:ring-2 focus:ring-amber/30 focus:border-amber text-sm"
                  >
                    <option value="">Select</option>
                    <option value="Under 25">Under 25</option>
                    <option value="25-50">25-50</option>
                    <option value="50-100">50-100</option>
                    <option value="100-200">100-200</option>
                    <option value="200+">200+</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-navy mb-1.5">
                    Email <span className="text-amber">*</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    required
                    className="w-full px-4 py-2.5 rounded-lg border border-border bg-white text-text focus:outline-none focus:ring-2 focus:ring-amber/30 focus:border-amber text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-navy mb-1.5">
                    Phone (optional)
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    className="w-full px-4 py-2.5 rounded-lg border border-border bg-white text-text focus:outline-none focus:ring-2 focus:ring-amber/30 focus:border-amber text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-navy mb-1.5">
                    Message (optional)
                  </label>
                  <textarea
                    name="message"
                    rows={3}
                    placeholder="Anything specific you'd like us to address in the demo"
                    className="w-full px-4 py-2.5 rounded-lg border border-border bg-white text-text focus:outline-none focus:ring-2 focus:ring-amber/30 focus:border-amber text-sm resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-amber text-white font-semibold py-3 rounded-lg hover:bg-amber-dark transition-colors disabled:opacity-60"
                >
                  {submitting ? "Sending..." : "Request Demo"}
                </button>
              </form>
            </ScrollReveal>
          )}

          {/* Direct Contact */}
          <ScrollReveal>
            <div className="mt-10 flex flex-col sm:flex-row gap-6 justify-center text-sm text-text-secondary">
              <div className="flex items-center gap-2">
                <Mail size={16} className="text-amber" />
                <a
                  href="mailto:reachvivekd@gmail.com"
                  className="hover:text-navy transition-colors"
                >
                  reachvivekd@gmail.com
                </a>
              </div>
              <div className="flex items-center gap-2">
                <MapPin size={16} className="text-amber" />
                <span>Mumbai, India</span>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </>
  );
}
