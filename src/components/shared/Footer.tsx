'use client';

import Link from 'next/link';
import { Container } from '@/components/ui/Container';
import { footerLinks, SITE_CONFIG, FEATURE_FLAGS } from '@/lib/constants';

export default function Footer() {
  return (
    <footer className="bg-white text-gray-900 border-t border-gray-200">
      <Container>
        <div className="py-10 grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-(--accent-primary) text-white font-black text-base tracking-tighter shadow-sm">
                KN
              </span>
              <div className="flex flex-col leading-none">
                <span className="font-black text-lg tracking-tighter uppercase text-gray-900">
                  Khandwa News Portal
                </span>
                <span className="text-[10px] font-bold text-gray-500 tracking-[0.2em] uppercase mt-1">
                  Khandwa &amp; Nimar Desk
                </span>
              </div>
            </Link>
            <p className="text-gray-600 text-sm leading-relaxed max-w-sm">
              Verified local news, civic updates, and regional stories across Khandwa and nearby Nimar regions.
            </p>
            <p className="text-xs text-gray-500 font-medium">
              {SITE_CONFIG.region} • {SITE_CONFIG.contactEmail}
            </p>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-sm font-black uppercase tracking-wider mb-4 flex items-center gap-2 text-gray-900">
              <span className="w-2 h-2 bg-(--accent-primary) rounded-full" />
              Categories
            </h3>
            <ul className="grid grid-cols-2 gap-y-2 gap-x-4">
              {footerLinks.categories.map((link) => (
                <li key={link.id}>
                  <Link
                    href={link.href}
                    className="text-sm text-gray-600 hover:text-(--accent-primary) transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/region/khandwa"
                  className="text-sm text-gray-600 hover:text-(--accent-primary) transition-colors"
                >
                  Khandwa City
                </Link>
              </li>
              <li>
                <Link
                  href="/region/nimar"
                  className="text-sm text-gray-600 hover:text-(--accent-primary) transition-colors"
                >
                  Nearby Regions
                </Link>
              </li>
            </ul>
          </div>

          {/* Portal Links */}
          <div>
            <h3 className="text-sm font-black uppercase tracking-wider mb-4 flex items-center gap-2 text-gray-900">
              <span className="w-2 h-2 bg-(--accent-primary) rounded-full" />
              Quick Links
            </h3>
            <ul className="grid grid-cols-2 gap-y-2 gap-x-4">
              <li>
                <Link href="/about" className="text-sm text-gray-600 hover:text-(--accent-primary) transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-sm text-gray-600 hover:text-(--accent-primary) transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/search" className="text-sm text-gray-600 hover:text-(--accent-primary) transition-colors">
                  Search News
                </Link>
              </li>
              <li>
                <Link href="/archive" className="text-sm text-gray-600 hover:text-(--accent-primary) transition-colors">
                  News Archive
                </Link>
              </li>
              <li>
                <Link href="/author-login" className="text-sm text-gray-600 hover:text-(--accent-primary) transition-colors">
                  Journalist Login
                </Link>
              </li>
              {FEATURE_FLAGS.enableVideos && (
                <li>
                  <Link href="/videos" className="text-sm text-gray-600 hover:text-(--accent-primary) transition-colors">
                    Video Bulletins
                  </Link>
                </li>
              )}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-200 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-gray-500 font-medium">
            © {new Date().getFullYear()} Khandwa News Portal. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link href="/privacy" className="text-xs text-gray-500 hover:text-(--accent-primary) transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="text-xs text-gray-500 hover:text-(--accent-primary) transition-colors">
              Terms of Service
            </Link>
          </div>
        </div>
      </Container>
    </footer>
  );
}
