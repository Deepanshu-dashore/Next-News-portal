'use client';

import { Container } from '@/components/ui/Container';
import { Input } from '@/components/ui/Input';
import { NewsCard } from '@/components/news/NewsCard';
import { searchArticles, getLatestArticles } from '@/src/lib/api/article.api';
import { useActiveCategories } from '@/src/hooks/useCategories';
import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';

function SearchContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialQuery = searchParams.get('q') || '';
  const initialCategory = searchParams.get('category') || 'all';

  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [filteredArticles, setFilteredArticles] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const { data: categoriesData } = useActiveCategories();
  const categories = categoriesData?.data || [];

  useEffect(() => {
    setSearchQuery(searchParams.get('q') || '');
    setSelectedCategory(searchParams.get('category') || 'all');
  }, [searchParams]);

  useEffect(() => {
    const fetchArticles = async () => {
      const hasQuery = searchQuery.trim().length >= 2;
      const hasCategory = selectedCategory && selectedCategory !== 'all';

      setIsLoading(true);
      try {
        if (hasQuery || hasCategory) {
          const results = await searchArticles(
            hasQuery ? searchQuery.trim() : '',
            hasCategory ? selectedCategory : ''
          );
          setFilteredArticles(results);
        } else {
          const latest = await getLatestArticles(20);
          setFilteredArticles(latest);
        }
      } catch (error) {
        console.error('Search error:', error);
        setFilteredArticles([]);
      } finally {
        setIsLoading(false);
      }
    };

    const timer = setTimeout(fetchArticles, 200);
    return () => clearTimeout(timer);
  }, [searchQuery, selectedCategory]);

  const handleCategorySelect = (slug: string) => {
    setSelectedCategory(slug);
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    if (slug && slug !== 'all') params.set('category', slug);
    router.replace(`/search${params.toString() ? `?${params.toString()}` : ''}`);
  };

  return (
    <div className="pb-20">
      {/* Search Header */}
      <div className="bg-linear-to-b from-black via-black to-red-900 text-white py-16 border-b-4 border-gray-200 relative">
        <div
          style={{ backgroundImage: `url('/design.svg')` }}
          className="pointer-events-none absolute inset-0 bg-repeat opacity-[0.07]"
          aria-hidden
        />
        <Container className="relative z-20">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl text-white md:text-5xl font-black mb-4 uppercase tracking-tighter">
              Search Khandwa News
            </h1>
            <p className="text-gray-300 mb-8 font-medium">
              Search local stories, events, and updates by article title and category
            </p>

            <div className="flex flex-col sm:flex-row gap-3">
              <Input
                type="search"
                placeholder="Search news by title or keyword..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-13 text-base bg-white text-gray-900 border-none focus:ring-2 focus:ring-(--accent-primary) flex-1"
              />
              <select
                value={selectedCategory}
                onChange={(e) => handleCategorySelect(e.target.value)}
                className="h-13 px-4 rounded-lg bg-white text-gray-900 font-semibold text-sm border-none outline-none min-w-[200px]"
                aria-label="Filter by category"
              >
                <option value="all">All Categories</option>
                {categories.map((cat: any) => (
                  <option key={cat._id} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Category Quick Filter Pills */}
            {categories.length > 0 && (
              <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCategorySelect('all')}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                    selectedCategory === 'all'
                      ? 'bg-(--accent-primary) text-white'
                      : 'bg-white/10 text-gray-200 hover:bg-white/20'
                  }`}
                >
                  All
                </button>
                {categories.map((cat: any) => (
                  <button
                    key={cat._id}
                    type="button"
                    onClick={() => handleCategorySelect(cat.slug)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                      selectedCategory === cat.slug
                        ? 'bg-(--accent-primary) text-white'
                        : 'bg-white/10 text-gray-200 hover:bg-white/20'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        </Container>
      </div>

      <Container>
        <div className="py-12">
          {/* Results Header */}
          <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b-2 border-gray-100 pb-4">
            <div>
              <h2 className="text-2xl font-black text-(--text-primary) uppercase tracking-tighter">
                {searchQuery.trim()
                  ? `Results for "${searchQuery.trim()}"`
                  : selectedCategory !== 'all'
                  ? `Category: ${categories.find((c: any) => c.slug === selectedCategory)?.name || selectedCategory}`
                  : 'Latest Published News'}
              </h2>
              <p className="text-sm text-gray-500 mt-1 font-medium">
                {isLoading ? 'Searching...' : `${filteredArticles.length} ${filteredArticles.length === 1 ? 'article' : 'articles'} found`}
              </p>
            </div>
            {(searchQuery || selectedCategory !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  handleCategorySelect('all');
                }}
                className="text-xs font-bold uppercase tracking-wider text-(--accent-primary) hover:underline cursor-pointer"
              >
                Clear Filters
              </button>
            )}
          </div>

          {/* Results Grid */}
          {isLoading ? (
            <div className="py-16 text-center">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-(--accent-primary) mx-auto mb-3" />
              <p className="text-sm text-gray-500">Searching Khandwa News Portal...</p>
            </div>
          ) : filteredArticles.length > 0 ? (
            <div className="space-y-1">
              {filteredArticles.map((article) => (
                <div key={article.id} className="bg-white border-b border-gray-100 last:border-b-0">
                  <NewsCard article={article} />
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">No matching news found</h3>
              <p className="text-gray-500">Try another title keyword or choose a different category.</p>
            </div>
          )}
        </div>
      </Container>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
        </div>
      }
    >
      <SearchContent />
    </Suspense>
  );
}
