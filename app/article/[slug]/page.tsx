import type { Metadata } from 'next';
import { Container } from '@/src/components/ui/Container';
import { getArticleBySlug, getLatestArticles, getEditorPickArticles } from '@/src/lib/api/article.api';
import { transformArticle } from '@/src/lib/api/transform';
import { formatDate, slugify } from '@/lib/utils';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { Sidebar } from '@/components/layout/Sidebar';
import { EditorPickWidget } from '@/components/widgets/EditorPickWidget';
import { HighlightCard } from '@/components/news/HighlightCard';
import { ArticleEngagement } from '@/src/components/news/ArticleEngagement';
import { FEATURE_FLAGS } from '@/src/lib/constants';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const articleResponse = await getArticleBySlug(slug).catch(() => null);
  const article = articleResponse?.success ? transformArticle(articleResponse.data) : null;

  if (!article) {
    return {
      title: 'Article Not Found',
    };
  }

  return {
    title: article.title,
    description: article.summary || article.excerpt,
    keywords: [article.category, article.region || 'Khandwa', ...(article.tags || [])],
    openGraph: {
      title: article.title,
      description: article.summary || article.excerpt,
      type: 'article',
      publishedTime: article.publishedAt,
      authors: [article.author.name],
      images: article.image ? [{ url: article.image }] : undefined,
    },
  };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const articleResponse = await getArticleBySlug(slug).catch(() => null);
  const article = articleResponse?.success ? transformArticle(articleResponse.data) : null;
  const latestArticles = await getLatestArticles(3).catch(() => []);
  const editorPicks = await getEditorPickArticles(3).catch(() => []);
  const highlightArticle = editorPicks[0] ?? latestArticles[0];

  if (!article) {
    notFound();
  }

  const categorySlug = article.categorySlug || slugify(article.category || 'local-news');
  const isLocalVideo = Boolean(article.videoUrl && article.videoUrl.startsWith('/uploads/'));
  const isYoutube = Boolean(
    article.videoUrl && (article.videoUrl.includes('youtube.com') || article.videoUrl.includes('youtu.be'))
  );

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: article.title,
    description: article.summary || article.excerpt,
    image: article.image ? [article.image] : [],
    datePublished: article.publishedAt,
    dateModified: article.updatedAt || article.publishedAt,
    author: {
      '@type': 'Person',
      name: article.author.name,
    },
    publisher: {
      '@type': 'Organization',
      name: 'Khandwa News Portal',
    },
  };

  return (
    <Container className="mt-8 mb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-gray-600 mb-8 flex-wrap">
        <Link href="/" className="hover:text-(--accent-primary)">Home</Link>
        <span>/</span>
        <Link href="/archive" className="hover:text-(--accent-primary)">News</Link>
        <span>/</span>
        <Link href={`/category/${categorySlug}`} className="hover:text-(--accent-primary)">
          {article.category}
        </Link>
        <span>/</span>
        <span className="text-gray-900 font-medium truncate max-w-md">{article.title}</span>
      </nav>

      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Main Article Content */}
          <article className="lg:col-span-8">
            {/* Featured Image */}
            <div className="relative aspect-video rounded-2xl overflow-hidden bg-black mb-6">
              <Image
                src={article.image}
                alt={article.title}
                fill
                className="object-cover"
                priority
              />
            </div>

            {/* Article Info */}
            <div className="mb-6">
              <div className="flex flex-wrap items-center gap-2.5 mb-3">
                <Link
                  href={`/category/${categorySlug}`}
                  className="inline-block px-3 py-1 bg-(--accent-primary) text-white text-xs font-bold uppercase tracking-wider rounded-full hover:bg-gray-900 transition-colors"
                >
                  {article.category}
                </Link>
                {article.region && (
                  <Link
                    href={`/region/${slugify(article.region)}`}
                    className="inline-block px-3 py-1 bg-gray-100 text-gray-700 text-xs font-bold uppercase tracking-wider rounded-full hover:bg-gray-200 transition-colors"
                  >
                    {article.region}
                  </Link>
                )}
                {article.isBreaking && (
                  <span className="inline-block px-3 py-1 bg-red-100 text-red-700 text-xs font-bold uppercase tracking-wider rounded-full">
                    Breaking
                  </span>
                )}
              </div>

              <h1 className="text-3xl md:text-4xl font-black text-gray-900 mb-4 leading-tight">
                {article.title}
              </h1>

              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 mb-6">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center text-xs font-bold text-white">
                    {article.author.name[0]}
                  </span>
                  <span className="font-medium text-gray-900">{article.author.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  {formatDate(article.publishedAt)}
                </div>
                {article.readTime && (
                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    {article.readTime} min read
                  </span>
                )}
              </div>

              {/* Article Summary */}
              <p className="text-lg text-gray-700 leading-relaxed mb-6 pb-6 border-b border-gray-200">
                {article.summary}
              </p>
            </div>

            {/* Optional Attached Video Clip */}
            {FEATURE_FLAGS.enableVideos && article.videoUrl && (isLocalVideo || isYoutube) && (
              <div className="mb-8">
                <h2 className="text-sm font-black uppercase tracking-wider text-gray-700 mb-3">
                  Related Video Report
                </h2>
                <div className="relative aspect-video rounded-xl overflow-hidden bg-black">
                  {isLocalVideo ? (
                    <video src={article.videoUrl} controls className="w-full h-full object-contain" />
                  ) : (
                    <iframe
                      src={article.videoUrl}
                      title={`${article.title} video`}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="w-full h-full"
                    />
                  )}
                </div>
              </div>
            )}

            {/* Article Content */}
            <div className="prose prose-lg max-w-none prose-headings:font-bold prose-headings:text-(--text-primary) prose-p:text-(--text-secondary) prose-a:text-(--accent-primary)">
              <div dangerouslySetInnerHTML={{ __html: article.content || '' }} />
            </div>

            {/* Tags */}
            {Array.isArray(article.tags) && article.tags.length > 0 && (
              <div className="mt-8 flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold uppercase text-gray-500 mr-1">Tags:</span>
                {article.tags.map((tag: string) => (
                  <Link
                    key={tag}
                    href={`/search?q=${encodeURIComponent(tag)}`}
                    className="px-3 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full text-xs font-medium"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            )}

            {/* Engagement, Likes, Shares & Reader Comments */}
            <ArticleEngagement
              articleId={article.id}
              articleTitle={article.title}
              initialViews={article.views || 0}
              initialLikes={article.likes || 0}
            />
          </article>

          {/* Sidebar */}
          <div className="lg:col-span-4 space-y-8">
            <div className="sticky top-28">
              <Sidebar>
                <EditorPickWidget articles={editorPicks} />
                {highlightArticle && (
                  <div className="rounded-2xl border border-gray-200 overflow-hidden">
                    <HighlightCard article={highlightArticle} />
                  </div>
                )}
              </Sidebar>
            </div>
          </div>
        </div>
      </div>
    </Container>
  );
}
