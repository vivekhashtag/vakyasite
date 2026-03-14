import type { Metadata } from "next";
import { ScrollReveal } from "@/components/ScrollReveal";
import { ProductCarousel } from "@/components/ProductCarousel";
import Link from "next/link";
import {
  Landmark,
  FileText,
  Receipt,
  FolderOpen,
  ScanSearch,
  Globe,
  ShieldCheck,
  Bot,
  CheckCircle,
  Loader,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Product — Vakya",
  description:
    "The complete financial automation pipeline. From raw financial documents to filed returns — every step automated, every output audit-ready.",
  openGraph: {
    title: "Product — Vakya",
    description:
      "The complete financial automation pipeline for CA firms in India.",
  },
};

export default function ProductPage() {
  return (
    <>
      {/* Hero */}
      <section className="pt-28 pb-16 px-6">
        <div className="max-w-[1200px] mx-auto text-center">
          <ScrollReveal>
            <h1 className="font-[var(--font-display)] text-4xl sm:text-5xl font-extrabold text-navy">
              The Complete Financial Automation Pipeline
            </h1>
            <p className="mt-5 text-lg text-text-secondary max-w-2xl mx-auto">
              From raw financial documents to filed returns — every step
              automated, every output audit-ready, every filing compliant.
            </p>
          </ScrollReveal>
        </div>
      </section>

      {/* Interactive Pipeline Carousel */}
      <section className="py-16 px-6 bg-warm-gray">
        <div className="max-w-[1200px] mx-auto">
          <ScrollReveal>
            <p className="section-label text-center">See It In Action</p>
            <h2 className="mt-3 font-[var(--font-display)] text-3xl font-bold text-navy text-center mb-12">
              Walk Through the Entire Pipeline
            </h2>
          </ScrollReveal>
          <ScrollReveal variant="fade-scale" delay={200}>
            <ProductCarousel />
          </ScrollReveal>
        </div>
      </section>

      {/* Inputs */}
      <section className="py-20 px-6">
        <div className="max-w-[1200px] mx-auto">
          <ScrollReveal>
            <h2 className="font-[var(--font-display)] text-3xl font-bold text-navy">
              Start With What You Already Have
            </h2>
          </ScrollReveal>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Landmark,
                title: "Bank Statements",
                body: "Statements from any Indian bank in any format — PDF export, net banking download, or scanned copy.",
              },
              {
                icon: FileText,
                title: "Sales Invoices",
                body: "Customer invoices in any format — Tally-generated PDFs, Word documents, handwritten receipts, multilingual documents.",
              },
              {
                icon: Receipt,
                title: "Purchase Invoices",
                body: "Vendor bills, expense receipts, cash memos — structured or unstructured, registered or unregistered dealers.",
              },
              {
                icon: FolderOpen,
                title: "Prior Year Financials",
                body: "Previous Balance Sheet and P&L used as the opening foundation — correct opening balances applied automatically.",
              },
            ].map((card) => (
              <ScrollReveal key={card.title}>
                <div className="bg-warm-gray rounded-xl p-6 border border-border h-full">
                  <card.icon size={24} className="text-amber" />
                  <h3 className="mt-3 font-[var(--font-display)] font-bold text-navy">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-sm text-text-secondary leading-relaxed">
                    {card.body}
                  </p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Outputs */}
      <section className="py-20 px-6 bg-warm-gray">
        <div className="max-w-[1200px] mx-auto">
          <ScrollReveal>
            <h2 className="font-[var(--font-display)] text-3xl font-bold text-navy mb-10">
              What Vakya Produces
            </h2>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <ScrollReveal variant="fade-left">
              <div className="bg-white rounded-xl p-8 border border-border h-full">
                <h3 className="font-[var(--font-display)] text-xl font-bold text-navy mb-4">
                  Financial Statements
                </h3>
                <ul className="space-y-3">
                  {[
                    "Trial Balance",
                    "Profit and Loss Statement",
                    "Balance Sheet",
                    "Cash Flow Statement",
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-3 text-text-secondary">
                      <CheckCircle size={16} className="text-success shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-sm text-text-dim">
                  All prepared meeting applicable accounting standards and
                  regulatory requirements.
                </p>
              </div>
            </ScrollReveal>

            <ScrollReveal variant="fade-right" delay={100}>
              <div className="bg-white rounded-xl p-8 border border-border h-full">
                <h3 className="font-[var(--font-display)] text-xl font-bold text-navy mb-4">
                  Statutory Returns
                </h3>
                <ul className="space-y-3">
                  {[
                    "GSTR-1 (Outward supplies return)",
                    "GSTR-3B (Summary return with net GST payable)",
                    "GSTR-2A Reconciliation (Purchase invoices vs vendor filings)",
                    "TDS Returns",
                    "Income Tax Computation",
                    "ROC / MCA Filing Inputs",
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-3 text-text-secondary">
                      <CheckCircle size={16} className="text-success shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-sm text-text-dim">
                  Filed directly to GSTN, Income Tax e-filing portal, and MCA21.
                </p>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Technology */}
      <section className="py-20 px-6">
        <div className="max-w-[1200px] mx-auto">
          <ScrollReveal>
            <h2 className="font-[var(--font-display)] text-3xl font-bold text-navy">
              Why Financial Document Automation Is Hard
            </h2>
          </ScrollReveal>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {[
              {
                icon: ScanSearch,
                title: "Document Intelligence",
                body: "Our pipeline combines OCR, layout-aware document models, and AI reasoning to extract structured financial data from unstructured Indian SME documents. Handwritten entries. Multilingual invoices. Scanned receipts. All handled.",
              },
              {
                icon: Globe,
                title: "Indian Language Processing",
                body: "Sarvam AI models process financial documents in Hindi, Tamil, Gujarati, Kannada, Marathi, and other Indian languages — ensuring no document is rejected due to language.",
              },
              {
                icon: ShieldCheck,
                title: "Regulatory Intelligence",
                body: "A compliance engine built on deep Indian regulatory knowledge — GST council rules, Income Tax Act, Companies Act, MCA circulars, TDS provisions. Updated as regulations change.",
              },
              {
                icon: Bot,
                title: "Agentic Workflow",
                body: "LangGraph-orchestrated AI agents handle each stage of the pipeline autonomously — ingesting documents, extracting data, generating financials, and preparing filings without manual intervention.",
              },
            ].map((pillar) => (
              <ScrollReveal key={pillar.title}>
                <div className="bg-warm-gray rounded-xl p-6 border border-border h-full">
                  <pillar.icon size={24} className="text-amber" />
                  <h3 className="mt-3 font-[var(--font-display)] font-bold text-navy">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm text-text-secondary leading-relaxed">
                    {pillar.body}
                  </p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Development Status */}
      <section className="py-20 px-6 bg-warm-gray">
        <div className="max-w-[800px] mx-auto">
          <ScrollReveal>
            <h2 className="font-[var(--font-display)] text-3xl font-bold text-navy mb-8">
              Current Capabilities
            </h2>
          </ScrollReveal>

          <div className="space-y-4">
            {[
              {
                status: "done",
                text: "Bank statement ingestion and data extraction",
              },
              {
                status: "done",
                text: "Financial statement generation from structured data",
              },
              {
                status: "testing",
                text: "Invoice ingestion and classification",
              },
              {
                status: "testing",
                text: "Bank reconciliation",
              },
              { status: "progress", text: "Return preparation layer" },
              { status: "progress", text: "CA firm review interface" },
            ].map((item) => (
              <ScrollReveal key={item.text}>
                <div className="flex items-center gap-3">
                  {item.status === "done" && (
                    <CheckCircle size={18} className="text-success shrink-0" />
                  )}
                  {item.status === "testing" && (
                    <Loader size={18} className="text-amber shrink-0" />
                  )}
                  {item.status === "progress" && (
                    <Loader size={18} className="text-amber shrink-0" />
                  )}
                  <span className="text-text-secondary">{item.text}</span>
                  <span className="text-xs text-text-dim ml-auto whitespace-nowrap">
                    {item.status === "done" && "Working"}
                    {item.status === "testing" && "In testing"}
                    {item.status === "progress" && "In development"}
                  </span>
                </div>
              </ScrollReveal>
            ))}
          </div>

          <ScrollReveal>
            <p className="mt-8 text-sm text-text-secondary leading-relaxed bg-white rounded-xl p-6 border border-border">
              Vakya is currently in active development. We are working with CA
              firms in Mumbai to validate the pipeline on real financial
              documents. If you are a CA firm interested in being an early pilot
              partner, we would like to hear from you.
            </p>
            <div className="mt-6">
              <Link
                href="/contact"
                className="inline-block bg-amber text-white font-semibold px-6 py-3 rounded-lg hover:bg-amber-dark transition-colors text-sm"
              >
                Become a Pilot Partner
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </>
  );
}
