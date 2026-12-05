import { NextRequest, NextResponse } from 'next/server';
import '@/backend/models';
import connectDB from '@/backend/db/connect';
import { Comment } from '@/backend/models/comment.model';
import { authMiddleware, hasRole } from '@/backend/middleware/auth.middleware';

export async function GET(req: NextRequest) {
  const user = authMiddleware(req);
  if (!hasRole(user, ['admin', 'editor'])) {
    return NextResponse.json(
      { success: false, message: 'Unauthorized: editor or admin access required' },
      { status: 403 }
    );
  }

  try {
    await connectDB();
    const status = req.nextUrl.searchParams.get('status');
    const query: any = {};
    if (status && status !== 'all') {
      query.status = status;
    }

    const comments = await Comment.find(query)
      .populate('articleId', 'title slug')
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      success: true,
      data: comments,
    });
  } catch (error) {
    console.error('Error fetching all comments:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch comments' },
      { status: 500 }
    );
  }
}
