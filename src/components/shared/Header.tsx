'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { Container } from '@/components/ui/Container';
import { Input } from '@/components/ui/Input';
import { TopBar } from './TopBar';
import { useTopCategories } from '@/src/hooks/useCategories';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/src/contexts/AuthContext';
import { FEATURE_FLAGS } from '@/src/lib/constants';

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useAuth();
  const { data: categoriesData } = useTopCategories(8);
  const categories = categoriesData?.data || [];

  const scrollToNewsletter = () => {
    const element = document.getElementById('newsletter-section');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 100);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchTerm.trim()) params.set('q', searchTerm.trim());
    if (selectedCategory) params.set('category', selectedCategory);
    if (searchTerm.trim().length >= 2 || selectedCategory) {
      setShowSearch(false);
      router.push(`/search?${params.toString()}`);
    }
  };

  return (
    <header className="w-full z-50">
      <TopBar />

      {/* Main Header / Masthead Section */}
      <div className="bg-white border-b border-gray-200 py-4 md:py-5">
        <Container>
          <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-4 md:gap-6">
            <div className="hidden md:flex flex-col gap-1 min-w-0">
              <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-(--accent-primary)">
                <span className="flex h-2 w-2 rounded-full bg-(--accent-primary) animate-pulse shrink-0" />
                Live Local Desk
              </div>
              <p className="text-[11px] font-bold text-(--text-muted) truncate">
                Khandwa, Omkareshwar, Pandhana, Harsud &amp; Nimar
              </p>
            </div>

            <div className="flex justify-center">
              <Link href="/" className="group flex items-center gap-3 text-left">
                <span className="inline-flex h-11 w-11 md:h-12 md:w-12 shrink-0 items-center justify-center rounded-xl bg-(--accent-primary) text-white font-black text-lg md:text-xl tracking-tighter shadow-md ring-2 ring-red-100 group-hover:bg-gray-900 group-hover:ring-gray-200 transition-all">
                  KN
                </span>
                <div className="flex flex-col leading-none">
                  <span className="font-black text-xl sm:text-2xl lg:text-3xl tracking-tight uppercase text-gray-900 whitespace-nowrap">
                    Khandwa <span className="text-(--accent-primary)">News</span> Portal
                  </span>
                  <span className="text-[10px] font-bold text-gray-500 tracking-[0.22em] uppercase mt-1.5 whitespace-nowrap">
                    Local &amp; Regional Digital Edition
                  </span>
                </div>
              </Link>
            </div>

            <div className="flex justify-center md:justify-end items-center gap-2.5 shrink-0">
              {pathname === '/' && (
                <button
                  onClick={scrollToNewsletter}
                  className="px-4 py-2 bg-(--accent-primary) text-white font-bold rounded-lg hover:bg-red-700 transition-colors text-xs uppercase tracking-widest cursor-pointer whitespace-nowrap"
                >
                  Subscribe
                </button>
              )}
              <Link
                href={user ? (['admin', 'editor', 'author'].includes(user.role) ? '/dashboard' : '/archive') : '/author-login'}
                className="px-4 py-2 border border-gray-300 text-gray-800 font-bold rounded-lg hover:border-(--accent-primary) hover:text-(--accent-primary) transition-colors text-xs uppercase tracking-wider whitespace-nowrap"
              >
                {user ? (['admin', 'editor', 'author'].includes(user.role) ? 'CMS Panel' : 'Archive') : 'Portal Login'}
              </Link>
            </div>
          </div>
        </Container>
      </div>

      {/* Navigation */}
      <nav
        className={`bg-white transition-all duration-300 z-50 ${
          isScrolled
            ? 'fixed top-0 left-0 right-0 shadow-xl py-2 border-b-2 border-(--accent-primary)'
            : 'border-b border-gray-100 py-3'
        }`}
      >
        <Container>
          <div className="flex items-center justify-between gap-4">
            <Link
              href="/"
              className={`flex items-center gap-2 transition-all duration-300 shrink-0 ${
                isScrolled ? 'opacity-100 w-auto' : 'opacity-0 w-0 overflow-hidden invisible'
              }`}
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded bg-(--accent-primary) text-white font-black text-xs">
                KN
              </span>
              <span className="font-black text-sm uppercase tracking-tight text-gray-900 hidden sm:inline">
                Khandwa News
              </span>
            </Link>

            <div className="flex items-center gap-1 md:gap-2 overflow-x-auto no-scrollbar py-1">
              <Link
                href="/"
                className="px-3 py-1 text-xs font-black uppercase tracking-widest text-gray-600 hover:text-(--accent-primary) transition-colors whitespace-nowrap"
              >
                Home
              </Link>
              <Link
                href="/region/khandwa"
                className="px-3 py-1 text-xs font-black uppercase tracking-widest text-gray-600 hover:text-(--accent-primary) transition-colors whitespace-nowrap"
              >
                Khandwa
              </Link>
              <Link
                href="/region/nimar"
                className="px-3 py-1 text-xs font-black uppercase tracking-widest text-gray-600 hover:text-(--accent-primary) transition-colors whitespace-nowrap"
              >
                Nearby Regions
              </Link>
              {categories
                .filter((cat: any) => cat.isActive)
                .slice(0, 5)
                .map((category: any) => (
                  <Link
                    key={category._id}
                    href={`/category/${category.slug}`}
                    className="px-3 py-1 text-xs font-black uppercase tracking-widest text-gray-600 hover:text-(--accent-primary) transition-colors whitespace-nowrap"
                  >
                    {category.name}
                  </Link>
                ))}
              {FEATURE_FLAGS.enableVideos && (
                <Link
                  href="/videos"
                  className="px-3 py-1 text-xs font-black uppercase tracking-widest text-gray-600 hover:text-(--accent-primary) transition-colors whitespace-nowrap"
                >
                  Videos
                </Link>
              )}
              <Link
                href="/archive"
                className="px-3 py-1 text-xs font-black uppercase tracking-widest text-gray-600 hover:text-(--accent-primary) transition-colors whitespace-nowrap"
              >
                Archive
              </Link>
              <Link
                href="/categories"
                className="px-3.5 py-1 text-xs font-black uppercase tracking-widest text-(--accent-primary) hover:text-gray-900 transition-colors whitespace-nowrap border border-(--accent-primary) rounded-full"
              >
                All Categories
              </Link>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => setShowSearch(!showSearch)}
                className="p-2.5 hover:bg-gray-100 rounded-full transition-colors group cursor-pointer"
                aria-label="Search news by title and category"
              >
                <svg className="w-5 h-5 text-gray-600 group-hover:text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </button>
            </div>
          </div>

          {/* Search Bar Overlay (Title + Category) */}
          {showSearch && (
            <div className="py-4 border-t border-gray-100 animate-in fade-in slide-in-from-top-2 duration-300">
              <form
                onSubmit={handleSearchSubmit}
                className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 max-w-4xl mx-auto"
              >
                <div className="relative flex-1 flex items-center">
                  <div className="absolute left-4 text-gray-400">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                  <Input
                    type="search"
                    name="search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search news by title or keyword..."
                    className="pl-12 bg-gray-50 border-gray-200 h-11 text-base focus:bg-white focus:border-(--accent-primary) transition-all rounded-lg w-full"
                    autoFocus
                  />
                </div>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="h-11 px-3 bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 focus:border-(--accent-primary) outline-none"
                  aria-label="Filter by category"
                >
                  <option value="">All Categories</option>
                  {categories
                    .filter((cat: any) => cat.isActive)
                    .map((cat: any) => (
                      <option key={cat._id} value={cat.slug}>
                        {cat.name}
                      </option>
                    ))}
                </select>
                <button
                  type="submit"
                  className="h-11 px-5 bg-(--accent-primary) text-white text-xs font-bold uppercase tracking-wider rounded-lg hover:bg-red-700 transition-colors cursor-pointer"
                >
                  Search
                </button>
                <button
                  type="button"
                  onClick={() => setShowSearch(false)}
                  className="h-11 px-3 text-gray-400 hover:text-gray-950 transition-colors cursor-pointer"
                  aria-label="Close search"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </form>
            </div>
          )}
        </Container>
      </nav>
    </header>
  );
}
