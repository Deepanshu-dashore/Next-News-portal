import { NextRequest, NextResponse } from 'next/server';
import '@/backend/models';
import connectDB from '@/backend/db/connect';
import { Comment } from '@/backend/models/comment.model';
import { authMiddleware, hasRole } from '@/backend/middleware/auth.middleware';

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;
    const body = await req.json();

    // Public reader like toggle
    if (body.action === 'like') {
      const visitorId =
        body.visitorId ||
        req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
        `anon-${Date.now()}`;

      const comment = await Comment.findById(id);
      if (!comment) {
        return NextResponse.json({ success: false, message: 'Comment not found' }, { status: 404 });
      }
      if (!Array.isArray(comment.likes)) comment.likes = [];
      const idx = comment.likes.indexOf(visitorId);
      if (idx === -1) {
        comment.likes.push(visitorId);
      } else {
        comment.likes.splice(idx, 1);
      }
      await comment.save();
      return NextResponse.json({ success: true, data: comment });
    }

    // Moderation status update requires admin or editor
    const user = authMiddleware(req);
    if (!hasRole(user, ['admin', 'editor'])) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized: editor or admin access required' },
        { status: 403 }
      );
    }

    if (!['approved', 'pending', 'rejected'].includes(body.status)) {
      return NextResponse.json({ success: false, message: 'Invalid status' }, { status: 400 });
    }

    const updated = await Comment.findByIdAndUpdate(
      id,
      { status: body.status },
      { new: true }
    );

    if (!updated) {
      return NextResponse.json({ success: false, message: 'Comment not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: `Comment ${body.status}`,
      data: updated,
    });
  } catch (error) {
    console.error('Error updating comment:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to update comment' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = authMiddleware(req);
  if (!hasRole(user, ['admin', 'editor'])) {
    return NextResponse.json(
      { success: false, message: 'Unauthorized: editor or admin access required' },
      { status: 403 }
    );
  }

  try {
    await connectDB();
    const { id } = await params;
    const deleted = await Comment.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ success: false, message: 'Comment not found' }, { status: 404 });
    }
    return NextResponse.json({
      success: true,
      message: 'Comment deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting comment:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to delete comment' },
      { status: 500 }
    );
  }
}
