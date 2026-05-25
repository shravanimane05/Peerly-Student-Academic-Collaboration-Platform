import React, { useState, useEffect, useCallback } from 'react';
import API from '../api/axios';
import { motion, AnimatePresence } from 'motion/react';
import { Users, Plus, Calendar, MapPin, Clock, CheckCircle2, UserCheck, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

// ── Toast ────────────────────────────────────────────────────────────────────
const Toast = ({ message, onDone }) => {
  useEffect(() => { const t = setTimeout(onDone, 2800); return () => clearTimeout(t); }, [onDone]);
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 40 }}
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[200] bg-purple-600 text-white px-5 py-3 rounded-xl shadow-lg text-sm font-semibold flex items-center gap-2"
    >
      <CheckCircle2 className="h-4 w-4" /> {message}
    </motion.div>
  );
};

// ── TutorRequestCard ─────────────────────────────────────────────────────────
const TutorRequestCard = ({ request, user, onAccept }) => {
  const userId   = user?._id || user?.id;
  const isOwner  = userId === request.student?._id?.toString();
  const accepted = request.status === 'accepted';
  const myAccept = accepted && (request.tutor?._id?.toString() === userId);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`bg-white p-6 rounded-2xl shadow-sm border transition-all ${
        accepted ? 'border-green-300 ring-1 ring-green-200' : 'border-gray-100 hover:border-purple-200'
      }`}
    >
      {/* Top row */}
      <div className="flex items-start justify-between mb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="bg-purple-50 text-purple-700 px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wider">
              {request.subject}
            </span>
            {accepted && (
              <span className="bg-green-50 text-green-700 px-2 py-0.5 rounded text-xs font-bold flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3" /> Accepted
              </span>
            )}
          </div>
          <h3 className="text-xl font-bold text-gray-900">{request.description}</h3>
        </div>
        <div className="flex items-center space-x-1 text-xs font-bold px-2 py-1 rounded-lg bg-gray-50 text-gray-600">
          {request.mode === 'online'
            ? <span className="flex items-center"><Clock className="h-3 w-3 mr-1" /> Online</span>
            : <span className="flex items-center"><MapPin className="h-3 w-3 mr-1" /> Offline</span>}
        </div>
      </div>

      <p className="text-gray-600 text-sm mb-4 line-clamp-3">{request.description}</p>

      {/* Accepted details panel */}
      <AnimatePresence>
        {accepted && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="bg-green-50 border border-green-100 rounded-xl p-4 mb-4 space-y-3">
            {isOwner && accepted && (
                <div className="flex items-center gap-3">
                  <div className="bg-green-100 p-2 rounded-full">
                    <UserCheck className="h-4 w-4 text-green-600" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-green-800 uppercase tracking-wider">Tutor Assigned</p>
                    <div className="flex items-center gap-2 mt-1">
                      <img
                        src={`https://ui-avatars.com/api/?name=${request.tutor?.name || 'Tutor'}&background=random`}
                        className="h-6 w-6 rounded-full"
                        alt=""
                      />
                      <span className="text-sm font-bold text-gray-900">{request.tutor?.name}</span>
                      <span className="text-xs text-gray-500">{request.tutor?.email}</span>
                    </div>
                  </div>
                </div>
              )}

              {myAccept && (
                <div className="flex items-center gap-3">
                  <div className="bg-green-100 p-2 rounded-full">
                    <UserCheck className="h-4 w-4 text-green-600" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-green-800 uppercase tracking-wider">You accepted this request</p>
                    <div className="flex items-center gap-2 mt-1">
                      <img
                        src={`https://ui-avatars.com/api/?name=${request.student?.name || 'Student'}&background=random`}
                        className="h-6 w-6 rounded-full"
                        alt=""
                      />
                      <span className="text-sm font-bold text-gray-900">{request.student?.name}</span>
                      <span className="text-xs text-gray-500">{request.student?.phone}</span>
                    </div>
                  </div>
                </div>
              )}

              {accepted && !isOwner && !myAccept && (
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <AlertCircle className="h-4 w-4 text-amber-500 flex-shrink-0" />
                  Already accepted by someone else
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-50">
        <div className="flex items-center space-x-3">
          <img
            src={`https://ui-avatars.com/api/?name=${request.student?.name || 'Student'}&background=random`}
            className="h-10 w-10 rounded-full"
            alt=""
          />
          <div>
            <p className="text-sm font-bold text-gray-900">{request.student?.name}</p>
            <p className="text-xs text-gray-500 flex items-center"><Calendar className="h-3 w-3 mr-1" />{new Date(request.createdAt).toLocaleDateString()}</p>
          </div>
        </div>

        {/* Action button area */}
        {!isOwner && !accepted && user && (
          <button
            onClick={() => onAccept(request)}
            className="bg-purple-600 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-purple-700 transition-all shadow-md shadow-purple-100 flex items-center gap-1.5"
          >
            <UserCheck className="h-4 w-4" /> Accept Tutor
          </button>
        )}

        {accepted && (
          <span className="bg-green-50 text-green-700 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1">
            <CheckCircle2 className="h-4 w-4" /> Accepted
          </span>
        )}

        {isOwner && !accepted && (
          <span className="text-xs text-gray-400 font-medium italic">Awaiting tutor…</span>
        )}
      </div>
    </motion.div>
  );
};

// ── Filter tabs ──────────────────────────────────────────────────────────────
const FILTERS = ['All', 'Pending', 'Accepted'];

// ── Main page ────────────────────────────────────────────────────────────────
const Tutoring = () => {
  const [requests, setRequests]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [filter, setFilter]       = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [toast, setToast]         = useState(null);
  const [newRequest, setNewRequest] = useState({
    subject: '', topic: '', description: '', preferredTime: '', mode: 'online'
  });

  const { user } = useAuth();

  useEffect(() => { fetchRequests(); }, []);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const res = await API.get('/tutoring');
      setRequests(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRequest = async (e) => {
    e.preventDefault();
    try {
      await API.post('/tutoring', {
        subject: newRequest.subject,
        description: newRequest.topic + (newRequest.description ? ' - ' + newRequest.description : ''),
      });
      setShowModal(false);
      setNewRequest({ subject: '', topic: '', description: '', preferredTime: '', mode: 'online' });
      fetchRequests();
    } catch (e) {
      console.error(e.response?.data?.message || 'Failed to create request');
    }
  };

  const handleAccept = useCallback(async (request) => {
    try {
      await API.put(`/tutoring/accept/${request._id}`);
      setToast('You accepted this request!');
      fetchRequests();
    } catch (e) {
      setToast(e.response?.data?.message || 'Failed to accept request');
    }
  }, []);

  const filtered = requests.filter(r => {
    if (filter === 'Pending')  return r.status === 'pending';
    if (filter === 'Accepted') return r.status === 'accepted';
    return true;
  });

  const pendingCount  = requests.filter(r => r.status === 'pending').length;
  const acceptedCount = requests.filter(r => r.status === 'accepted').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Tutoring Requests</h1>
          <p className="text-gray-500 mt-1">Find a tutor or help a peer with their studies.</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-purple-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-purple-700 transition-all flex items-center justify-center shadow-lg shadow-purple-200"
        >
          <Plus className="h-5 w-5 mr-2" /> Request a Tutor
        </button>
      </div>

      {/* Filter tabs */}
      <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl w-fit">
        {FILTERS.map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`relative px-5 py-2 rounded-lg text-sm font-bold transition-all ${
              filter === f ? 'text-gray-900' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {filter === f && (
              <motion.div
                layoutId="tutor-tab"
                className="absolute inset-0 bg-white rounded-lg shadow-sm"
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              />
            )}
            <span className="relative flex items-center gap-1.5">
              {f}
              {f === 'Pending' && pendingCount > 0 && (
                <span className="bg-purple-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full leading-none">
                  {pendingCount}
                </span>
              )}
              {f === 'Accepted' && acceptedCount > 0 && (
                <span className="bg-green-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full leading-none">
                  {acceptedCount}
                </span>
              )}
            </span>
          </button>
        ))}
      </div>

      {/* Cards */}
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
        </div>
      ) : (
        <AnimatePresence mode="wait">
          <motion.div
            key={filter}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            {filtered.length > 0 ? (
              filtered.map(request => (
                <TutorRequestCard
                  key={request._id}
                  request={request}
                  user={user}
                  onAccept={handleAccept}
                />
              ))
            ) : (
              <div className="col-span-full text-center py-20 bg-white rounded-2xl border border-dashed border-gray-200">
                <Users className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-bold text-gray-900">
                  {filter === 'Accepted' ? 'No accepted requests yet' :
                   filter === 'Pending'  ? 'No pending requests'      :
                   'No active requests'}
                </h3>
                <p className="text-gray-500">
                  {filter === 'All' ? 'Everything looks caught up! Check back later.' : 'Try switching the filter above.'}
                </p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      )}

      {/* Toast */}
      <AnimatePresence>
        {toast && <Toast message={toast} onDone={() => setToast(null)} />}
      </AnimatePresence>

      {/* Create request modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden"
          >
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Request a Tutor</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                <Plus className="h-6 w-6 rotate-45" />
              </button>
            </div>
            <form onSubmit={handleCreateRequest} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Subject</label>
                  <input type="text" required value={newRequest.subject}
                    onChange={(e) => setNewRequest({ ...newRequest, subject: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none"
                    placeholder="e.g. Calculus" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Topic</label>
                  <input type="text" required value={newRequest.topic}
                    onChange={(e) => setNewRequest({ ...newRequest, topic: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none"
                    placeholder="e.g. Integration by parts" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Preferred Time</label>
                  <input type="text" required value={newRequest.preferredTime}
                    onChange={(e) => setNewRequest({ ...newRequest, preferredTime: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none"
                    placeholder="e.g. Tomorrow 4 PM" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Mode</label>
                  <select value={newRequest.mode}
                    onChange={(e) => setNewRequest({ ...newRequest, mode: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none">
                    <option value="online">Online</option>
                    <option value="offline">Offline</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Description</label>
                <textarea required rows={4} value={newRequest.description}
                  onChange={(e) => setNewRequest({ ...newRequest, description: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none"
                  placeholder="What exactly do you need help with?" />
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={() => setShowModal(false)}
                  className="px-6 py-2 text-gray-600 font-bold hover:bg-gray-50 rounded-xl transition-colors">
                  Cancel
                </button>
                <button type="submit"
                  className="bg-purple-600 text-white px-8 py-2 rounded-xl font-bold hover:bg-purple-700 transition-all shadow-lg shadow-purple-100">
                  Post Request
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default Tutoring;
