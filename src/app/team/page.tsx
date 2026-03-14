import type { Metadata } from "next";
import { ScrollReveal } from "@/components/ScrollReveal";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Team — Vakya",
  description:
    "Built by people who lived the problem. Meet the team behind Vakya.",
  openGraph: {
    title: "Team — Vakya",
    description: "Built by people who lived the problem.",
  },
};

export default function TeamPage() {
  return (
    <>
      {/* Hero */}
      <section className="pt-28 pb-16 px-6">
        <div className="max-w-[1200px] mx-auto text-center">
          <ScrollReveal>
            <h1 className="font-[var(--font-display)] text-4xl sm:text-5xl font-extrabold text-navy">
              Built by People Who Lived the Problem
            </h1>
            <p className="mt-5 text-lg text-text-secondary max-w-3xl mx-auto">
              Two co-founders who built AI systems and worked inside CA firms. A
              team with deep roots in financial services, infrastructure, and
              compliance. We did not find this problem in a market research
              report. We found it at 11pm, staring at an 800-row Excel sheet
              that should not exist.
            </p>
          </ScrollReveal>
        </div>
      </section>

      {/* Co-Founders */}
      <section className="py-16 px-6">
        <div className="max-w-[1200px] mx-auto">
          <ScrollReveal>
            <p className="section-label">Co-Founders</p>
            <h2 className="mt-3 font-[var(--font-display)] text-2xl font-bold text-navy mb-8">
              The Founding Team
            </h2>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Vivek */}
            <ScrollReveal>
              <div className="bg-white rounded-2xl p-8 border border-navy/20 h-full">
                <div className="w-16 h-16 rounded-full bg-navy text-white flex items-center justify-center font-[var(--font-display)] text-xl font-bold">
                  VD
                </div>
                <h3 className="mt-4 font-[var(--font-display)] text-xl font-bold text-navy">
                  Vivek Dhandapani
                </h3>
                <p className="text-sm text-amber font-semibold">Co-Founder</p>
                <p className="text-xs text-text-dim mt-1">
                  AI Product Development and Sales
                </p>

                <div className="mt-4 space-y-3 text-sm text-text-secondary leading-relaxed">
                  <p>
                    12+ years delivering ML and AI projects across BFSI. Alumnus
                    of IIT Madras, doctoral researcher at IIM Shillong studying
                    AI transparency in Indian financial institutions, and
                    Associate Professor of Practice in AI at NISM (SEBI).
                    Industry experience spans AI architecture, financial data
                    systems, and strategic consulting including Bain &amp;
                    Company.
                  </p>
                  <p>
                    At Vakya, Vivek leads AI product development and sales —
                    building the document intelligence pipeline and driving
                    commercial relationships with CA firms.
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap gap-1.5">
                  {[
                    "AI Architecture",
                    "Machine Learning",
                    "Indian BFSI",
                    "Document Intelligence",
                  ].map((tag) => (
                    <span
                      key={tag}
                      className="text-xs bg-[#E8EDF5] text-navy px-2.5 py-1 rounded-full"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {["IIT Madras", "IIM Shillong", "NISM"].map((badge) => (
                    <span
                      key={badge}
                      className="text-[11px] bg-[#FEF3C7] text-[#92400E] px-2 py-0.5 rounded-full font-medium"
                    >
                      {badge}
                    </span>
                  ))}
                </div>
              </div>
            </ScrollReveal>

            {/* Sinchana */}
            <ScrollReveal delay={100}>
              <div className="bg-white rounded-2xl p-8 border border-navy/20 h-full">
                <div className="w-16 h-16 rounded-full bg-amber text-white flex items-center justify-center font-[var(--font-display)] text-xl font-bold">
                  SB
                </div>
                <h3 className="mt-4 font-[var(--font-display)] text-xl font-bold text-navy">
                  Sinchana Pramod Bangera
                </h3>
                <p className="text-sm text-amber font-semibold">Co-Founder</p>
                <p className="text-xs text-text-dim mt-1">
                  Operations and Subject Matter Expert
                </p>

                <div className="mt-4 space-y-3 text-sm text-text-secondary leading-relaxed">
                  <p>
                    Corporate finance professional with direct, hands-on
                    experience inside CA firms — managing the financial
                    preparation and compliance workflows for Indian SMEs that
                    Vakya now automates. Expertise spans Indian accounting
                    standards, GST, TDS, and ROC filings, built through years of
                    practice.
                  </p>
                  <p>
                    At Vakya, Sinchana leads operations and serves as the
                    product&apos;s primary subject matter expert — ensuring every
                    output meets the standards a practising CA would trust.
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap gap-1.5">
                  {[
                    "CA Firm Operations",
                    "Indian Accounting",
                    "GST & TDS",
                    "ROC Compliance",
                  ].map((tag) => (
                    <span
                      key={tag}
                      className="text-xs bg-[#E8EDF5] text-navy px-2.5 py-1 rounded-full"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {["NISM"].map((badge) => (
                    <span
                      key={badge}
                      className="text-[11px] bg-[#FEF3C7] text-[#92400E] px-2 py-0.5 rounded-full font-medium"
                    >
                      {badge}
                    </span>
                  ))}
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-16 px-6 bg-warm-gray">
        <div className="max-w-[1200px] mx-auto">
          <ScrollReveal>
            <p className="section-label">Team</p>
            <h2 className="mt-3 font-[var(--font-display)] text-2xl font-bold text-navy mb-8">
              The People Building It
            </h2>
          </ScrollReveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-3xl">
            {/* Sachin */}
            <ScrollReveal>
              <div className="bg-white rounded-xl p-6 border border-border h-full">
                <div className="w-14 h-14 rounded-full bg-navy text-white flex items-center justify-center font-[var(--font-display)] text-base font-bold">
                  SP
                </div>
                <h3 className="mt-3 font-[var(--font-display)] font-bold text-navy">
                  Sachin Pawaskar
                </h3>
                <p className="text-sm text-amber font-semibold">
                  Head — Computer Networks, IT Infrastructure and AI Acceleration
                </p>
                <p className="text-xs text-text-dim mt-1">
                  Cloud Infrastructure, Systems and AI Inferencing
                </p>

                <div className="mt-3 space-y-3 text-sm text-text-secondary leading-relaxed">
                  <p>
                    10+ years of experience in cloud infrastructure, computer
                    networks, and AI inferencing systems. Background spans AWS
                    architecture, network security, and building the compute
                    infrastructure that large-scale ML workloads require.
                  </p>
                  <p>
                    At Vakya, Sachin owns the infrastructure layer — ensuring the
                    document processing pipeline runs reliably, securely, and at
                    the performance levels that financial document automation
                    demands.
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {[
                    "Cloud Infrastructure",
                    "AWS",
                    "Computer Networks",
                    "AI Inferencing",
                    "Systems Architecture",
                  ].map((tag) => (
                    <span
                      key={tag}
                      className="text-xs bg-[#E8EDF5] text-navy px-2.5 py-1 rounded-full"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </ScrollReveal>

            {/* Devanshi */}
            <ScrollReveal delay={100}>
              <div className="bg-white rounded-xl p-6 border border-border h-full">
                <div className="w-14 h-14 rounded-full bg-amber text-white flex items-center justify-center font-[var(--font-display)] text-base font-bold">
                  DJ
                </div>
                <h3 className="mt-3 font-[var(--font-display)] font-bold text-navy">
                  Devanshi Jindal
                </h3>
                <p className="text-sm text-amber font-semibold">
                  Head — Business Solutions
                </p>
                <p className="text-xs text-text-dim mt-1">
                  Business Understanding and Financial Services
                </p>

                <div className="mt-3 space-y-3 text-sm text-text-secondary leading-relaxed">
                  <p>
                    Experience across startups, financial advisory, and legal and
                    compliance domains, with additional grounding from NISM.
                    Background in understanding how financial services businesses
                    operate, where workflows break down, and what CA firms
                    actually need from automation.
                  </p>
                  <p>
                    At Vakya, Devanshi leads business solutions — working closely
                    with CA firms to map their workflows, identify pain points,
                    and ensure the product solves real problems from day one.
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {[
                    "Business Development",
                    "Financial Advisory",
                    "Legal and Compliance",
                    "Financial Services",
                    "NISM",
                  ].map((tag) => (
                    <span
                      key={tag}
                      className="text-xs bg-[#E8EDF5] text-navy px-2.5 py-1 rounded-full"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Advisors */}
      <section className="py-16 px-6">
        <div className="max-w-[1200px] mx-auto">
          <ScrollReveal>
            <p className="section-label">Advisors</p>
            <h2 className="mt-3 font-[var(--font-display)] text-2xl font-bold text-navy mb-2">
              Guided by Deep Domain Expertise
            </h2>
            <p className="text-sm text-text-secondary mb-8">
              Our advisors bring academic rigour in accounting and compliance,
              and decades of enterprise leadership experience.
            </p>
          </ScrollReveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-3xl">
            {/* Dr. Vishakha */}
            <ScrollReveal>
              <div className="bg-white rounded-xl p-6 border border-border h-full">
                <div className="w-12 h-12 rounded-full bg-navy text-white flex items-center justify-center font-[var(--font-display)] text-sm font-bold">
                  VB
                </div>
                <h3 className="mt-3 font-[var(--font-display)] font-bold text-navy">
                  Vishakha Bansal
                </h3>
                <p className="text-sm text-amber font-semibold">Advisor</p>
                <p className="text-xs text-text-dim mt-1">
                  Assistant Professor, Accounting and Finance — IIM Shillong
                </p>

                <div className="mt-3 space-y-3 text-sm text-text-secondary leading-relaxed">
                  <p>
                    Research spans accounting standards, financial compliance,
                    and AI disclosure — areas directly at the intersection of
                    Vakya&apos;s product domain.
                  </p>
                  <p>
                    Brings academic rigour and research depth to Vakya&apos;s
                    compliance engine and financial reporting standards —
                    ensuring outputs align with Indian accounting frameworks.
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {[
                    "Accounting",
                    "Financial Compliance",
                    "AI Disclosure",
                    "Academic Research",
                  ].map((tag) => (
                    <span
                      key={tag}
                      className="text-xs bg-[#E8EDF5] text-navy px-2.5 py-1 rounded-full"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="mt-3">
                  <span className="text-[11px] bg-[#FEF3C7] text-[#92400E] px-2 py-0.5 rounded-full font-medium">
                    IIM Shillong
                  </span>
                </div>
              </div>
            </ScrollReveal>

            {/* Gautam */}
            <ScrollReveal delay={100}>
              <div className="bg-white rounded-xl p-6 border border-border h-full">
                <div className="w-12 h-12 rounded-full bg-amber text-white flex items-center justify-center font-[var(--font-display)] text-sm font-bold">
                  GC
                </div>
                <h3 className="mt-3 font-[var(--font-display)] font-bold text-navy">
                  Gautam Chainani
                </h3>
                <p className="text-sm text-amber font-semibold">Advisor</p>
                <p className="text-xs text-text-dim mt-1">
                  Former CHRO, JSW Group
                </p>

                <div className="mt-3 space-y-3 text-sm text-text-secondary leading-relaxed">
                  <p>
                    35+ years of corporate leadership experience across India
                    and globally, most recently as CHRO at JSW Group. Serves on
                    the boards of several companies.
                  </p>
                  <p>
                    Brings perspective on enterprise scale, institutional trust,
                    and long-term business building to Vakya&apos;s growth
                    strategy and organisational design.
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {[
                    "Corporate Leadership",
                    "Enterprise Scale",
                    "Board Advisory",
                    "Organisational Strategy",
                  ].map((tag) => (
                    <span
                      key={tag}
                      className="text-xs bg-[#E8EDF5] text-navy px-2.5 py-1 rounded-full"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="mt-3">
                  <span className="text-[11px] bg-[#FEF3C7] text-[#92400E] px-2 py-0.5 rounded-full font-medium">
                    JSW Group
                  </span>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Institutions */}
      <section className="py-14 px-6 bg-warm-gray">
        <div className="max-w-[1200px] mx-auto text-center">
          <ScrollReveal>
            <p className="text-xs font-semibold tracking-widest uppercase text-amber mb-3">
              Our Roots
            </p>
            <h2 className="font-[var(--font-display)] text-xl font-bold text-navy mb-6">
              Founded by Researchers From
            </h2>
            <div className="flex flex-wrap justify-center gap-8 sm:gap-14 text-text-dim text-sm font-medium">
              <span>IIT Madras</span>
              <span>IIM Shillong</span>
              <span>NISM (SEBI)</span>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="py-20 px-6 bg-navy text-white text-center">
        <div className="max-w-[800px] mx-auto">
          <ScrollReveal>
            <h2 className="font-[var(--font-display)] text-3xl sm:text-4xl font-bold">
              Want to Work With This Team?
            </h2>
            <p className="mt-4 text-white/70 text-lg">
              We are currently onboarding pilot CA firms in Mumbai. If you manage
              50+ client companies and want to see Vakya working on your
              financial documents — let us talk.
            </p>
            <Link
              href="/contact"
              className="inline-block mt-8 bg-amber text-white font-semibold px-8 py-3.5 rounded-lg hover:bg-amber-dark transition-colors text-base"
            >
              Request a Demo
            </Link>
          </ScrollReveal>
        </div>
      </section>
    </>
  );
}
