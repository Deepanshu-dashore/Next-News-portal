'use client';
import Link from 'next/link';
import { Container } from '@/components/ui/Container';
import { footerLinks, SITE_CONFIG } from '@/lib/constants';
import { useActiveCategories } from '@/src/hooks/useCategories';
import { useState, useEffect } from 'react';
import apiClient from '@/src/lib/axios';

export default function Footer() {
  const { data: categoriesData, isLoading: categoriesLoading } = useActiveCategories();
  const [latestHeadlines, setLatestHeadlines] = useState<{ title: string; slug: string }[]>([]);
  const [headlinesLoading, setHeadlinesLoading] = useState(true);
  const activeCategories = categoriesData?.data || [];

  useEffect(() => {
    const fetchLatestHeadlines = async () => {
      try {
        const response = await apiClient.get('/article/latest/titles?limit=20');
        if (response.data.success) {
          setLatestHeadlines(response.data.data);
        }
      } catch (error) {
        console.error('Error fetching latest headlines:', error);
      } finally {
        setHeadlinesLoading(false);
      }
    };

    fetchLatestHeadlines();
  }, []);

  return (
    <footer className="bg-white text-gray-900 border-t border-gray-200">
      <Container>
        <div className="py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand Column */}
          <div className="space-y-6">
            <Link href="/" className="flex items-center gap-3">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-(--accent-primary) text-white font-black text-xl tracking-tighter shadow-sm">
                KN
              </span>
              <div className="flex flex-col leading-none">
                <span className="font-black text-xl tracking-tighter uppercase text-gray-900">
                  Khandwa News Portal
                </span>
                <span className="text-[10px] font-bold text-gray-500 tracking-[0.2em] uppercase mt-1">
                  Khandwa &amp; Nimar Desk
                </span>
              </div>
            </Link>
            <p className="text-gray-600 text-sm leading-relaxed font-medium">
              A dedicated digital news platform publishing verified local news, civic updates, campus events, and stories across Khandwa, Omkareshwar, Pandhana, Harsud, and nearby regions.
            </p>
            <div className="text-xs text-gray-500 space-y-1">
              <p className="font-semibold text-gray-700">{SITE_CONFIG.region}</p>
              <p>Editorial Desk: {SITE_CONFIG.contactEmail}</p>
              <p>Helpline: {SITE_CONFIG.phone}</p>
            </div>
          </div>

          {/* Sections */}
          <div>
            <h3 className="text-lg font-black uppercase tracking-tight mb-6 flex items-center gap-2">
              <span className="w-2 h-2 bg-(--accent-primary) rounded-full"></span>
              News Categories
            </h3>
            <ul className="space-y-2">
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
            <h3 className="text-lg font-black uppercase tracking-tight mb-6 flex items-center gap-2">
              <span className="w-2 h-2 bg-(--accent-primary) rounded-full"></span>
              Portal &amp; Policies
            </h3>
            <ul className="space-y-2">
              {footerLinks.about.map((link) => (
                <li key={link.label}>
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
                  href="/search"
                  className="text-sm text-gray-600 hover:text-(--accent-primary) transition-colors"
                >
                  Search News
                </Link>
              </li>
              <li>
                <Link
                  href="/videos"
                  className="text-sm text-gray-600 hover:text-(--accent-primary) transition-colors"
                >
                  Video Bulletins
                </Link>
              </li>
            </ul>
          </div>

          {/* Academic & Newsroom Info */}
          <div className="flex flex-col gap-4 text-sm text-gray-600">
            <h3 className="text-lg font-black uppercase tracking-tight flex items-center gap-2 text-gray-900">
              <span className="w-2 h-2 bg-(--accent-primary) rounded-full"></span>
              Newsroom &amp; Project
            </h3>
            <p className="leading-relaxed">
              Built as part of the <span className="font-semibold text-gray-900">{SITE_CONFIG.program}</span> at{' '}
              <span className="font-semibold text-gray-900">{SITE_CONFIG.institution}</span> to deliver fast, accessible regional journalism for Khandwa.
            </p>
            <div className="rounded-xl bg-gray-50 border border-gray-200 p-4 text-xs space-y-1.5">
              <p className="font-bold text-gray-900 uppercase tracking-wider">Quick Access</p>
              <div className="flex flex-col gap-1.5">
                <Link href="/author-login" className="text-(--accent-primary) font-semibold hover:underline">
                  Journalist &amp; Editor Login →
                </Link>
                <Link href="/archive" className="text-gray-700 font-semibold hover:text-(--accent-primary)">
                  Browse Published Archive →
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-12">
          <section className="rounded-3xl border border-gray-200 bg-gray-50 p-10">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <h3 className="text-xl font-black uppercase tracking-tight text-gray-900">Explore Categories</h3>
              <span className="text-sm font-medium text-gray-500">Local news, politics, education, sports &amp; business</span>
            </div>
            <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-y-3 gap-x-8 text-sm text-gray-600">
              {categoriesLoading ? (
                <div className="col-span-full flex items-center justify-center py-4">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-400"></div>
                </div>
              ) : activeCategories.length > 0 ? (
                activeCategories.map((category) => (
                  <Link
                    key={category._id}
                    href={`/category/${category.slug}`}
                    className="hover:text-(--accent-primary) transition-colors"
                  >
                    {category.name}
                  </Link>
                ))
              ) : (
                <p className="col-span-full text-center text-gray-400">No categories available</p>
              )}
            </div>
          </section>

          <section className="rounded-3xl border border-gray-200 bg-gray-50 p-10">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <h3 className="text-xl font-black uppercase tracking-tight text-gray-900">Latest Khandwa Headlines</h3>
              <span className="text-sm font-medium text-gray-500">Fresh local updates &amp; regional reports</span>
            </div>
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-y-4 gap-x-10 text-sm text-gray-600">
              {headlinesLoading ? (
                <div className="col-span-full flex items-center justify-center py-4">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-400"></div>
                </div>
              ) : latestHeadlines.length > 0 ? (
                latestHeadlines.map((headline, idx) => (
                  <Link
                    key={`${headline.slug}-${idx}`}
                    href={`/article/${headline.slug}`}
                    className="hover:text-(--accent-primary) transition-colors line-clamp-1"
                  >
                    {headline.title}
                  </Link>
                ))
              ) : (
                <p className="col-span-full text-center text-gray-400">No headlines available</p>
              )}
            </div>
          </section>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-200 py-8 flex flex-col md:flex-row items-center justify-between gap-4 mt-12">
          <p className="text-xs text-gray-500 font-medium">
            © {new Date().getFullYear()} Khandwa News Portal. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link href="/archive" className="text-xs text-gray-500 hover:text-(--accent-primary) transition-colors">News Archive</Link>
            <Link href="/privacy" className="text-xs text-gray-500 hover:text-(--accent-primary) transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="text-xs text-gray-500 hover:text-(--accent-primary) transition-colors">Terms of Service</Link>
          </div>
        </div>
      </Container>
    </footer>
  );
}
