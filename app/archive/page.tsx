'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Container } from '@/components/ui/Container';
import { getArchiveArticles } from '@/src/lib/api/article.api';
import { useActiveCategories } from '@/src/hooks/useCategories';
import { formatDate } from '@/lib/utils';

const MONTHS = [
  { value: 'all', label: 'All Months' },
  { value: '1', label: 'January' },
  { value: '2', label: 'February' },
  { value: '3', label: 'March' },
  { value: '4', label: 'April' },
  { value: '5', label: 'May' },
  { value: '6', label: 'June' },
  { value: '7', label: 'July' },
  { value: '8', label: 'August' },
  { value: '9', label: 'September' },
  { value: '10', label: 'October' },
  { value: '11', label: 'November' },
  { value: '12', label: 'December' },
];

export default function ArchivePage() {
  const [year, setYear] = useState('all');
  const [month, setMonth] = useState('all');
  const [category, setCategory] = useState('all');
  const [status, setStatus] = useState('all');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);

  const [articles, setArticles] = useState<any[]>([]);
  const [years, setYears] = useState<number[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const { data: categoriesData } = useActiveCategories();
  const categories = categoriesData?.data || [];

  useEffect(() => {
    const loadArchive = async () => {
      setLoading(true);
      try {
        const res = await getArchiveArticles({
          year,
          month,
          category,
          q,
          status,
          page,
          limit: 12,
        });
        setArticles(res.articles);
        setTotal(res.total);
        setTotalPages(res.totalPages);
        if (res.years?.length) {
          setYears(res.years);
        }
      } catch (err) {
        console.error('Error loading archive:', err);
        setArticles([]);
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(loadArchive, 150);
    return () => clearTimeout(timer);
  }, [year, month, category, status, q, page]);

  const currentYear = new Date().getFullYear();
  const yearOptions = years.length > 0 ? years : [currentYear, currentYear - 1];

  return (
    <div className="pb-20">
      <section className="bg-linear-to-b from-black via-gray-900 to-red-950 text-white py-16 border-b-4 border-(--accent-primary)">
        <Container>
          <div className="max-w-4xl">
            <span className="inline-block px-3 py-1 bg-(--accent-primary) text-white text-xs font-black uppercase tracking-widest rounded mb-4">
              Digital Newspaper Records
            </span>
            <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tight mb-4">
              Published News Archive
            </h1>
            <p className="text-lg text-gray-300">
              Explore chronological records of published and archived news stories from Khandwa and nearby regions.
            </p>
          </div>
        </Container>
      </section>

      <Container>
        <div className="py-10 space-y-8">
          {/* Filter Controls */}
          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="lg:col-span-2">
              <label className="block text-xs font-bold uppercase text-gray-500 mb-1.5">
                Search Headline
              </label>
              <input
                type="search"
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setPage(1);
                }}
                placeholder="Search archived stories..."
                className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-lg text-sm focus:border-(--accent-primary) outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-gray-500 mb-1.5">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setPage(1);
                }}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-300 rounded-lg text-sm focus:border-(--accent-primary) outline-none"
              >
                <option value="all">All Categories</option>
                {categories.map((cat: any) => (
                  <option key={cat._id} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-gray-500 mb-1.5">
                Year &amp; Month
              </label>
              <div className="flex gap-2">
                <select
                  value={year}
                  onChange={(e) => {
                    setYear(e.target.value);
                    setPage(1);
                  }}
                  className="w-1/2 px-2.5 py-2.5 bg-gray-50 border border-gray-300 rounded-lg text-sm focus:border-(--accent-primary) outline-none"
                >
                  <option value="all">Year</option>
                  {yearOptions.map((y) => (
                    <option key={y} value={String(y)}>
                      {y}
                    </option>
                  ))}
                </select>
                <select
                  value={month}
                  onChange={(e) => {
                    setMonth(e.target.value);
                    setPage(1);
                  }}
                  disabled={year === 'all'}
                  className="w-1/2 px-2.5 py-2.5 bg-gray-50 border border-gray-300 rounded-lg text-sm focus:border-(--accent-primary) outline-none disabled:opacity-50"
                >
                  {MONTHS.map((m) => (
                    <option key={m.value} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-gray-500 mb-1.5">
                Record Status
              </label>
              <select
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  setPage(1);
                }}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-300 rounded-lg text-sm focus:border-(--accent-primary) outline-none"
              >
                <option value="all">Published &amp; Archived</option>
                <option value="published">Published Only</option>
                <option value="archived">Archived Only</option>
              </select>
            </div>
          </div>

          {/* Results Count */}
          <div className="flex items-center justify-between border-b border-gray-200 pb-3">
            <p className="text-sm font-bold text-gray-700">
              Showing {articles.length} of {total} archived records
            </p>
            {(year !== 'all' || month !== 'all' || category !== 'all' || status !== 'all' || q) && (
              <button
                type="button"
                onClick={() => {
                  setYear('all');
                  setMonth('all');
                  setCategory('all');
                  setStatus('all');
                  setQ('');
                  setPage(1);
                }}
                className="text-xs font-bold uppercase text-(--accent-primary) hover:underline cursor-pointer"
              >
                Reset Filters
              </button>
            )}
          </div>

          {/* Archive List */}
          {loading ? (
            <div className="py-16 text-center">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-(--accent-primary) mx-auto mb-3" />
              <p className="text-sm text-gray-500">Loading news archive...</p>
            </div>
          ) : articles.length === 0 ? (
            <div className="py-16 text-center bg-gray-50 rounded-2xl border border-dashed border-gray-200">
              <p className="text-lg font-bold text-gray-800 mb-1">No archive records match your filters</p>
              <p className="text-sm text-gray-500">Try clearing the year, month, or category filter.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {articles.map((article) => (
                <Link
                  key={article.id}
                  href={`/article/${article.slug}`}
                  className="group bg-white border border-gray-200 rounded-2xl overflow-hidden hover:border-(--accent-primary) hover:shadow-lg transition-all flex flex-col"
                >
                  <div className="relative aspect-video bg-gray-100 overflow-hidden">
                    <Image
                      src={article.image}
                      alt={article.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <span
                      className={`absolute top-3 left-3 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider rounded ${
                        article.status === 'archived'
                          ? 'bg-gray-900/90 text-white'
                          : 'bg-(--accent-primary) text-white'
                      }`}
                    >
                      {article.status === 'archived' ? 'Archived' : article.category}
                    </span>
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="text-xs font-semibold text-gray-500 mb-2 flex items-center justify-between">
                      <span>{formatDate(article.publishedAt)}</span>
                      <span>{article.region || 'Khandwa'}</span>
                    </div>
                    <h2 className="text-lg font-bold text-gray-900 group-hover:text-(--accent-primary) transition-colors line-clamp-2 mb-2">
                      {article.title}
                    </h2>
                    <p className="text-sm text-gray-600 line-clamp-2 mb-4 flex-1">
                      {article.summary || article.excerpt}
                    </p>
                    <div className="text-xs font-semibold text-gray-500 pt-3 border-t border-gray-100 flex items-center justify-between">
                      <span>By {article.author?.name || 'Staff Reporter'}</span>
                      <span className="text-(--accent-primary) font-bold">Read →</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-4 py-2 border border-gray-300 rounded-lg text-xs font-bold uppercase disabled:opacity-40 cursor-pointer"
              >
                Previous
              </button>
              <span className="px-4 py-2 text-xs font-bold text-gray-600">
                Page {page} of {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="px-4 py-2 border border-gray-300 rounded-lg text-xs font-bold uppercase disabled:opacity-40 cursor-pointer"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </Container>
    </div>
  );
}
