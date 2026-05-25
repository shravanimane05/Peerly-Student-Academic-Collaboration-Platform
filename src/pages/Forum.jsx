import React, { useState, useEffect, useCallback } from 'react';
import API from '../api/axios';
import { motion, AnimatePresence } from 'motion/react';
import { Link } from 'react-router-dom';
import { MessageSquare, Search, Plus, CheckCircle2, Tag, Bookmark } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { formatDistanceToNow } from 'date-fns';
import { useAuth } from '../context/AuthContext';
import { useBookmarks, useToastListener } from '../hooks/useBookmarks';

const Toast = () => {
  const [toast, setToast] = useState(null);
  const handler = useCallback((t) => {
    setToast(t);
    setTimeout(() => setToast(null), 2500);
  }, []);
  useToastListener(handler);
  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.id}
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 40 }}
          className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-[200] px-5 py-3 rounded-xl shadow-lg text-sm font-semibold flex items-center gap-2 ${
            toast.type === 'success' ? 'bg-indigo-600 text-white' : 'bg-gray-800 text-white'
          }`}
        >
          <Bookmark className={`h-4 w-4 ${toast.type === 'success' ? 'fill-white' : ''}`} />
          {toast.message}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

const Forum = () => {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [newQuestion, setNewQuestion] = useState({ title: '', description: '', department: '', tags: '' });
  const { user } = useAuth();
  const { toggleBookmark, isBookmarked } = useBookmarks();

  useEffect(() => {
    fetchQuestions();
  }, [department]);

  const fetchQuestions = async () => {
    setLoading(true);
    try {
      const res = await API.get('/questions');
      setQuestions(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateQuestion = async (e) => {
    e.preventDefault();
    try {
      const tagsArray = newQuestion.tags.split(',').map(tag => tag.trim()).filter(tag => tag !== '');
      await API.post('/questions', { ...newQuestion, tags: tagsArray });
      setShowModal(false);
      setNewQuestion({ title: '', description: '', department: '', tags: '' });
      fetchQuestions();
    } catch (e) {
      console.error(e.response?.data?.message || 'Failed to post question');
    }
  };

  const filteredQuestions = questions.filter(q => 
    q.title.toLowerCase().includes(search.toLowerCase()) || 
    q.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Peer Doubt Forum</h1>
          <p className="text-gray-500 mt-1">Ask questions and help your peers learn.</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-indigo-700 transition-all flex items-center justify-center shadow-lg shadow-indigo-200"
        >
          <Plus className="h-5 w-5 mr-2" /> Ask a Question
        </button>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search questions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all shadow-sm"
          />
        </div>
        <div className="flex gap-4">
          <select
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all shadow-sm min-w-[150px]"
          >
            <option value="">All Departments</option>
            <option value="Computer Engineering">Computer Engineering</option>
            <option value="Information Technology">Information Technology</option>
            <option value="Electronics">Electronics</option>
            <option value="Mechanical">Mechanical</option>
            <option value="Civil">Civil</option>
            <option value="AIDS">AIDS</option>
            <option value="AIML">AIML</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredQuestions.length > 0 ? (
            filteredQuestions.map((question) => (
              <motion.div
                key={question._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:border-indigo-200 transition-all group"
              >
                <div className="flex items-start justify-between gap-4">
                  <button
                    onClick={(e) => { e.preventDefault(); toggleBookmark(question); }}
                    className="mt-1 flex-shrink-0 text-gray-300 hover:text-indigo-600 transition-colors"
                    title={isBookmarked(question._id) ? 'Remove bookmark' : 'Bookmark'}
                  >
                    <motion.div whileTap={{ scale: 0.8 }} whileHover={{ scale: 1.15 }}>
                      <Bookmark
                        className={`h-5 w-5 transition-all ${
                          isBookmarked(question._id) ? 'fill-indigo-600 text-indigo-600' : ''
                        }`}
                      />
                    </motion.div>
                  </button>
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
                        {question.title}
                      </h2>
                    </Link>
                    <div className="text-gray-600 line-clamp-2 text-sm">
                      <ReactMarkdown>{question.description}</ReactMarkdown>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {question.tags.map(tag => (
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
                          <p className="text-gray-500">{formatDistanceToNow(new Date(question.createdAt))} ago</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4 text-sm font-medium text-gray-500">
                        <span className="flex items-center"><MessageSquare className="h-4 w-4 mr-1" /> Answers</span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-200">
              <MessageSquare className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-gray-900">No questions found</h3>
              <p className="text-gray-500">Try adjusting your search or filters.</p>
            </div>
          )}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden"
          >
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Ask a Question</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                <Plus className="h-6 w-6 rotate-45" />
              </button>
            </div>
            <form onSubmit={handleCreateQuestion} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={newQuestion.title}
                  onChange={(e) => setNewQuestion({ ...newQuestion, title: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="What is your question?"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Department</label>
                  <select
                    required
                    value={newQuestion.department}
                    onChange={(e) => setNewQuestion({ ...newQuestion, department: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                  >
                    <option value="">Select Department</option>
                    <option value="Computer Engineering">Computer Engineering</option>
                    <option value="Information Technology">Information Technology</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Mechanical">Mechanical</option>
                    <option value="Civil">Civil</option>
                    <option value="AIDS">AIDS</option>
                    <option value="AIML">AIML</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Tags (comma separated)</label>
                  <input
                    type="text"
                    value={newQuestion.tags}
                    onChange={(e) => setNewQuestion({ ...newQuestion, tags: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                    placeholder="react, hooks, state"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Description (Markdown supported)</label>
                <textarea
                  required
                  rows={6}
                  value={newQuestion.description}
                  onChange={(e) => setNewQuestion({ ...newQuestion, description: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-mono text-sm"
                  placeholder="Explain your doubt in detail..."
                ></textarea>
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-6 py-2 text-gray-600 font-bold hover:bg-gray-50 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 text-white px-8 py-2 rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
                >
                  Post Question
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
      <Toast />
    </div>
  );
};

export default Forum;
