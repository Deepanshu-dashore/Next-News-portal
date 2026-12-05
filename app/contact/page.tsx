import type { Metadata } from 'next';
import Link from 'next/link';
import { Container } from '@/components/ui/Container';
import { SITE_CONFIG } from '@/src/lib/constants';

export const metadata: Metadata = {
  title: 'Contact Us',
  description:
    'Contact the Khandwa News Portal editorial desk, submit local news tips, or connect with our team in Khandwa, Madhya Pradesh.',
};

export default function ContactPage() {
  return (
    <div className="pb-20">
      <section className="bg-linear-to-b from-black via-gray-900 to-red-950 text-white py-16 border-b-4 border-(--accent-primary)">
        <Container>
          <div className="max-w-3xl">
            <span className="inline-block px-3 py-1 bg-(--accent-primary) text-white text-xs font-black uppercase tracking-widest rounded mb-4">
              Newsroom Desk
            </span>
            <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tight mb-4">
              Contact Khandwa News Portal
            </h1>
            <p className="text-lg text-gray-300">
              Share local news tips, community event notices, corrections, or journalist inquiries with our Khandwa desk.
            </p>
          </div>
        </Container>
      </section>

      <Container>
        <div className="py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white border border-gray-200 rounded-2xl p-6 space-y-2">
            <p className="text-xs font-black uppercase tracking-widest text-(--accent-primary)">Editorial Desk</p>
            <h2 className="text-xl font-bold text-gray-900">News &amp; Press Releases</h2>
            <p className="text-sm text-gray-600">Send local stories, campus announcements, and event coverage requests.</p>
            <p className="text-sm font-semibold text-gray-900 pt-2">{SITE_CONFIG.contactEmail}</p>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-6 space-y-2">
            <p className="text-xs font-black uppercase tracking-widest text-(--accent-primary)">Phone &amp; Helpline</p>
            <h2 className="text-xl font-bold text-gray-900">Khandwa Bureau</h2>
            <p className="text-sm text-gray-600">Available Monday to Saturday, 9:00 AM – 6:00 PM IST.</p>
            <p className="text-sm font-semibold text-gray-900 pt-2">{SITE_CONFIG.phone}</p>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-6 space-y-2">
            <p className="text-xs font-black uppercase tracking-widest text-(--accent-primary)">Location</p>
            <h2 className="text-xl font-bold text-gray-900">Khandwa, M.P.</h2>
            <p className="text-sm text-gray-600">{SITE_CONFIG.institution}</p>
            <p className="text-sm font-semibold text-gray-900 pt-2">{SITE_CONFIG.program}</p>
          </div>
        </div>

        <div className="bg-gray-50 border border-gray-200 rounded-2xl p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h3 className="text-xl font-black text-gray-900 uppercase tracking-tight">
              Are you a Journalist or Editor?
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              Sign in to the Khandwa News Portal CMS to submit articles, upload media, or manage approvals.
            </p>
          </div>
          <Link
            href="/author-login"
            className="px-6 py-3 bg-(--accent-primary) text-white text-xs font-bold uppercase tracking-widest rounded-lg hover:bg-red-700 transition-colors shrink-0"
          >
            Go to Portal Login
          </Link>
        </div>
      </Container>
    </div>
  );
}
