import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/backend/db/connect';
import { Artical } from '@/backend/models/articals.model';
import { FallbackNewsStore, withNewsFallback } from '@/backend/lib/fallbackNews';

/**
 * Track article views and likes
 * POST /api/article/[id]/stats
 * Body: { action: 'view' | 'like', visitorId?: string }
 */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { action, visitorId, userId } = body;

    if (!action || !['view', 'like'].includes(action)) {
      return NextResponse.json(
        { success: false, error: 'Invalid action. Must be "view" or "like"' },
        { status: 400 }
      );
    }

    const result = await withNewsFallback(
      async () => {
        await connectDB();
        const article = await Artical.findById(id);

        if (!article) {
          return null;
        }

        const actorId =
          visitorId ||
          userId ||
          req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
          `anon-${Date.now()}`;

        let liked = false;

        if (action === 'view') {
          if (!article.viewCount.includes(actorId)) {
            article.viewCount.push(actorId);
            await article.save();
          }
        } else if (action === 'like') {
          if (!Array.isArray(article.likes)) {
            article.likes = [];
          }
          const existingIndex = article.likes.indexOf(actorId);
          if (existingIndex === -1) {
            article.likes.push(actorId);
            liked = true;
          } else {
            article.likes.splice(existingIndex, 1);
            liked = false;
          }
          await article.save();
        }

        return {
          views: article.viewCount?.length || 0,
          likes: article.likes?.length || 0,
          liked,
          message: `Article ${action} tracked successfully`,
        };
      },
      () => {
        const fallbackArticle = FallbackNewsStore.getArticalById(id);
        if (!fallbackArticle) return null;
        return {
          views: (fallbackArticle.viewCount?.length || 0) + (action === 'view' ? 1 : 0),
          likes: (fallbackArticle.likes?.length || 0) + (action === 'like' ? 1 : 0),
          liked: action === 'like',
          message: `Article ${action} tracked (fallback mode)`,
        };
      }
    );

    if (!result) {
      return NextResponse.json(
        { success: false, error: 'Article not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('Error tracking article stats:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to track article stats' },
      { status: 500 }
    );
  }
}

/**
 * Get article statistics
 * GET /api/article/[id]/stats
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const visitorId = req.nextUrl.searchParams.get('visitorId') || '';

    const stats = await withNewsFallback(
      async () => {
        await connectDB();
        const article = await Artical.findById(id).select('viewCount likes title');
        if (!article) return null;
        const likesArr: string[] = Array.isArray(article.likes) ? article.likes : [];
        return {
          articleId: article._id,
          title: article.title,
          views: article.viewCount?.length || 0,
          likes: likesArr.length,
          liked: visitorId ? likesArr.includes(visitorId) : false,
        };
      },
      () => {
        const fallbackArticle = FallbackNewsStore.getArticalById(id);
        if (!fallbackArticle) return null;
        const likesArr: string[] = Array.isArray(fallbackArticle.likes) ? fallbackArticle.likes : [];
        return {
          articleId: fallbackArticle._id,
          title: fallbackArticle.title,
          views: fallbackArticle.viewCount?.length || 0,
          likes: likesArr.length,
          liked: visitorId ? likesArr.includes(visitorId) : false,
        };
      }
    );

    if (!stats) {
      return NextResponse.json(
        { success: false, error: 'Article not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    console.error('Error fetching article stats:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch article stats' },
      { status: 500 }
    );
  }
}
