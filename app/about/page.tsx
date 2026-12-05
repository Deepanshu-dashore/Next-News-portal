import type { Metadata } from 'next';
import Link from 'next/link';
import { Container } from '@/components/ui/Container';
import { SITE_CONFIG, FEATURE_FLAGS } from '@/src/lib/constants';

export const metadata: Metadata = {
  title: 'About Us',
  description:
    'Learn about Khandwa News Portal — a digital news platform publishing local news, events, and civic updates from Khandwa and nearby regions.',
};

export default function AboutPage() {
  return (
    <div className="pb-20">
      <section className="bg-linear-to-b from-black via-gray-900 to-red-950 text-white py-16 border-b-4 border-(--accent-primary)">
        <Container>
          <div className="max-w-4xl">
            <span className="inline-block px-3 py-1 bg-(--accent-primary) text-white text-xs font-black uppercase tracking-widest rounded mb-4">
              About The Portal
            </span>
            <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tight mb-4">
              {SITE_CONFIG.name}
            </h1>
            <p className="text-lg text-gray-300 leading-relaxed">
              A digital news platform focused on publishing and managing local news, events, updates, and civic information related to Khandwa, Omkareshwar, Pandhana, Harsud, Punasa, Khalwa, and nearby Nimar regions.
            </p>
          </div>
        </Container>
      </section>

      <Container>
        <div className="py-12 grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white border border-gray-200 rounded-2xl p-8">
              <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tight mb-4">
                Our Editorial Mission
              </h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                Khandwa News Portal brings timely, verified reporting from across Khandwa district and neighbouring Nimar communities. From municipal updates and educational announcements at institutions like Dr. C. V. Raman University to agricultural markets, local sports, and regional politics, we put local citizens first.
              </p>
              <p className="text-gray-700 leading-relaxed">
                Our publishing workflow connects field journalists, senior editors, and administrators through a role-based Content Management System ensuring every story is reviewed before going live and preserved in our searchable Published News Archive.
              </p>
            </div>

            <div className="bg-white border border-gray-200 rounded-2xl p-8">
              <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tight mb-4">
                Platform Capabilities
              </h2>
              <ul className="grid sm:grid-cols-2 gap-3 text-sm text-gray-700">
                {[
                  'Breaking & Featured Local News',
                  'Category Beats (Politics, Education, Sports, Business, Local News)',
                  'Journalist, Editor & Admin Login',
                  'Content Approval & Publishing Workflow',
                  FEATURE_FLAGS.enableVideos ? 'Image & Video News Uploads' : 'Image News Uploads',
                  'Search by Title & Category',
                  'Reader Comments & Likes',
                  'Published & Historical News Archive',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5 bg-gray-50 p-3 rounded-lg border border-gray-100">
                    <span className="w-2 h-2 mt-1.5 rounded-full bg-(--accent-primary) shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <aside className="space-y-6">
            <div className="bg-gray-50 border border-gray-200 rounded-2xl p-6 space-y-4">
              <h3 className="text-lg font-black uppercase tracking-tight text-gray-900">
                Academic &amp; Program Details
              </h3>
              <div className="text-sm text-gray-700 space-y-2">
                <p><strong>Program:</strong> {SITE_CONFIG.program}</p>
                <p><strong>Institution:</strong> {SITE_CONFIG.institution}</p>
                <p><strong>Location:</strong> {SITE_CONFIG.region}</p>
                <p><strong>Contact:</strong> {SITE_CONFIG.phone}</p>
              </div>
              <div className="pt-2 flex flex-col gap-2">
                <Link
                  href="/archive"
                  className="w-full text-center py-2.5 bg-gray-900 text-white text-xs font-bold uppercase tracking-wider rounded-lg hover:bg-(--accent-primary) transition-colors"
                >
                  Browse News Archive
                </Link>
                <Link
                  href="/contact"
                  className="w-full text-center py-2.5 border border-gray-300 text-gray-800 text-xs font-bold uppercase tracking-wider rounded-lg hover:border-(--accent-primary) hover:text-(--accent-primary) transition-colors"
                >
                  Contact Editorial Desk
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </Container>
    </div>
  );
}
