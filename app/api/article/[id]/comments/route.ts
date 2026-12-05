import { NextRequest, NextResponse } from 'next/server';
import '@/backend/models';
import connectDB from '@/backend/db/connect';
import { Comment } from '@/backend/models/comment.model';
import { Artical } from '@/backend/models/articals.model';
import { authMiddleware } from '@/backend/middleware/auth.middleware';
import { FallbackNewsStore, withNewsFallback } from '@/backend/lib/fallbackNews';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const comments = await withNewsFallback(
      async () => {
        await connectDB();
        return await Comment.find({ articleId: id, status: 'approved' })
          .sort({ createdAt: -1 })
          .lean();
      },
      () => FallbackNewsStore.getCommentsForArticle(id)
    );

    return NextResponse.json({
      success: true,
      data: comments,
    });
  } catch (error) {
    console.error('Error fetching comments:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch comments' },
      { status: 500 }
    );
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;
    const authUser = authMiddleware(req);
    const body = await req.json();

    const authorName = (body.authorName || '').trim();
    const authorEmail = (body.authorEmail || authUser?.email || '').trim();
    const content = (body.content || '').trim();

    if (!authorName) {
      return NextResponse.json(
        { success: false, message: 'Name is required to post a comment' },
        { status: 400 }
      );
    }

    if (!content || content.length < 2) {
      return NextResponse.json(
        { success: false, message: 'Comment cannot be empty' },
        { status: 400 }
      );
    }

    const article = await Artical.findById(id).select('_id');
    if (!article) {
      return NextResponse.json(
        { success: false, message: 'Article not found' },
        { status: 404 }
      );
    }

    const comment = await Comment.create({
      articleId: id,
      userId: authUser?.id || undefined,
      authorName,
      authorEmail: authorEmail || undefined,
      content,
      status: 'approved',
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Comment posted successfully',
        data: comment,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating comment:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to post comment' },
      { status: 500 }
    );
  }
}
