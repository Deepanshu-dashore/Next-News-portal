'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import ProtectedRoute from '@/src/components/auth/ProtectedRoute';
import AdminHeader from '@/src/components/dashboard/AdminHeader';
import apiClient from '@/src/lib/axios';

interface AdminComment {
  _id: string;
  authorName: string;
  authorEmail?: string;
  content: string;
  status: 'approved' | 'pending' | 'rejected';
  createdAt: string;
  articleId?: {
    _id: string;
    title: string;
    slug: string;
  };
}

export default function CommentsModerationPage() {
  const [comments, setComments] = useState<AdminComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'approved' | 'rejected'>('all');

  const loadComments = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get(`/comment?status=${filter}`);
      if (res.data?.success) {
        setComments(res.data.data || []);
      }
    } catch (err) {
      console.error('Failed to load comments:', err);
      toast.error('Failed to load comments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComments();
  }, [filter]);

  const handleModeration = async (id: string, status: 'approved' | 'rejected') => {
    try {
      await apiClient.patch(`/comment/${id}`, { status });
      setComments((prev) => prev.map((c) => (c._id === id ? { ...c, status } : c)));
      toast.success(`Comment ${status}`);
    } catch (err) {
      toast.error('Failed to update comment');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this comment permanently?')) return;
    try {
      await apiClient.delete(`/comment/${id}`);
      setComments((prev) => prev.filter((c) => c._id !== id));
      toast.success('Comment deleted');
    } catch (err) {
      toast.error('Failed to delete comment');
    }
  };

  return (
    <ProtectedRoute allowedRoles={['admin', 'editor']}>
      <div className="space-y-8">
        <AdminHeader
          title="Reader Comments Moderation"
          description="Monitor, approve, hide, or remove reader comments across Khandwa News Portal."
        />

        <div className="flex gap-2 bg-white p-3 rounded-xl border border-gray-200">
          {(['all', 'approved', 'rejected'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider cursor-pointer ${
                filter === tab
                  ? 'bg-red-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="bg-white rounded-xl p-12 text-center">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-red-600 mx-auto mb-3" />
            <p className="text-sm text-gray-600">Loading comments...</p>
          </div>
        ) : comments.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center border border-dashed border-gray-200">
            <p className="text-gray-600 font-semibold">No reader comments found.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {comments.map((comment) => (
              <div
                key={comment._id}
                className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-bold text-gray-900">{comment.authorName}</span>
                    {comment.authorEmail && (
                      <span className="text-gray-500">({comment.authorEmail})</span>
                    )}
                    <span
                      className={`px-2 py-0.5 rounded-full font-bold uppercase text-[10px] ${
                        comment.status === 'approved'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {comment.status}
                    </span>
                    <span className="text-gray-400">
                      {new Date(comment.createdAt).toLocaleDateString('en-IN')}
                    </span>
                  </div>
                  <p className="text-sm text-gray-800">{comment.content}</p>
                  {comment.articleId && (
                    <Link
                      href={`/article/${comment.articleId.slug}`}
                      className="inline-block text-xs font-semibold text-red-600 hover:underline"
                    >
                      On: {comment.articleId.title} →
                    </Link>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {comment.status !== 'approved' && (
                    <button
                      type="button"
                      onClick={() => handleModeration(comment._id, 'approved')}
                      className="px-3 py-1.5 bg-green-600 text-white text-xs font-bold uppercase rounded-lg cursor-pointer"
                    >
                      Approve
                    </button>
                  )}
                  {comment.status !== 'rejected' && (
                    <button
                      type="button"
                      onClick={() => handleModeration(comment._id, 'rejected')}
                      className="px-3 py-1.5 bg-amber-100 text-amber-800 text-xs font-bold uppercase rounded-lg cursor-pointer"
                    >
                      Hide
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDelete(comment._id)}
                    className="px-3 py-1.5 bg-red-50 text-red-700 border border-red-200 text-xs font-bold uppercase rounded-lg cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}
