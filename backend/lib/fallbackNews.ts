import fallbackData from '@/src/data/fallbackNews.json';

type FallbackCategory = (typeof fallbackData.categories)[number];
type FallbackArticle = (typeof fallbackData.articles)[number];

/**
 * Runs a database query and transparently falls back to static JSON when
 * MONGODB_URI is not configured or the database connection fails.
 */
export async function withNewsFallback<T>(
  dbFn: () => Promise<T>,
  fallbackFn: () => T
): Promise<T> {
  if (!process.env.MONGODB_URI) {
    return fallbackFn();
  }
  try {
    return await dbFn();
  } catch (err) {
    console.warn(
      'Database unavailable, serving fallback news JSON:',
      err instanceof Error ? err.message : err
    );
    return fallbackFn();
  }
}

const sortByPublishedDesc = (articles: FallbackArticle[]) =>
  [...articles].sort(
    (a, b) =>
      new Date(b.publishedAt || b.createdAt).getTime() -
      new Date(a.publishedAt || a.createdAt).getTime()
  );

export const FallbackNewsStore = {
  getAllCategories(): FallbackCategory[] {
    return fallbackData.categories;
  },

  getActiveCategories(limit?: number): FallbackCategory[] {
    const active = fallbackData.categories.filter((c) => c.isActive);
    return typeof limit === 'number' && !isNaN(limit) ? active.slice(0, limit) : active;
  },

  getCategoryById(id: string): FallbackCategory | null {
    return fallbackData.categories.find((c) => c._id === id) || null;
  },

  getCategoryBySlug(slug: string): FallbackCategory | null {
    return (
      fallbackData.categories.find((c) => c.slug.toLowerCase() === slug.toLowerCase()) || null
    );
  },

  getAllArticals(filters: { status?: string; authorId?: string } = {}): FallbackArticle[] {
    let items = [...fallbackData.articles];
    if (filters.status && filters.status !== 'all') {
      items = items.filter((a) => a.status === filters.status);
    }
    if (filters.authorId) {
      items = items.filter((a) => a.authorId?._id === filters.authorId);
    }
    return sortByPublishedDesc(items);
  },

  getArticalById(id: string): FallbackArticle | null {
    return fallbackData.articles.find((a) => a._id === id) || null;
  },

  getArticalBySlug(slug: string): FallbackArticle | null {
    return fallbackData.articles.find((a) => a.slug === slug) || null;
  },

  getArticalsByCategory(categoryId: string): FallbackArticle[] {
    return sortByPublishedDesc(
      fallbackData.articles.filter(
        (a) => a.status === 'published' && a.categoryId?._id === categoryId
      )
    );
  },

  getArticalsByCategorySlug(slug: string): FallbackArticle[] {
    return sortByPublishedDesc(
      fallbackData.articles.filter(
        (a) =>
          a.status === 'published' &&
          a.categoryId?.slug?.toLowerCase() === slug.toLowerCase()
      )
    );
  },

  getPublishedArticals(filters: {
    isFeatured?: boolean;
    isEditorPick?: boolean;
    isBreaking?: boolean;
    region?: string;
    limit?: string | number;
  } = {}): FallbackArticle[] {
    let items = fallbackData.articles.filter((a) => a.status === 'published');
    if (filters.isFeatured) items = items.filter((a) => a.isFeatured);
    if (filters.isEditorPick) items = items.filter((a) => a.isEditorPick);
    if (filters.isBreaking) items = items.filter((a) => a.isBreaking);
    if (filters.region) {
      const reg = filters.region.toLowerCase();
      items = items.filter((a) => (a.region || '').toLowerCase() === reg);
    }
    items = sortByPublishedDesc(items);
    if (filters.limit) {
      const n = typeof filters.limit === 'number' ? filters.limit : parseInt(filters.limit, 10);
      if (!isNaN(n)) items = items.slice(0, n);
    }
    return items;
  },

  getBreakingNews(): FallbackArticle[] {
    const breaking = sortByPublishedDesc(
      fallbackData.articles.filter((a) => a.status === 'published' && a.isBreaking)
    );
    if (breaking.length > 0) return breaking;
    return this.getPublishedArticals({ limit: 10 });
  },

  getBreakingNewsTitles(): { _id: string; title: string; slug: string }[] {
    return this.getBreakingNews().map((a) => ({
      _id: a._id,
      title: a.title,
      slug: a.slug,
    }));
  },

  getRegionalNews(): FallbackArticle[] {
    return sortByPublishedDesc(
      fallbackData.articles.filter((a) => a.status === 'published' && Boolean(a.region))
    );
  },

  getLatestArticlesTitles(limit = 20): { _id: string; title: string; slug: string }[] {
    return this.getPublishedArticals({ limit }).map((a) => ({
      _id: a._id,
      title: a.title,
      slug: a.slug,
    }));
  },

  getArticalsByStatus(status: string): FallbackArticle[] {
    return sortByPublishedDesc(fallbackData.articles.filter((a) => a.status === status));
  },

  getAllArticalWithCategory(limitPerCategory = 5) {
    const published = sortByPublishedDesc(
      fallbackData.articles.filter((a) => a.status === 'published')
    );
    const groups = new Map<
      string,
      {
        _id: string;
        categoryName: string;
        categoryDescription: string;
        articles: Array<{
          _id: string;
          title: string;
          slug: string;
          excerpt: string;
          heroImageUrl: string;
          publishedAt: string;
          readTimeMinutes: number;
          isFeatured: boolean;
          author: { _id: string; name: string; avatarUrl: string };
        }>;
      }
    >();

    for (const article of published) {
      const cat = this.getCategoryById(article.categoryId._id);
      const catId = article.categoryId._id;
      if (!groups.has(catId)) {
        groups.set(catId, {
          _id: catId,
          categoryName: article.categoryId.name,
          categoryDescription: cat?.description || '',
          articles: [],
        });
      }
      const group = groups.get(catId)!;
      if (group.articles.length < limitPerCategory) {
        group.articles.push({
          _id: article._id,
          title: article.title,
          slug: article.slug,
          excerpt: article.excerpt,
          heroImageUrl: article.heroImageUrl,
          publishedAt: article.publishedAt,
          readTimeMinutes: article.readTimeMinutes,
          isFeatured: article.isFeatured,
          author: {
            _id: article.authorId._id,
            name: article.authorId.name,
            avatarUrl: '/avatar-placeholder.png',
          },
        });
      }
    }

    return Array.from(groups.values()).sort((a, b) =>
      a.categoryName.localeCompare(b.categoryName)
    );
  },

  getTopHighlights(limit = 10): FallbackArticle[] {
    const published = sortByPublishedDesc(
      fallbackData.articles.filter((a) => a.status === 'published')
    );
    const seenCategories = new Set<string>();
    const highlights: FallbackArticle[] = [];
    for (const article of published) {
      if (!seenCategories.has(article.categoryId._id)) {
        seenCategories.add(article.categoryId._id);
        highlights.push(article);
      }
      if (highlights.length >= limit) break;
    }
    return highlights;
  },

  getEditorPicks(limit = 4): FallbackArticle[] {
    const picks = sortByPublishedDesc(
      fallbackData.articles.filter((a) => a.status === 'published' && a.isEditorPick)
    ).slice(0, limit);
    if (picks.length > 0) return picks;
    return this.getPublishedArticals({ limit });
  },

  searchArticals(query?: string, categoryFilter?: string, regionFilter?: string): FallbackArticle[] {
    let items = fallbackData.articles.filter((a) => a.status === 'published');
    if (query && query.trim()) {
      const q = query.trim().toLowerCase();
      items = items.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.summary.toLowerCase().includes(q) ||
          a.excerpt.toLowerCase().includes(q) ||
          a.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    if (categoryFilter && categoryFilter !== 'all') {
      const cat = categoryFilter.toLowerCase();
      items = items.filter(
        (a) =>
          a.categoryId._id === categoryFilter ||
          a.categoryId.slug.toLowerCase() === cat ||
          a.categoryId.name.toLowerCase() === cat
      );
    }
    if (regionFilter && regionFilter !== 'all') {
      const reg = regionFilter.toLowerCase();
      items = items.filter((a) => (a.region || '').toLowerCase() === reg);
    }
    return sortByPublishedDesc(items);
  },

  getArchiveArticles(options: {
    year?: string;
    month?: string;
    category?: string;
    q?: string;
    status?: string;
    page?: number;
    limit?: number;
  }) {
    let items = fallbackData.articles.filter((a) =>
      options.status === 'archived'
        ? a.status === 'archived'
        : options.status === 'published'
        ? a.status === 'published'
        : a.status === 'published' || a.status === 'archived'
    );

    const yearsSet = new Set<number>();
    for (const a of fallbackData.articles) {
      if (a.status === 'published' || a.status === 'archived') {
        yearsSet.add(new Date(a.publishedAt || a.createdAt).getFullYear());
      }
    }

    if (options.q && options.q.trim()) {
      const q = options.q.trim().toLowerCase();
      items = items.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.summary.toLowerCase().includes(q) ||
          a.tags.some((t) => t.toLowerCase().includes(q))
      );
    }

    if (options.category && options.category !== 'all') {
      const cat = options.category.toLowerCase();
      items = items.filter(
        (a) => a.categoryId._id === options.category || a.categoryId.slug.toLowerCase() === cat
      );
    }

    if (options.year && options.year !== 'all') {
      const y = parseInt(options.year, 10);
      if (!isNaN(y)) {
        const m =
          options.month && options.month !== 'all' ? parseInt(options.month, 10) : null;
        items = items.filter((a) => {
          const d = new Date(a.publishedAt || a.createdAt);
          if (d.getFullYear() !== y) return false;
          if (m && !isNaN(m) && d.getMonth() + 1 !== m) return false;
          return true;
        });
      }
    }

    const sorted = sortByPublishedDesc(items);
    const page = Math.max(1, options.page || 1);
    const limit = Math.min(50, Math.max(1, options.limit || 12));
    const total = sorted.length;
    const paged = sorted.slice((page - 1) * limit, page * limit);

    return {
      articles: paged,
      total,
      page,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      years: Array.from(yearsSet).sort((a, b) => b - a),
    };
  },

  getCommentsForArticle(articleId: string) {
    const map = fallbackData.comments as Record<string, any[]>;
    return map[articleId] || [];
  },
};
