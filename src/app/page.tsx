import Link from "next/link";
import Image from "next/image";
import { ScrollReveal } from "@/components/ScrollReveal";
import {
  FileStack,
  Clock,
  ShieldOff,
  Upload,
  ScanSearch,
  FileBarChart,
  ClipboardCheck,
  CheckCircle,
  FileText,
  Scale,
  Users,
} from "lucide-react";

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className="pt-28 pb-20 px-6">
        <div className="max-w-[1200px] mx-auto text-center">
          <ScrollReveal>
            <h1 className="font-[var(--font-display)] text-4xl sm:text-5xl lg:text-6xl font-extrabold text-navy leading-tight max-w-4xl mx-auto">
              From Bank Statements to Filed Returns.{" "}
              <span className="text-amber">Automatically.</span>
            </h1>
          </ScrollReveal>
          <ScrollReveal delay={100}>
            <p className="mt-6 text-lg text-text-secondary max-w-2xl mx-auto leading-relaxed">
              Vakya automates the complete financial preparation and return
              filing workflow for CA firms in India — so your team reviews
              instead of builds.
            </p>
          </ScrollReveal>
          <ScrollReveal delay={200}>
            <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/contact"
                className="bg-amber text-white font-semibold px-8 py-3.5 rounded-lg hover:bg-amber-dark transition-colors text-base"
              >
                Request a Demo
              </Link>
              <a
                href="#solution"
                className="border border-border text-navy font-semibold px-8 py-3.5 rounded-lg hover:bg-warm-gray transition-colors text-base"
              >
                See How It Works
              </a>
            </div>
          </ScrollReveal>

          {/* Social Proof */}
          <ScrollReveal delay={250}>
            <p className="mt-10 text-sm text-text-dim">
              Currently piloting with CA firms in Mumbai
            </p>
          </ScrollReveal>

          {/* Hero Product Screenshot */}
          <ScrollReveal delay={350} variant="fade-scale">
            <div className="mt-16 screenshot-hero">
              <Image
                src="/screens/Screen1.png"
                alt="Vakya Dashboard — CA firm client overview with financial and return statuses"
                width={1200}
                height={700}
                className="rounded-2xl border border-border shadow-2xl screenshot-glow"
                priority
              />
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* The Problem */}
      <section className="py-20 px-6 bg-warm-gray">
        <div className="max-w-[1200px] mx-auto">
          <ScrollReveal>
            <p className="section-label">The Problem</p>
            <h2 className="mt-3 font-[var(--font-display)] text-3xl sm:text-4xl font-bold text-navy">
              CA Firms Are Drowning in Work That Should Not Exist
            </h2>
          </ScrollReveal>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: FileStack,
                title: "Unstructured Financial Data",
                body: "Bank statements in 20 different formats. Handwritten invoices. WhatsApp photos of receipts. Multilingual documents in Hindi, Tamil, Gujarati. Every client\u2019s data arrives differently \u2014 and someone has to manually read all of it.",
              },
              {
                icon: Clock,
                title: "Hours Per Client, Every Month",
                body: "Downloading statements, reconciling invoices, preparing Trial Balance, building P&L and Balance Sheet \u2014 done manually, row by row, every single month. For every client. Without exception.",
              },
              {
                icon: ShieldOff,
                title: "CA Firms Turning Away Clients",
                body: "The work never stops, the team never grows fast enough, and new clients get turned away \u2014 not because the firm lacks skill, but because every hour is already spoken for.",
              },
            ].map((card) => (
              <ScrollReveal key={card.title}>
                <div className="bg-white rounded-xl p-6 border border-border h-full">
                  <card.icon size={28} className="text-amber" />
                  <h3 className="mt-4 font-[var(--font-display)] text-lg font-bold text-navy">
                    {card.title}
                  </h3>
                  <p className="mt-3 text-sm text-text-secondary leading-relaxed">
                    {card.body}
                  </p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* The Solution */}
      <section id="solution" className="py-20 px-6">
        <div className="max-w-[1200px] mx-auto">
          <ScrollReveal>
            <p className="section-label">The Solution</p>
            <h2 className="mt-3 font-[var(--font-display)] text-3xl sm:text-4xl font-bold text-navy">
              Vakya Automates the Entire Workflow
            </h2>
            <p className="mt-4 text-text-secondary text-lg max-w-2xl">
              Upload the documents. Review the outputs. File the returns. That
              is all.
            </p>
          </ScrollReveal>

          {/* Step 1 */}
          <div className="mt-16 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <ScrollReveal variant="fade-left">
              <div>
                <div className="inline-flex items-center gap-2 bg-amber/10 text-amber text-xs font-semibold px-3 py-1.5 rounded-full mb-4">
                  <Upload size={14} />
                  Step 1
                </div>
                <h3 className="font-[var(--font-display)] text-2xl font-bold text-navy">
                  Upload Documents
                </h3>
                <p className="mt-3 text-text-secondary leading-relaxed">
                  Bank statements, sales and purchase invoices, prior year
                  financials. Any format. Any Indian language. Drag and drop or
                  choose files — Vakya accepts PDF, JPG, PNG across Hindi, Tamil,
                  Gujarati, Kannada and more.
                </p>
              </div>
            </ScrollReveal>
            <ScrollReveal variant="fade-right" delay={100}>
              <div className="screenshot-card rounded-2xl overflow-hidden border border-border shadow-lg">
                <Image
                  src="/screens/Screen2.png"
                  alt="Document upload interface with bank statements, sales and purchase invoices"
                  width={600}
                  height={400}
                  className="w-full h-auto"
                />
              </div>
            </ScrollReveal>
          </div>

          {/* Step 2 */}
          <div className="mt-20 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <ScrollReveal variant="fade-left" delay={100}>
              <div className="screenshot-card rounded-2xl overflow-hidden border border-border shadow-lg lg:order-1 order-2">
                <Image
                  src="/screens/Screen3.png"
                  alt="Processing pipeline with live activity log showing document extraction and classification"
                  width={600}
                  height={400}
                  className="w-full h-auto"
                />
              </div>
            </ScrollReveal>
            <ScrollReveal variant="fade-right" className="lg:order-2 order-1">
              <div>
                <div className="inline-flex items-center gap-2 bg-amber/10 text-amber text-xs font-semibold px-3 py-1.5 rounded-full mb-4">
                  <ScanSearch size={14} />
                  Step 2
                </div>
                <h3 className="font-[var(--font-display)] text-2xl font-bold text-navy">
                  Vakya Reads Everything
                </h3>
                <p className="mt-3 text-text-secondary leading-relaxed">
                  Our document intelligence pipeline extracts, classifies, and
                  reconciles all financial data automatically. Watch the live
                  activity log as Vakya processes 847 transactions from 3 bank
                  statements, classifies invoices, and validates GSTINs.
                </p>
              </div>
            </ScrollReveal>
          </div>

          {/* Step 3 */}
          <div className="mt-20 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <ScrollReveal variant="fade-left">
              <div>
                <div className="inline-flex items-center gap-2 bg-amber/10 text-amber text-xs font-semibold px-3 py-1.5 rounded-full mb-4">
                  <FileBarChart size={14} />
                  Step 3
                </div>
                <h3 className="font-[var(--font-display)] text-2xl font-bold text-navy">
                  Financial Statements Prepared
                </h3>
                <p className="mt-3 text-text-secondary leading-relaxed">
                  Trial Balance, P&L, Balance Sheet, and Cash Flow — prepared
                  according to regulatory requirements, with prior year opening
                  balances applied. Download as PDF or proceed directly to
                  returns.
                </p>
              </div>
            </ScrollReveal>
            <ScrollReveal variant="fade-right" delay={100}>
              <div className="screenshot-card rounded-2xl overflow-hidden border border-border shadow-lg">
                <Image
                  src="/screens/Screen4.png"
                  alt="Financial statements output showing P&L with Trial Balance, Balance Sheet, and Cash Flow tabs"
                  width={600}
                  height={400}
                  className="w-full h-auto"
                />
              </div>
            </ScrollReveal>
          </div>

          {/* Step 4 */}
          <div className="mt-20 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <ScrollReveal variant="fade-left" delay={100}>
              <div className="screenshot-card rounded-2xl overflow-hidden border border-border shadow-lg lg:order-1 order-2">
                <Image
                  src="/screens/Screen5a.png"
                  alt="Returns overview showing GSTR-1, GSTR-3B, TDS Return, and Income Tax all ready"
                  width={600}
                  height={400}
                  className="w-full h-auto"
                />
              </div>
            </ScrollReveal>
            <ScrollReveal variant="fade-right" className="lg:order-2 order-1">
              <div>
                <div className="inline-flex items-center gap-2 bg-amber/10 text-amber text-xs font-semibold px-3 py-1.5 rounded-full mb-4">
                  <ClipboardCheck size={14} />
                  Step 4
                </div>
                <h3 className="font-[var(--font-display)] text-2xl font-bold text-navy">
                  Returns Generated
                </h3>
                <p className="mt-3 text-text-secondary leading-relaxed">
                  GSTR-1, GSTR-3B with ITC reconciliation, TDS returns, and
                  income tax computation — all prepared automatically with
                  due dates, taxable values, and net payable amounts ready for
                  review.
                </p>
              </div>
            </ScrollReveal>
          </div>

          {/* Step 5 */}
          <div className="mt-20 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <ScrollReveal variant="fade-left">
              <div>
                <div className="inline-flex items-center gap-2 bg-amber/10 text-amber text-xs font-semibold px-3 py-1.5 rounded-full mb-4">
                  <CheckCircle size={14} />
                  Step 5
                </div>
                <h3 className="font-[var(--font-display)] text-2xl font-bold text-navy">
                  Review, Approve, and File
                </h3>
                <p className="mt-3 text-text-secondary leading-relaxed">
                  Your team reviews the GSTR-3B summary, checks ITC
                  reconciliation, adds notes — and files with one click.
                  Acknowledgement numbers and ARNs are recorded automatically.
                </p>
              </div>
            </ScrollReveal>
            <ScrollReveal variant="fade-right" delay={100}>
              <div className="space-y-4">
                <div className="screenshot-card rounded-2xl overflow-hidden border border-border shadow-lg">
                  <Image
                    src="/screens/section6.png"
                    alt="GSTR-3B review with ITC reconciliation and Approve and File button"
                    width={600}
                    height={350}
                    className="w-full h-auto"
                  />
                </div>
                <div className="screenshot-card rounded-2xl overflow-hidden border border-border shadow-lg">
                  <Image
                    src="/screens/section7.png"
                    alt="Returns filed successfully with ARN numbers and filing confirmation"
                    width={600}
                    height={350}
                    className="w-full h-auto"
                  />
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Why Vakya */}
      <section className="py-20 px-6">
        <div className="max-w-[1200px] mx-auto">
          <ScrollReveal>
            <p className="section-label">Why Vakya</p>
            <h2 className="mt-3 font-[var(--font-display)] text-3xl sm:text-4xl font-bold text-navy">
              Built for the Complexity of Indian Finance
            </h2>
          </ScrollReveal>

          {/* Agentic AI highlight */}
          <ScrollReveal>
            <div className="mt-10 bg-navy rounded-2xl p-8 sm:p-10 text-white">
              <p className="text-sm font-semibold text-amber uppercase tracking-wide mb-3">
                Agentic AI Workflow
              </p>
              <h3 className="font-[var(--font-display)] text-2xl sm:text-3xl font-bold">
                95% Accuracy on Invoices Across 22 Indian Languages
              </h3>
              <p className="mt-4 text-white/70 text-lg leading-relaxed max-w-3xl">
                Vakya&apos;s AI agents read, extract, classify, and reconcile
                financial data autonomously. Not a rule-based tool. Not generic
                OCR. A purpose-built financial intelligence pipeline that
                understands Indian SME documents the way a CA does.
              </p>
            </div>
          </ScrollReveal>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: ScanSearch,
                title: "Indian SME Documents Are Hard",
                body: "Generic OCR tools fail on handwritten ledgers, multilingual invoices, and WhatsApp bank statement photos. Vakya\u2019s document understanding pipeline is trained specifically on Indian SME financial data \u2014 the formats, the languages, the chaos.",
              },
              {
                icon: Scale,
                title: "Built on Indian Regulatory Knowledge",
                body: "GST, TDS, Income Tax, MCA, ROC \u2014 our compliance engine understands Indian regulatory frameworks at depth. Not a US product localised for India. Built from the ground up for Indian finance.",
              },
              {
                icon: Users,
                title: "Your Clients Come With You",
                body: "We sell to CA firms, not to SMEs directly. One firm onboarded brings 50 client companies onto the platform. You gain capacity. You take more clients. Your revenue goes up.",
              },
            ].map((card) => (
              <ScrollReveal key={card.title}>
                <div className="bg-warm-gray rounded-xl p-6 border border-border h-full">
                  <card.icon size={28} className="text-amber" />
                  <h3 className="mt-4 font-[var(--font-display)] text-lg font-bold text-navy">
                    {card.title}
                  </h3>
                  <p className="mt-3 text-sm text-text-secondary leading-relaxed">
                    {card.body}
                  </p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Our Foundation */}
      <section className="py-20 px-6 bg-warm-gray">
        <div className="max-w-[800px] mx-auto">
          <ScrollReveal>
            <p className="section-label">Our Foundation</p>
            <h2 className="mt-3 font-[var(--font-display)] text-3xl sm:text-4xl font-bold text-navy">
              We Did Not Find This Problem in a Market Research Report
            </h2>
            <p className="mt-6 text-text-secondary leading-relaxed">
              We found this problem at 11pm, sitting inside a CA firm, staring
              at an 800-row Excel sheet that should not exist. Before writing a
              line of code, we manually processed the complete financial
              workflow for real Indian SMEs — every feature in Vakya exists
              because we did the work ourselves first.
            </p>
          </ScrollReveal>
        </div>
      </section>

      {/* Institutions */}
      <section className="py-14 px-6">
        <div className="max-w-[1200px] mx-auto text-center">
          <ScrollReveal>
            <p className="text-xs font-semibold tracking-widest uppercase text-text-dim mb-6">
              Founded by Researchers From
            </p>
            <div className="flex flex-wrap justify-center gap-8 sm:gap-14 text-text-dim text-sm font-medium">
              <span>IIT Madras</span>
              <span>IIM Shillong</span>
              <span>NISM (SEBI)</span>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-20 px-6 bg-navy text-white text-center">
        <div className="max-w-[800px] mx-auto">
          <ScrollReveal>
            <h2 className="font-[var(--font-display)] text-3xl sm:text-4xl font-bold">
              Ready to Stop Preparing and Start Reviewing?
            </h2>
            <p className="mt-4 text-white/70 text-lg">
              Request a demo and see Vakya working on real financial documents.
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
