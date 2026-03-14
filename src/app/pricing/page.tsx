import type { Metadata } from "next";
import { ScrollReveal } from "@/components/ScrollReveal";
import Link from "next/link";
import { CheckCircle } from "lucide-react";

export const metadata: Metadata = {
  title: "Pricing — Vakya",
  description:
    "Simple pricing for CA firms. \u20B915,000 per month for up to 50 client companies. Immediate ROI.",
  openGraph: {
    title: "Pricing — Vakya",
    description: "Simple pricing. Immediate ROI. Built for CA firms of every size.",
  },
};

const features = [
  "Complete financial statement preparation",
  "GST return preparation (GSTR-1, GSTR-3B, GSTR-2A reconciliation)",
  "TDS return preparation",
  "Income tax computation",
  "ROC filing inputs",
  "Support for all Indian document formats and languages",
  "Prior year balance sheet integration",
  "CA firm review and approval dashboard",
];

const faqs = [
  {
    q: "Does the price cover all return types?",
    a: "Yes. GST, TDS, income tax, and ROC filing inputs are all included in the base subscription.",
  },
  {
    q: "What happens above 50 clients?",
    a: "Each additional client company is priced at \u20B9200 per month.",
  },
  {
    q: "Is there a setup fee?",
    a: "No setup fee. No long-term contract. Monthly subscription.",
  },
  {
    q: "Are you accepting new firms now?",
    a: "We are currently onboarding pilot partners. Request a demo to discuss availability.",
  },
];

export default function PricingPage() {
  return (
    <>
      {/* Hero */}
      <section className="pt-28 pb-16 px-6">
        <div className="max-w-[1200px] mx-auto text-center">
          <ScrollReveal>
            <h1 className="font-[var(--font-display)] text-4xl sm:text-5xl font-extrabold text-navy">
              Simple Pricing. Immediate ROI.
            </h1>
            <p className="mt-5 text-lg text-text-secondary">
              One plan. One number. Built for CA firms of every size.
            </p>
          </ScrollReveal>
        </div>
      </section>

      {/* Pricing Card */}
      <section className="py-10 px-6">
        <div className="max-w-[520px] mx-auto">
          <ScrollReveal>
            <div className="bg-white rounded-2xl border-2 border-navy p-8 text-center shadow-lg">
              <p className="text-xs font-semibold text-white bg-amber inline-block px-3 py-1 rounded-full mb-2">
                Early Adopter Pricing
              </p>
              <p className="text-sm font-semibold text-amber uppercase tracking-wide">
                CA Firm Plan
              </p>
              <div className="mt-4">
                <span className="font-[var(--font-display)] text-5xl font-extrabold text-navy">
                  <span className="font-[var(--font-mono)]">{"\u20B9"}15,000</span>
                </span>
                <span className="text-text-dim text-lg ml-1">/ month</span>
              </div>
              <p className="mt-2 text-sm text-text-secondary">
                Up to 50 client companies — {"\u20B9"}300 per client per month
              </p>

              <ul className="mt-8 text-left space-y-3">
                {features.map((f) => (
                  <li key={f} className="flex items-start gap-3 text-sm text-text-secondary">
                    <CheckCircle
                      size={16}
                      className="text-success mt-0.5 shrink-0"
                    />
                    {f}
                  </li>
                ))}
              </ul>

              <p className="mt-6 text-xs text-text-dim border-t border-border pt-4">
                Above 50 clients: {"\u20B9"}200 per additional client per month
              </p>

              <Link
                href="/contact"
                className="inline-block mt-6 bg-amber text-white font-semibold px-8 py-3.5 rounded-lg hover:bg-amber-dark transition-colors w-full text-center"
              >
                Request a Demo
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* ROI Comparison */}
      <section className="py-20 px-6 bg-warm-gray">
        <div className="max-w-[900px] mx-auto">
          <ScrollReveal>
            <h2 className="font-[var(--font-display)] text-3xl font-bold text-navy text-center mb-10">
              What Does This Mean for Your Firm?
            </h2>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <ScrollReveal>
              <div className="bg-white rounded-xl p-6 border border-border">
                <h3 className="font-[var(--font-display)] font-bold text-navy mb-4">
                  Today&apos;s Reality
                </h3>
                <div className="space-y-3 text-sm text-text-secondary">
                  <div className="flex justify-between border-b border-border pb-2">
                    <span>Per client monthly work</span>
                    <span className="font-[var(--font-mono)] font-semibold text-navy">
                      Hours of data entry
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-border pb-2">
                    <span>Team capacity</span>
                    <span className="font-semibold text-navy">
                      Capped by manual work
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Staff focus</span>
                    <span className="font-semibold text-navy">
                      Preparation, not advisory
                    </span>
                  </div>
                </div>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={100}>
              <div className="bg-white rounded-xl p-6 border-2 border-success">
                <h3 className="font-[var(--font-display)] font-bold text-navy mb-4">
                  With Vakya
                </h3>
                <div className="space-y-3 text-sm text-text-secondary">
                  <div className="flex justify-between border-b border-border pb-2">
                    <span>Per client monthly work</span>
                    <span className="font-[var(--font-mono)] font-semibold text-success">
                      Review and approve
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-border pb-2">
                    <span>Team capacity</span>
                    <span className="font-semibold text-success">
                      Take more clients
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Monthly cost</span>
                    <span className="font-[var(--font-mono)] font-semibold text-success">
                      {"\u20B9"}15,000
                    </span>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>

          <ScrollReveal>
            <p className="mt-8 text-center text-text-secondary text-sm">
              At {"\u20B9"}300 per client per month, Vakya costs a fraction of
              the manual work it replaces — freeing your team to focus on
              advisory, not data entry.
            </p>
          </ScrollReveal>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 px-6">
        <div className="max-w-[700px] mx-auto">
          <ScrollReveal>
            <h2 className="font-[var(--font-display)] text-3xl font-bold text-navy mb-8">
              Frequently Asked Questions
            </h2>
          </ScrollReveal>

          <div className="space-y-6">
            {faqs.map((faq) => (
              <ScrollReveal key={faq.q}>
                <div>
                  <h3 className="font-[var(--font-display)] font-semibold text-navy">
                    {faq.q}
                  </h3>
                  <p className="mt-2 text-sm text-text-secondary">{faq.a}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
