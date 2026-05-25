import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../api/axios';
import { motion } from 'motion/react';
import { FileText, Download, Clock, ArrowLeft } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const NoteDetail = () => {
  const { id } = useParams();
  const [note, setNote]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get(`/notes/${id}`)
      .then(res => setNote(res.data))
      .catch(e => console.error('NoteDetail fetch error:', e.message))
      .finally(() => setLoading(false));
  }, [id]);

  const safeDate = (d) => {
    try { return d ? formatDistanceToNow(new Date(d)) + ' ago' : ''; }
    catch { return ''; }
  };

  if (loading) return (
    <div className="flex justify-center py-20">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
    </div>
  );

  if (!note) return (
    <div className="text-center py-20 text-gray-500">Note not found</div>
  );

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Link to="/notes" className="inline-flex items-center text-sm font-semibold text-blue-600 hover:text-blue-700">
        <ArrowLeft className="h-4 w-4 mr-1" /> Back to Notes
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 space-y-6"
      >
        {/* Header */}
        <div className="flex items-start gap-4">
          <div className="bg-blue-50 p-4 rounded-xl flex-shrink-0">
            <FileText className="h-8 w-8 text-blue-600" />
          </div>
          <div className="min-w-0">
            {note.department && (
              <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">{note.department}</span>
            )}
            <h1 className="text-2xl font-bold text-gray-900 mt-1">{note.title}</h1>
          </div>
        </div>

        {/* Meta */}
        <div className="flex items-center justify-between py-4 border-y border-gray-100">
          <div className="flex items-center gap-3">
            <img
              src={`https://ui-avatars.com/api/?name=${note.uploadedBy?.name || 'User'}&background=random`}
              className="h-9 w-9 rounded-full"
              alt=""
            />
            <div>
              <p className="text-sm font-semibold text-gray-900">{note.uploadedBy?.name || 'Anonymous'}</p>
              <p className="text-xs text-gray-400 flex items-center gap-1">
                <Clock className="h-3 w-3" /> Shared {safeDate(note.createdAt)}
              </p>
            </div>
          </div>
          <a
            href={note.fileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-all"
          >
            <Download className="h-4 w-4" /> View PDF
          </a>
        </div>

        {/* Description */}
        {note.description && (
          <div>
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Description</h3>
            <p className="text-gray-600 text-sm leading-relaxed">{note.description}</p>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default NoteDetail;
