import Link from "next/link";

export function Footer() {
  return (
    <footer className="bg-navy text-white">
      <div className="max-w-[1200px] mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Logo & tagline */}
          <div>
            <span className="font-[var(--font-display)] text-xl font-bold">
              Vakya
            </span>
            <p className="mt-2 text-sm text-white/60">
              Financial Automation for CA Firms
            </p>
          </div>

          {/* Links */}
          <div className="flex gap-8">
            <div className="space-y-2">
              <Link
                href="/product"
                className="block text-sm text-white/70 hover:text-white transition-colors"
              >
                Product
              </Link>
              <Link
                href="/pricing"
                className="block text-sm text-white/70 hover:text-white transition-colors"
              >
                Pricing
              </Link>
            </div>
            <div className="space-y-2">
              <Link
                href="/team"
                className="block text-sm text-white/70 hover:text-white transition-colors"
              >
                Team
              </Link>
              <Link
                href="/contact"
                className="block text-sm text-white/70 hover:text-white transition-colors"
              >
                Contact
              </Link>
            </div>
          </div>

          {/* Contact */}
          <div>
            <a
              href="mailto:reachvivekd@gmail.com"
              className="text-sm text-white/70 hover:text-white transition-colors"
            >
              reachvivekd@gmail.com
            </a>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 text-xs text-white/40">
          &copy; 2026 Vakya Intelligence Private Limited. All rights reserved.
          Registered in India.
        </div>
      </div>
    </footer>
  );
}
