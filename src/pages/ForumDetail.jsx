import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../api/axios';
import { motion } from 'motion/react';
import { CheckCircle2, MessageSquare, Send, ArrowLeft } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { formatDistanceToNow } from 'date-fns';
import { useAuth } from '../context/AuthContext';

const ForumDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newAnswer, setNewAnswer] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchQuestion();
  }, [id]);

  const fetchQuestion = async () => {
    try {
      const res = await API.get(`/questions/${id}`);
      setData(res.data);
    } catch (e) {
      console.error('fetchQuestion error:', e.response?.data || e.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePostAnswer = async (e) => {
    e.preventDefault();
    if (!newAnswer.trim()) return;
    setSubmitting(true);
    try {
      const res = await API.post(`/answers/${id}`, { content: newAnswer });
      setNewAnswer('');
      setData(prev => ({ ...prev, answers: [res.data.answer, ...(prev.answers || [])] }));
    } catch (e) {
      console.error('postAnswer error:', e.response?.data || e.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="flex justify-center py-20">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
    </div>
  );

  if (!data) return <div className="text-center py-20">Question not found</div>;

  const { question, answers } = data;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <Link to="/forum" className="inline-flex items-center text-sm font-bold text-indigo-600 hover:text-indigo-700">
        <ArrowLeft className="h-4 w-4 mr-1" /> Back to Forum
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 space-y-6"
      >
        <div className="flex items-center space-x-2">
          <span className="bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
            {question.department}
          </span>
          {question.resolved && (
            <span className="bg-green-50 text-green-700 px-3 py-1 rounded-full text-xs font-bold flex items-center">
              <CheckCircle2 className="h-3 w-3 mr-1" /> Resolved
            </span>
          )}
        </div>

        <h1 className="text-3xl font-bold text-gray-900">{question.title}</h1>

        <div className="flex items-center space-x-4 py-4 border-y border-gray-50">
          <img
            src={`https://ui-avatars.com/api/?name=${question.user?.name || 'User'}&background=random`}
            className="h-10 w-10 rounded-full"
            alt=""
          />
          <div>
            <p className="font-bold text-gray-900">{question.user?.name}</p>
            <p className="text-xs text-gray-500">{formatDistanceToNow(new Date(question.createdAt))} ago</p>
          </div>
        </div>

        <div className="prose prose-indigo max-w-none text-gray-700 leading-relaxed">
          <ReactMarkdown>{question.description}</ReactMarkdown>
        </div>

        <div className="flex flex-wrap gap-2">
          {question.tags.map(tag => (
            <span key={tag} className="text-xs text-gray-500 bg-gray-50 px-3 py-1 rounded-full border border-gray-100">
              # {tag}
            </span>
          ))}
        </div>
      </motion.div>

      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-900 flex items-center">
          <MessageSquare className="h-6 w-6 mr-2 text-indigo-600" />
          {answers.length} Answers
        </h2>

        {user && !question.resolved && (
          <form onSubmit={handlePostAnswer} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-4">
            <textarea
              required
              rows={4}
              value={newAnswer}
              onChange={(e) => setNewAnswer(e.target.value)}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
              placeholder="Write your answer here (Markdown supported)..."
            ></textarea>
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-indigo-700 transition-all flex items-center shadow-lg shadow-indigo-100 disabled:opacity-50"
              >
                <Send className="h-4 w-4 mr-2" /> {submitting ? 'Posting...' : 'Post Answer'}
              </button>
            </div>
          </form>
        )}

        <div className="space-y-4">
          {answers.map((answer) => (
            <motion.div
              key={answer._id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100"
            >
              <div className="flex items-center space-x-3 mb-4">
                <img
                  src={`https://ui-avatars.com/api/?name=${answer.user?.name || 'User'}&background=random`}
                  className="h-8 w-8 rounded-full"
                  alt=""
                />
                <div>
                  <p className="text-sm font-bold text-gray-900">{answer.user?.name}</p>
                  <p className="text-xs text-gray-500">{formatDistanceToNow(new Date(answer.createdAt))} ago</p>
                </div>
              </div>
              <div className="prose prose-sm prose-indigo max-w-none text-gray-700">
                <ReactMarkdown>{answer.content}</ReactMarkdown>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ForumDetail;
