import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Bookmark, ThumbsUp, CheckCircle2, Tag, ArrowLeft } from 'lucide-react';
import { useBookmarks } from '../hooks/useBookmarks';

const Bookmarks = () => {
  const { bookmarkedQuestions = [], toggleBookmark, loading } = useBookmarks();

  const safeDate = (d) => {
    try { return d ? new Date(d).toLocaleDateString() : ''; }
    catch { return ''; }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <Bookmark className="h-7 w-7 text-indigo-600 fill-indigo-600" />
            Bookmarked Doubts
          </h1>
          <p className="text-gray-500 mt-1">{bookmarkedQuestions?.length || 0} saved question{bookmarkedQuestions?.length !== 1 ? 's' : ''}</p>
        </div>
        <Link to="/forum" className="inline-flex items-center text-sm font-bold text-indigo-600 hover:text-indigo-700">
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to Forum
        </Link>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600" />
        </div>
      ) : bookmarkedQuestions.length === 0 ? (
        <div className="text-center py-24 bg-white rounded-2xl border border-dashed border-gray-200">
          <Bookmark className="h-14 w-14 text-gray-200 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-900">No bookmarks yet</h3>
          <p className="text-gray-500 mt-1">Save questions from the forum to revisit them later.</p>
          <Link to="/forum" className="mt-4 inline-block bg-indigo-600 text-white px-6 py-2 rounded-xl font-bold hover:bg-indigo-700 transition-all">
            Browse Forum
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookmarkedQuestions.map((question) => (
            <motion.div
              key={question._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:border-indigo-200 transition-all group"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-3 flex-1">
                  <div className="flex items-center space-x-2">
                    <span className="bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wider">
                      {question.department}
                    </span>
                    {question.resolved && (
                      <span className="bg-green-50 text-green-700 px-2 py-0.5 rounded text-xs font-bold flex items-center">
                        <CheckCircle2 className="h-3 w-3 mr-1" /> Resolved
                      </span>
                    )}
                  </div>
                  <Link to={`/forum/${question._id}`}>
                    <h2 className="text-xl font-bold text-gray-900 group-hover:text-indigo-600 transition-colors">
                      {question.title || 'Untitled'}
                    </h2>
                  </Link>
                  <p className="text-gray-600 line-clamp-2 text-sm">{question.description || ''}</p>
                  <div className="flex flex-wrap gap-2">
                    {(question.tags || []).map(tag => (
                      <span key={tag} className="flex items-center text-xs text-gray-500 bg-gray-50 px-2 py-1 rounded-lg border border-gray-100">
                        <Tag className="h-3 w-3 mr-1" /> {tag}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center justify-between pt-4 border-t border-gray-50">
                    <div className="flex items-center space-x-3">
                      <img
                        src={`https://ui-avatars.com/api/?name=${question.user?.name || 'User'}&background=random`}
                        className="h-8 w-8 rounded-full"
                        alt=""
                      />
                      <div className="text-xs">
                        <p className="font-bold text-gray-900">{question.user?.name || 'Anonymous'}</p>
                        <p className="text-gray-500">{safeDate(question.createdAt)}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4 text-sm font-medium text-gray-500">
                      <span className="flex items-center"><ThumbsUp className="h-4 w-4 mr-1" /> {question.upvotes || 0}</span>
                      <button
                        onClick={() => toggleBookmark(question)}
                        className="text-indigo-600 hover:text-red-500 transition-colors"
                        title="Remove bookmark"
                      >
                        <Bookmark className="h-5 w-5 fill-indigo-600 hover:fill-red-500 transition-all" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Bookmarks;
