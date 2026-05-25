import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { motion } from 'motion/react';
import {
  BookOpen, MessageSquare, TrendingUp,
  Clock, Plus, Bookmark, ArrowRight,
  FileText, Tag, ChevronRight
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import API from '../api/axios';
import { useBookmarks } from '../hooks/useBookmarks';
import heroImage from '../assests/image.png';

// ─── Helpers ──────────────────────────────────────────────────────────────────
const safeDate = (d) => {
  try { return d ? formatDistanceToNow(new Date(d)) + ' ago' : '—'; }
  catch { return '—'; }
};

// ─── Reusable Components ──────────────────────────────────────────────────────
const DashboardCard = ({ children, className = '' }) => (
  <div className={`bg-white border border-gray-200 rounded-xl shadow-sm ${className}`}>
    {children}
  </div>
);

const CardHeader = ({ icon: Icon, title, linkTo }) => (
  <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
    <div className="flex items-center gap-2">
      <Icon className="h-4 w-4 text-blue-600" />
      <h2 className="text-sm font-semibold text-gray-800">{title}</h2>
    </div>
    {linkTo && (
      <Link to={linkTo} className="flex items-center gap-0.5 text-xs font-medium text-blue-600 hover:text-blue-700 transition-colors">
        View all <ArrowRight className="h-3 w-3" />
      </Link>
    )}
  </div>
);

const StatCard = ({ icon: Icon, label, value, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    className="bg-white border border-gray-200 rounded-xl p-4 flex items-center gap-3 hover:border-blue-200 hover:shadow-md transition-all cursor-default"
  >
    <div className="bg-blue-50 p-2.5 rounded-lg flex-shrink-0">
      <Icon className="h-5 w-5 text-blue-600" />
    </div>
    <div>
      <p className="text-xs text-gray-400 font-medium">{label}</p>
      <p className="text-xl font-bold text-gray-900">{value}</p>
    </div>
  </motion.div>
);

const EmptyState = ({ icon: Icon, message }) => (
  <div className="flex flex-col items-center py-10 text-center">
    <Icon className="h-8 w-8 text-gray-200 mb-2" />
    <p className="text-xs text-gray-400">{message}</p>
  </div>
);

const SidebarCard = ({ children, className = '' }) => (
  <div className={`bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden ${className}`}>
    {children}
  </div>
);

// ─── Profile Card ─────────────────────────────────────────────────────────────
const ProfileCard = ({ user }) => {
  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U';

  const fields = [
    { label: 'PRN',   value: user?.prn },
    { label: 'Dept',  value: user?.department },
    { label: 'Year',  value: user?.year },
    { label: 'Batch', value: user?.batch },
  ];

  return (
    <SidebarCard>
      <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-lg bg-blue-600 flex items-center justify-center flex-shrink-0">
            <span className="text-white font-bold text-xs">{initials}</span>
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-gray-900 truncate leading-tight">{user?.name || '—'}</p>
            <p className="text-[11px] text-gray-400 capitalize">{user?.role || 'student'}</p>
          </div>
        </div>
        <Link
          to="/profile"
          className="text-[11px] font-medium text-blue-600 hover:text-blue-700 border border-blue-200 px-2.5 py-1 rounded-lg hover:bg-blue-50 transition-all flex-shrink-0"
        >
          Edit
        </Link>
      </div>
      <div className="px-4 py-3 grid grid-cols-2 gap-x-4 gap-y-2.5">
        {fields.map(({ label, value }) => (
          <div key={label}>
            <p className="text-[10px] text-gray-400 uppercase tracking-wider">{label}</p>
            <p className="text-xs font-medium text-gray-700 mt-0.5 truncate">
              {value || <span className="text-gray-300">—</span>}
            </p>
          </div>
        ))}
      </div>
    </SidebarCard>
  );
};

// ─── Bookmark Item ────────────────────────────────────────────────────────────
const BookmarkItem = ({ question, isLast }) => (
  <Link
    to={`/forum/${question._id}`}
    className={`flex items-start justify-between gap-2 px-4 py-3 hover:bg-gray-50 transition-colors group ${!isLast ? 'border-b border-gray-100' : ''}`}
  >
    <div className="min-w-0">
      <p className="text-xs font-medium text-gray-800 line-clamp-1 group-hover:text-blue-600 transition-colors">
        {question.title}
      </p>
      {question.department && (
        <span className="text-[10px] text-blue-600 font-medium mt-0.5 inline-block">
          {question.department}
        </span>
      )}
    </div>
    <ChevronRight className="h-3.5 w-3.5 text-gray-300 flex-shrink-0 mt-0.5 group-hover:text-blue-400 transition-colors" />
  </Link>
);

// ─── Main Dashboard ───────────────────────────────────────────────────────────
const Dashboard = () => {
  const { user, fetchProfile } = useAuth();
  const [questions, setQuestions]     = useState([]);
  const [recentNotes, setRecentNotes] = useState([]);
  const [loading, setLoading]         = useState(true);
  const { bookmarkedQuestions }       = useBookmarks();

  useEffect(() => {
    (async () => {
      try {
        const [qRes, nRes] = await Promise.all([
          API.get('/questions'),
          API.get('/notes'),
          fetchProfile(),
        ]);
        setQuestions(Array.isArray(qRes.data) ? qRes.data : []);
        setRecentNotes(Array.isArray(nRes.data) ? nRes.data.slice(0, 4) : []);
      } catch (e) {
        console.error('Dashboard fetch error:', e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const trendingDoubts = questions.slice(0, 5);

  const stats = [
    { label: 'Questions', value: questions.length,           icon: MessageSquare, delay: 0    },
    { label: 'Notes',     value: recentNotes.length,         icon: BookOpen,      delay: 0.05 },
    { label: 'Bookmarks', value: bookmarkedQuestions.length, icon: Bookmark,      delay: 0.1  },
  ];

  return (
    <div className="space-y-6">

      {/* ── Hero Section: 40% text / 60% image ── */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <div className="flex flex-col sm:flex-row h-auto sm:h-52">

          {/* Left — text (40%) */}
          <div className="flex-[2] px-8 py-8 space-y-4 flex flex-col justify-center">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900 leading-snug">
                Good day, <span className="text-blue-600">{user?.name?.split(' ')[0] || 'there'}</span> 👋
              </h1>
              <p className="text-sm text-gray-500 mt-1.5">
                Your academic community at a glance.
              </p>
            </div>
            <div className="flex gap-2 flex-wrap">
              <Link
                to="/forum"
                className="flex items-center gap-1.5 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 transition-all"
              >
                <Plus className="h-4 w-4" /> Ask a Doubt
              </Link>
              <Link
                to="/notes"
                className="flex items-center gap-1.5 text-gray-700 px-4 py-2 rounded-lg text-sm font-semibold border border-gray-200 bg-white hover:bg-gray-50 transition-all"
              >
                <FileText className="h-4 w-4" /> Upload Notes
              </Link>
            </div>
          </div>

          {/* Right — image (60%) */}
          <div className="flex-[3] flex items-center justify-center bg-blue-50/30 p-4">
            <img
              src={heroImage}
              alt="Students collaborating"
              className="max-w-full max-h-44 object-contain"
            />
          </div>
        </div>
      </div>

      {/* ── Stats ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {stats.map(s => <StatCard key={s.label} {...s} />)}
      </div>

      {/* ── Two-column layout ── */}
      <div className="flex flex-col lg:flex-row gap-6 items-start">

        {/* ── Left Main Content ── */}
        <div className="flex-1 space-y-6 min-w-0">

          {/* Trending Doubts */}
          <DashboardCard>
            <CardHeader icon={TrendingUp} title="Trending Doubts" linkTo="/forum" />
            {loading ? (
              <div className="flex justify-center py-10">
                <div className="animate-spin rounded-full h-7 w-7 border-b-2 border-blue-600" />
              </div>
            ) : trendingDoubts.length === 0 ? (
              <EmptyState icon={MessageSquare} message="No doubts yet. Be the first to ask!" />
            ) : (
              <div>
                {trendingDoubts.map((doubt, i) => (
                  <Link
                    key={doubt._id}
                    to={`/forum/${doubt._id}`}
                    className={`flex items-start justify-between gap-4 px-5 py-3.5 hover:bg-gray-50 transition-colors group ${i < trendingDoubts.length - 1 ? 'border-b border-gray-100' : ''}`}
                  >
                    <div className="min-w-0 space-y-1">
                      <p className="text-sm font-medium text-gray-800 line-clamp-1 group-hover:text-blue-600 transition-colors">
                        {doubt.title}
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        {doubt.department && (
                          <span className="bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wide">
                            {doubt.department}
                          </span>
                        )}
                        {(doubt.tags || []).slice(0, 2).map(tag => (
                          <span key={tag} className="flex items-center gap-0.5 text-[10px] text-gray-400">
                            <Tag className="h-2.5 w-2.5" />{tag}
                          </span>
                        ))}
                        <span className="text-[10px] text-gray-400 flex items-center gap-1">
                          <Clock className="h-2.5 w-2.5" />{safeDate(doubt.createdAt)}
                        </span>
                        <span className="text-[10px] text-gray-400">
                          {doubt.user?.name || 'Anonymous'}
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </DashboardCard>

          {/* Recent Notes */}
          <DashboardCard>
            <CardHeader icon={BookOpen} title="Recent Notes" linkTo="/notes" />
            {loading ? (
              <div className="flex justify-center py-10">
                <div className="animate-spin rounded-full h-7 w-7 border-b-2 border-blue-600" />
              </div>
            ) : recentNotes.length === 0 ? (
              <EmptyState icon={BookOpen} message="No notes shared yet." />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4">
                {recentNotes.map((note) => (
                  <Link
                    key={note._id}
                    to={`/notes/${note._id}`}
                    className="flex items-start gap-3 p-3 border border-gray-100 rounded-lg hover:border-blue-200 hover:bg-blue-50/20 transition-all group"
                  >
                    <div className="bg-blue-50 p-2 rounded-lg flex-shrink-0">
                      <FileText className="h-4 w-4 text-blue-500" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-800 line-clamp-1 group-hover:text-blue-600 transition-colors">
                        {note.title}
                      </p>
                      <p className="text-[11px] text-gray-400 mt-0.5">
                        {note.department && <span className="text-blue-600 font-medium">{note.department} · </span>}
                        {note.uploadedBy?.name || 'Unknown'}
                      </p>
                      <p className="text-[10px] text-gray-300 mt-1 flex items-center gap-1">
                        <Clock className="h-2.5 w-2.5" />{safeDate(note.createdAt)}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </DashboardCard>
        </div>

        {/* ── Right Sidebar ── */}
        <div className="w-full lg:w-[280px] flex-shrink-0 space-y-4">

          <ProfileCard user={user} />

          {bookmarkedQuestions.length > 0 && (
            <SidebarCard>
              <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <Bookmark className="h-4 w-4 text-blue-600" />
                  <span className="text-sm font-semibold text-gray-800">Bookmarks</span>
                </div>
                <Link to="/bookmarks" className="flex items-center gap-0.5 text-xs font-medium text-blue-600 hover:text-blue-700">
                  View all <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
              {bookmarkedQuestions.slice(0, 4).map((q, i) => (
                <BookmarkItem
                  key={q._id}
                  question={q}
                  isLast={i === Math.min(bookmarkedQuestions.length, 4) - 1}
                />
              ))}
            </SidebarCard>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
