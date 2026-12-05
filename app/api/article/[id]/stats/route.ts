import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/backend/db/connect';
import { Artical } from '@/backend/models/articals.model';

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
    await connectDB();
    const { id } = await params;
    const body = await req.json();
    const { action, visitorId, userId } = body;

    if (!action || !['view', 'like'].includes(action)) {
      return NextResponse.json(
        { success: false, error: 'Invalid action. Must be "view" or "like"' },
        { status: 400 }
      );
    }

    const article = await Artical.findById(id);

    if (!article) {
      return NextResponse.json(
        { success: false, error: 'Article not found' },
        { status: 404 }
      );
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

    return NextResponse.json({
      success: true,
      data: {
        views: article.viewCount?.length || 0,
        likes: article.likes?.length || 0,
        liked,
        message: `Article ${action} tracked successfully`,
      },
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
    await connectDB();
    const { id } = await params;
    const visitorId = req.nextUrl.searchParams.get('visitorId') || '';

    const article = await Artical.findById(id).select('viewCount likes title');

    if (!article) {
      return NextResponse.json(
        { success: false, error: 'Article not found' },
        { status: 404 }
      );
    }

    const likesArr: string[] = Array.isArray(article.likes) ? article.likes : [];

    return NextResponse.json({
      success: true,
      data: {
        articleId: article._id,
        title: article.title,
        views: article.viewCount?.length || 0,
        likes: likesArr.length,
        liked: visitorId ? likesArr.includes(visitorId) : false,
      },
    });
  } catch (error) {
    console.error('Error fetching article stats:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch article stats' },
      { status: 500 }
    );
  }
}
