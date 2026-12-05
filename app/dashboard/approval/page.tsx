'use client';

import { useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { useQueryClient } from '@tanstack/react-query';
import ProtectedRoute from '@/src/components/auth/ProtectedRoute';
import AdminHeader from '@/src/components/dashboard/AdminHeader';
import { useArticles } from '@/src/hooks/useArticles';
import apiClient from '@/src/lib/axios';

export default function ContentApprovalPage() {
  const queryClient = useQueryClient();
  const { data: articles = [], isLoading } = useArticles();
  const [activeTab, setActiveTab] = useState<'pending' | 'published' | 'rejected' | 'archived' | 'all'>('pending');
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [rejectModal, setRejectModal] = useState<{ id: string; title: string } | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');

  const counts = {
    pending: articles.filter((a) => a.status === 'pending').length,
    published: articles.filter((a) => a.status === 'published').length,
    rejected: articles.filter((a) => a.status === 'rejected').length,
    archived: articles.filter((a) => a.status === 'archived').length,
    all: articles.length,
  };

  const filtered =
    activeTab === 'all' ? articles : articles.filter((a) => a.status === activeTab);

  const handleStatusChange = async (
    id: string,
    status: 'published' | 'rejected' | 'archived' | 'draft',
    reason?: string
  ) => {
    setProcessingId(id);
    const toastId = toast.loading(`Updating article status to ${status}...`);
    try {
      await apiClient.patch(`/article/${id}/status`, {
        status,
        rejectionReason: reason,
      });
      await queryClient.invalidateQueries({ queryKey: ['articles'] });
      toast.success(`Article marked as ${status}`, { id: toastId });
      setRejectModal(null);
      setRejectionReason('');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to update status', { id: toastId });
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <ProtectedRoute allowedRoles={['admin', 'editor']}>
      <div className="space-y-8">
        <AdminHeader
          title="Content Approval & Publishing"
          description="Review journalist submissions, approve articles for live publication, or move stories to the archive."
        />

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 bg-white p-3 rounded-xl shadow-xs border border-gray-200">
          {(
            [
              { id: 'pending', label: `Pending Review (${counts.pending})` },
              { id: 'published', label: `Published (${counts.published})` },
              { id: 'rejected', label: `Rejected (${counts.rejected})` },
              { id: 'archived', label: `Archived (${counts.archived})` },
              { id: 'all', label: `All (${counts.all})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-red-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Queue List */}
        {isLoading ? (
          <div className="bg-white rounded-xl p-12 text-center shadow-xs">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-red-600 mx-auto mb-3" />
            <p className="text-sm text-gray-600">Loading editorial queue...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center border border-dashed border-gray-200">
            <p className="text-lg font-bold text-gray-800">No articles in this queue</p>
            <p className="text-sm text-gray-500 mt-1">
              {activeTab === 'pending'
                ? 'All journalist submissions have been reviewed.'
                : 'Try selecting a different status tab.'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((article) => (
              <div
                key={article._id}
                className="bg-white border border-gray-200 rounded-xl p-6 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-6"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                        article.status === 'published'
                          ? 'bg-green-100 text-green-800'
                          : article.status === 'pending'
                          ? 'bg-amber-100 text-amber-800'
                          : article.status === 'rejected'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-gray-200 text-gray-800'
                      }`}
                    >
                      {article.status}
                    </span>
                    <span className="text-xs font-semibold text-gray-500">
                      {article.categoryId?.name || 'Uncategorized'}
                    </span>
                    <span className="text-xs text-gray-400">•</span>
                    <span className="text-xs font-medium text-gray-600">
                      By {article.authorId?.name || 'Unknown'}
                    </span>
                    <span className="text-xs text-gray-400">•</span>
                    <span className="text-xs text-gray-500">
                      {new Date(article.createdAt).toLocaleDateString('en-IN')}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-gray-900">{article.title}</h3>
                  {article.rejectionReason && article.status === 'rejected' && (
                    <p className="text-xs text-red-700 bg-red-50 px-3 py-1.5 rounded-lg inline-block">
                      Review Note: {article.rejectionReason}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {article.status !== 'published' && (
                    <button
                      type="button"
                      disabled={processingId === article._id}
                      onClick={() => handleStatusChange(article._id, 'published')}
                      className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-xs font-bold uppercase rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      Approve &amp; Publish
                    </button>
                  )}
                  {article.status !== 'rejected' && article.status !== 'archived' && (
                    <button
                      type="button"
                      disabled={processingId === article._id}
                      onClick={() => setRejectModal({ id: article._id, title: article.title })}
                      className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-bold uppercase rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      Reject
                    </button>
                  )}
                  {article.status !== 'archived' && (
                    <button
                      type="button"
                      disabled={processingId === article._id}
                      onClick={() => handleStatusChange(article._id, 'archived')}
                      className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold uppercase rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      Archive
                    </button>
                  )}
                  <Link
                    href={`/dashboard/articles/edit?id=${article._id}`}
                    className="px-4 py-2 border border-gray-300 hover:border-gray-500 text-gray-700 text-xs font-bold uppercase rounded-lg transition-colors"
                  >
                    Edit
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Rejection Reason Modal */}
        {rejectModal && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
              <h3 className="text-lg font-black text-gray-900 uppercase">Reject Article</h3>
              <p className="text-sm text-gray-600 line-clamp-2">{rejectModal.title}</p>
              <div>
                <label className="block text-xs font-bold uppercase text-gray-600 mb-1.5">
                  Editorial Feedback / Reason
                </label>
                <textarea
                  rows={3}
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Provide reason or requested corrections..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:border-red-500"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setRejectModal(null);
                    setRejectionReason('');
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-xs font-bold uppercase cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleStatusChange(rejectModal.id, 'rejected', rejectionReason)}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg text-xs font-bold uppercase cursor-pointer"
                >
                  Confirm Reject
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}
