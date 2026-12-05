import type { Metadata } from 'next';
import { Container } from '@/components/ui/Container';
import { NewsCard } from '@/components/news/NewsCard';
import { FeaturedCard } from '@/components/news/FeaturedCard';
import { Sidebar } from '@/components/layout/Sidebar';
import { EditorPickWidget } from '@/components/widgets/EditorPickWidget';
import { NewsletterWidget } from '@/components/widgets/NewsletterWidget';
import { getArticlesByCategorySlug, getEditorPickArticles } from '@/src/lib/api/article.api';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

const categoryMap: Record<string, string> = {
  'local-news': 'Local News',
  'politics': 'Politics',
  'education': 'Education',
  'sports': 'Sports',
  'business': 'Business',
  'entertainment': 'Entertainment',
  'tech': 'Technology',
  'technology': 'Technology',
  'health': 'Health',
  'science': 'Science',
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const label =
    categoryMap[slug.toLowerCase()] ||
    slug.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());

  return {
    title: `${label} News`,
    description: `Latest ${label.toLowerCase()} news, reports, and updates from Khandwa and nearby regions on Khandwa News Portal.`,
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug;

  const articles = await getArticlesByCategorySlug(slug, 15).catch(() => []);
  const editorPicks = await getEditorPickArticles(3).catch(() => []);

  const categoryName =
    articles[0]?.category ||
    categoryMap[slug.toLowerCase()] ||
    slug.replace(/-/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase());

  const featuredArticle = articles[0];
  const remainingArticles = articles.slice(1);

  return (
    <div className="pb-20">
      {/* Category Header */}
      <div className="bg-linear-to-b from-black via-black to-red-900 text-white py-16 border-b-4 border-gray-200 relative">
        <div
          style={{ backgroundImage: `url('/design.svg')` }}
          className="pointer-events-none absolute inset-0 bg-repeat opacity-[0.07]"
          aria-hidden
        />
        <Container>
          <div className="max-w-4xl relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <span className="w-3 h-3 bg-(--accent-primary) rounded-full animate-pulse"></span>
              <span className="text-xs font-black uppercase tracking-[0.3em] text-gray-300">
                Khandwa News Category
              </span>
            </div>
            <h1 className="text-5xl text-white md:text-6xl font-black mb-4 uppercase tracking-tighter">
              {categoryName}
            </h1>
            <p className="text-xl text-gray-300 font-medium">
              Latest {categoryName.toLowerCase()} news and local updates from Khandwa &amp; nearby regions
            </p>
          </div>
        </Container>
      </div>

      <Container>
        <div className="py-12">
          {articles.length === 0 ? (
            <div className="bg-gray-50 border border-dashed border-gray-200 rounded-3xl py-20 text-center space-y-4">
              <h2 className="text-2xl font-black text-gray-900">
                No published articles in {categoryName} yet
              </h2>
              <p className="text-gray-600 max-w-md mx-auto text-sm">
                New stories from our Khandwa journalists will appear here once approved and published.
              </p>
              <div className="flex justify-center gap-3 pt-2">
                <Link
                  href="/categories"
                  className="px-5 py-2.5 bg-(--accent-primary) text-white text-xs font-bold uppercase tracking-wider rounded-lg"
                >
                  Browse All Categories
                </Link>
                <Link
                  href="/archive"
                  className="px-5 py-2.5 border border-gray-300 text-gray-800 text-xs font-bold uppercase tracking-wider rounded-lg"
                >
                  View Archive
                </Link>
              </div>
            </div>
          ) : (
            <>
              {/* Featured Article */}
              {featuredArticle && (
                <div className="mb-16">
                  <div className="mb-6">
                    <h2 className="text-2xl font-black text-(--text-primary) uppercase tracking-tighter flex items-center gap-3">
                      <span className="w-2 h-2 bg-(--accent-primary) rounded-full"></span>
                      Featured Story
                    </h2>
                  </div>
                  <FeaturedCard article={featuredArticle} />
                </div>
              )}

              {/* Main Content Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
                {/* Articles List */}
                <div className="lg:col-span-3">
                  <div className="mb-10 flex items-center justify-between border-b-2 border-gray-100 pb-4">
                    <h2 className="text-2xl font-black text-(--text-primary) uppercase tracking-tighter">
                      Latest in {categoryName}
                    </h2>
                    <span className="text-sm text-gray-500 font-bold">
                      {remainingArticles.length} Articles
                    </span>
                  </div>

                  <div className="space-y-1">
                    {remainingArticles.length > 0 ? (
                      remainingArticles.map((article) => (
                        <div key={article.id} className="bg-white border-b border-gray-100 last:border-b-0">
                          <NewsCard article={article} />
                        </div>
                      ))
                    ) : (
                      <div className="bg-gray-50 border border-dashed border-gray-200 rounded-2xl py-12 text-center">
                        <p className="text-gray-500 text-sm">Check back soon for more stories in {categoryName}.</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Sidebar */}
                <div className="lg:col-span-1">
                  <div className="sticky top-28 space-y-8">
                    <Sidebar>
                      <EditorPickWidget articles={editorPicks} />
                      <NewsletterWidget />
                    </Sidebar>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </Container>
    </div>
  );
}
