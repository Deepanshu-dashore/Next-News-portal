'use client';

import { useState, useEffect } from 'react';
import apiClient from '@/src/lib/axios';
import { useAuth } from '@/src/contexts/AuthContext';

interface CommentItem {
  _id: string;
  authorName: string;
  content: string;
  likes: string[];
  createdAt: string;
}

interface ArticleEngagementProps {
  articleId: string;
  articleTitle: string;
  initialViews?: number;
  initialLikes?: number;
}

function getOrCreateVisitorId(): string {
  if (typeof window === 'undefined') return 'server';
  const key = 'knp_visitor_id';
  let id = localStorage.getItem(key);
  if (!id) {
    id = `v-${Math.random().toString(36).slice(2)}-${Date.now()}`;
    localStorage.setItem(key, id);
  }
  return id;
}

export function ArticleEngagement({
  articleId,
  articleTitle,
  initialViews = 0,
  initialLikes = 0,
}: ArticleEngagementProps) {
  const { user } = useAuth();
  const [visitorId, setVisitorId] = useState('');
  const [views, setViews] = useState(initialViews);
  const [likes, setLikes] = useState(initialLikes);
  const [liked, setLiked] = useState(false);
  const [copied, setCopied] = useState(false);

  const [comments, setComments] = useState<CommentItem[]>([]);
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [authorName, setAuthorName] = useState('');
  const [authorEmail, setAuthorEmail] = useState('');
  const [commentText, setCommentText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (user) {
      setAuthorName((prev) => prev || user.name);
      setAuthorEmail((prev) => prev || user.email);
    }
  }, [user]);

  useEffect(() => {
    const vid = getOrCreateVisitorId();
    setVisitorId(vid);

    // Record view & get fresh stats
    const trackViewAndLoad = async () => {
      try {
        const res = await apiClient.post(`/article/${articleId}/stats`, {
          action: 'view',
          visitorId: user?.id || vid,
        });
        if (res.data?.success) {
          setViews(res.data.data.views);
          setLikes(res.data.data.likes);
        }
        const statsRes = await apiClient.get(
          `/article/${articleId}/stats?visitorId=${encodeURIComponent(user?.id || vid)}`
        );
        if (statsRes.data?.success) {
          setLiked(Boolean(statsRes.data.data.liked));
          setLikes(statsRes.data.data.likes);
          setViews(statsRes.data.data.views);
        }
      } catch (err) {
        console.error('Stats tracking error:', err);
      }
    };

    const loadComments = async () => {
      try {
        const res = await apiClient.get(`/article/${articleId}/comments`);
        if (res.data?.success) {
          setComments(res.data.data || []);
        }
      } catch (err) {
        console.error('Error loading comments:', err);
      } finally {
        setCommentsLoading(false);
      }
    };

    if (articleId) {
      trackViewAndLoad();
      loadComments();
    }
  }, [articleId, user?.id]);

  const handleLikeArticle = async () => {
    try {
      const actor = user?.id || visitorId || getOrCreateVisitorId();
      const res = await apiClient.post(`/article/${articleId}/stats`, {
        action: 'like',
        visitorId: actor,
      });
      if (res.data?.success) {
        setLikes(res.data.data.likes);
        setLiked(Boolean(res.data.data.liked));
      }
    } catch (err) {
      console.error('Like error:', err);
    }
  };

  const handleShare = async (platform: string) => {
    if (typeof window === 'undefined') return;
    const url = window.location.href;
    const encodedUrl = encodeURIComponent(url);
    const encodedTitle = encodeURIComponent(articleTitle);

    if (platform === 'Facebook') {
      window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`, '_blank', 'noopener,noreferrer');
    } else if (platform === 'Twitter') {
      window.open(`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`, '_blank', 'noopener,noreferrer');
    } else if (platform === 'LinkedIn') {
      window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`, '_blank', 'noopener,noreferrer');
    } else if (platform === 'WhatsApp') {
      window.open(`https://wa.me/?text=${encodedTitle}%20${encodedUrl}`, '_blank', 'noopener,noreferrer');
    } else if (platform === 'Copy Link') {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!authorName.trim() || !commentText.trim()) {
      setFeedback({ type: 'error', text: 'Please enter your name and comment.' });
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiClient.post(`/article/${articleId}/comments`, {
        authorName: authorName.trim(),
        authorEmail: authorEmail.trim() || undefined,
        content: commentText.trim(),
      });
      if (res.data?.success) {
        setComments((prev) => [res.data.data, ...prev]);
        setCommentText('');
        setFeedback({ type: 'success', text: 'Your comment has been published!' });
      }
    } catch (err: any) {
      setFeedback({
        type: 'error',
        text: err?.response?.data?.message || 'Could not post comment. Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleLikeComment = async (commentId: string) => {
    try {
      const actor = user?.id || visitorId || getOrCreateVisitorId();
      const res = await apiClient.patch(`/comment/${commentId}`, {
        action: 'like',
        visitorId: actor,
      });
      if (res.data?.success) {
        setComments((prev) =>
          prev.map((c) => (c._id === commentId ? res.data.data : c))
        );
      }
    } catch (err) {
      console.error('Error liking comment:', err);
    }
  };

  return (
    <div className="mt-10 space-y-10">
      {/* Reader Engagement Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 py-5 px-6 bg-gray-50 border border-gray-200 rounded-2xl">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={handleLikeArticle}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
              liked
                ? 'bg-(--accent-primary) text-white shadow-sm'
                : 'bg-white border border-gray-300 text-gray-800 hover:border-(--accent-primary) hover:text-(--accent-primary)'
            }`}
          >
            <svg className="w-4 h-4" fill={liked ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
            </svg>
            {liked ? 'Liked' : 'Like'} ({likes})
          </button>

          <div className="text-xs font-bold text-gray-600 flex items-center gap-1.5">
            <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            {views} Views
          </div>

          <div className="text-xs font-bold text-gray-600 flex items-center gap-1.5">
            <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
            </svg>
            {comments.length} Comments
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase text-gray-500 mr-1">Share:</span>
          {['WhatsApp', 'Facebook', 'Twitter', 'LinkedIn', 'Copy Link'].map((social) => (
            <button
              key={social}
              type="button"
              onClick={() => handleShare(social)}
              className="px-3 py-1.5 bg-white border border-gray-200 rounded-full text-[11px] font-bold uppercase hover:bg-black hover:text-white transition-colors cursor-pointer"
            >
              {social === 'Copy Link' && copied ? 'Copied!' : social}
            </button>
          ))}
        </div>
      </div>

      {/* Comments Section */}
      <section className="pt-8 border-t border-gray-200" id="comments-section">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl font-black text-gray-900 uppercase tracking-tight">
            Reader Comments ({comments.length})
          </h3>
        </div>

        {/* Comment Form */}
        <form onSubmit={handleCommentSubmit} className="bg-gray-50 border border-gray-200 rounded-2xl p-6 mb-8 space-y-4">
          <h4 className="text-sm font-bold uppercase tracking-wider text-gray-800">
            Join the Discussion
          </h4>

          {feedback && (
            <div
              className={`p-3 rounded-lg text-sm font-medium ${
                feedback.type === 'success'
                  ? 'bg-green-50 text-green-800 border border-green-200'
                  : 'bg-red-50 text-red-700 border border-red-200'
              }`}
            >
              {feedback.text}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="comment-name" className="block text-xs font-bold uppercase text-gray-600 mb-1">
                Your Name *
              </label>
              <input
                id="comment-name"
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Enter your name"
                required
                className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-lg text-sm focus:border-(--accent-primary) outline-none"
              />
            </div>
            <div>
              <label htmlFor="comment-email" className="block text-xs font-bold uppercase text-gray-600 mb-1">
                Email (optional, kept private)
              </label>
              <input
                id="comment-email"
                type="email"
                value={authorEmail}
                onChange={(e) => setAuthorEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-lg text-sm focus:border-(--accent-primary) outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="comment-content" className="block text-xs font-bold uppercase text-gray-600 mb-1">
              Comment *
            </label>
            <textarea
              id="comment-content"
              rows={3}
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Share your thoughts on this Khandwa news story..."
              required
              maxLength={1500}
              className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-lg text-sm focus:border-(--accent-primary) outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-2.5 bg-(--accent-primary) text-white text-xs font-bold uppercase tracking-wider rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 cursor-pointer"
          >
            {submitting ? 'Posting...' : 'Post Comment'}
          </button>
        </form>

        {/* Comment List */}
        {commentsLoading ? (
          <div className="py-8 text-center text-sm text-gray-500">Loading comments...</div>
        ) : comments.length === 0 ? (
          <div className="py-10 text-center bg-white border border-dashed border-gray-200 rounded-2xl">
            <p className="text-gray-500 text-sm">No comments yet. Be the first reader to share your view!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {comments.map((comment) => {
              const likeCount = comment.likes?.length || 0;
              const isCommentLiked = visitorId && comment.likes?.includes(user?.id || visitorId);

              return (
                <div key={comment._id} className="bg-white border border-gray-200 rounded-xl p-5">
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <div className="flex items-center gap-3">
                      <span className="w-9 h-9 rounded-full bg-gray-900 text-white flex items-center justify-center text-xs font-bold uppercase">
                        {comment.authorName?.[0] || 'R'}
                      </span>
                      <div>
                        <p className="font-bold text-sm text-gray-900">{comment.authorName}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(comment.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleLikeComment(comment._id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                        isCommentLiked
                          ? 'border-(--accent-primary) text-(--accent-primary) bg-red-50'
                          : 'border-gray-200 text-gray-600 hover:border-gray-400'
                      }`}
                    >
                      👍 {likeCount}
                    </button>
                  </div>
                  <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">
                    {comment.content}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
