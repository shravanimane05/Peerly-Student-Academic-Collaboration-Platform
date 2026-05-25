import React, { useState, useEffect } from 'react';
import API from '../api/axios';
import { motion, AnimatePresence } from 'motion/react';
import { Link } from 'react-router-dom';
import { BookOpen, Search, Plus, FileText, Download, MessageSquare, Clock, Bookmark, Tag } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useBookmarksWithTags } from '../hooks/useBookmarksWithTags';
import TagChip from '../components/TagChip';
import TagInput from '../components/TagInput';

const TABS = ['All Notes', 'Saved Notes'];

const NoteCard = ({ note, isBookmarked, onBookmark, bookmark, onAddTag, onRemoveTag, showTags }) => (
  <motion.div
    layout
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    exit={{ opacity: 0, scale: 0.9 }}
    className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-all group"
  >
    <div className="p-6 space-y-4">
      <div className="flex items-start justify-between">
        <div className="bg-red-50 p-3 rounded-xl">
          <FileText className="h-6 w-6 text-red-600" />
        </div>
        <div className="flex items-center gap-2">
          <motion.button
            whileTap={{ scale: 0.8 }}
            whileHover={{ scale: 1.15 }}
            onClick={() => onBookmark(note)}
            title={isBookmarked ? 'Remove from saved' : 'Save note'}
            className="text-gray-300 hover:text-green-600 transition-colors"
          >
            <Bookmark className={`h-5 w-5 transition-all ${isBookmarked ? 'fill-green-600 text-green-600' : ''}`} />
          </motion.button>
        </div>
      </div>

      <div>
        <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">{note.department}</span>
        <Link to={`/notes/${note._id}`}>
          <h3 className="text-lg font-bold text-gray-900 mt-1 line-clamp-1 hover:text-green-600 transition-colors">
            {note.title}
          </h3>
        </Link>
        <p className="text-sm text-gray-500 mt-1 line-clamp-2">{note.description}</p>
      </div>

      {/* Tags row — only in Saved tab */}
      {showTags && (
        <div className="flex flex-wrap gap-1.5 items-center min-h-[28px]">
          <AnimatePresence>
            {(bookmark?.tags || []).map(tag => (
              <TagChip key={tag.label} tag={tag} onRemove={(label) => onRemoveTag(note._id, label)} />
            ))}
          </AnimatePresence>
          <TagInput onAdd={(label) => onAddTag(note._id, label)} />
        </div>
      )}

      <div className="flex items-center justify-between pt-4 border-t border-gray-50">
        <div className="flex items-center space-x-2">
          <img
            src={`https://ui-avatars.com/api/?name=${note.uploadedBy?.name || 'User'}&background=random`}
            className="h-6 w-6 rounded-full"
            alt=""
          />
          <span className="text-xs font-medium text-gray-700">{note.uploadedBy?.name || 'Anonymous'}</span>
        </div>
        <div className="flex items-center space-x-3 text-gray-400">
          <span className="flex items-center text-xs"><MessageSquare className="h-3 w-3 mr-1" />{note.comments?.length || 0}</span>
          <span className="flex items-center text-xs"><Clock className="h-3 w-3 mr-1" />{new Date(note.createdAt).toLocaleDateString()}</span>
        </div>
      </div>

      <a
        href={note.fileUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="w-full bg-gray-50 text-gray-700 py-2 rounded-xl font-bold text-sm flex items-center justify-center hover:bg-blue-50 hover:text-blue-600 transition-all"
      >
        <Download className="h-4 w-4 mr-2" /> View PDF
      </a>
    </div>
  </motion.div>
);

const Notes = () => {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [activeTab, setActiveTab] = useState(0);
  const [activeTags, setActiveTags] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [newNote, setNewNote] = useState({ title: '', description: '', department: '' });
  const [selectedFile, setSelectedFile] = useState(null);
  const { user } = useAuth();
  const { bookmarks, isBookmarked, toggleBookmark, addTag, removeTag, getBookmark, allTags } = useBookmarksWithTags();

  useEffect(() => { fetchNotes(); }, [department]);

  // Reset tag filters when switching tabs
  useEffect(() => { setActiveTags([]); setSearch(''); }, [activeTab]);

  const fetchNotes = async () => {
    setLoading(true);
    try {
      const res = await API.get(`/notes?department=${department}`);
      setNotes(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    setUploadError('');

    if (!selectedFile) {
      setUploadError('Please select a PDF file.');
      return;
    }
    if (selectedFile.type !== 'application/pdf') {
      setUploadError('Only PDF files are allowed.');
      return;
    }
    if (selectedFile.size > 5 * 1024 * 1024) {
      setUploadError('File size must be under 5MB.');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('title',       newNote.title);
      formData.append('department',  newNote.department);
      formData.append('description', newNote.description);
      formData.append('file',        selectedFile);

      await API.post('/notes', formData);
      setShowModal(false);
      setNewNote({ title: '', description: '', department: '' });
      setSelectedFile(null);
      fetchNotes();
    } catch (e) {
      setUploadError(e.response?.data?.message || 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const toggleTagFilter = (label) =>
    setActiveTags(prev => prev.includes(label) ? prev.filter(t => t !== label) : [...prev, label]);

  // All Notes tab: filter by search + subject (subject handled by API)
  const filteredAll = notes.filter(n =>
    n.title.toLowerCase().includes(search.toLowerCase()) ||
    n.description.toLowerCase().includes(search.toLowerCase())
  );

  // Saved Notes tab: filter by search + active tag filters
  const savedNotes = bookmarks.map(b => b.note);
  const filteredSaved = savedNotes
    .filter(n =>
      n.title.toLowerCase().includes(search.toLowerCase()) ||
      n.description.toLowerCase().includes(search.toLowerCase())
    )
    .filter(n =>
      activeTags.length === 0 ||
      activeTags.every(t => getBookmark(n._id)?.tags.some(bt => bt.label === t))
    );

  const isSavedTab = activeTab === 1;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Notes Sharing</h1>
          <p className="text-gray-500 mt-1">Access and share high-quality study materials.</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-green-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-green-700 transition-all flex items-center justify-center shadow-lg shadow-green-200"
        >
          <Plus className="h-5 w-5 mr-2" /> Upload Notes
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl w-fit">
        {TABS.map((tab, i) => (
          <button
            key={tab}
            onClick={() => setActiveTab(i)}
            className={`relative px-5 py-2 rounded-lg text-sm font-bold transition-all ${
              activeTab === i ? 'text-gray-900' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {activeTab === i && (
              <motion.div
                layoutId="tab-pill"
                className="absolute inset-0 bg-white rounded-lg shadow-sm"
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              />
            )}
            <span className="relative flex items-center gap-1.5">
              {i === 1 && <Bookmark className={`h-3.5 w-3.5 ${activeTab === 1 ? 'fill-green-600 text-green-600' : ''}`} />}
              {tab}
              {i === 1 && bookmarks.length > 0 && (
                <span className="bg-green-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full leading-none">
                  {bookmarks.length}
                </span>
              )}
            </span>
          </button>
        ))}
      </div>

      {/* Search + filters row */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder={isSavedTab ? 'Search saved notes...' : 'Search notes by title or department...'}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none transition-all shadow-sm"
          />
        </div>
        {!isSavedTab && (
          <select
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none transition-all shadow-sm min-w-[150px]"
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
        )}
      </div>

      {/* Tag filter bar — Saved tab only */}
      <AnimatePresence>
        {isSavedTab && allTags.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="bg-white rounded-2xl border border-gray-100 shadow-sm px-4 py-3 flex flex-wrap items-center gap-2"
          >
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1 mr-1">
              <Tag className="h-3.5 w-3.5" /> Filter
            </span>
            {allTags.map(tag => (
              <TagChip
                key={tag.label}
                tag={tag}
                active={activeTags.includes(tag.label)}
                onClick={() => toggleTagFilter(tag.label)}
              />
            ))}
            {activeTags.length > 0 && (
              <button onClick={() => setActiveTags([])} className="text-xs text-gray-400 hover:text-gray-600 underline ml-1">
                Clear
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.18 }}
        >
          {/* ALL NOTES TAB */}
          {!isSavedTab && (
            loading ? (
              <div className="flex justify-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredAll.length > 0 ? filteredAll.map(note => (
                  <NoteCard
                    key={note._id}
                    note={note}
                    isBookmarked={isBookmarked(note._id)}
                    onBookmark={toggleBookmark}
                    showTags={false}
                  />
                )) : (
                  <div className="col-span-full text-center py-20 bg-white rounded-2xl border border-dashed border-gray-200">
                    <BookOpen className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-bold text-gray-900">No notes found</h3>
                    <p className="text-gray-500">Be the first to upload notes for this department!</p>
                  </div>
                )}
              </div>
            )
          )}

          {/* SAVED NOTES TAB */}
          {isSavedTab && (
            bookmarks.length === 0 ? (
              <div className="text-center py-24 bg-white rounded-2xl border border-dashed border-gray-200">
                <Bookmark className="h-14 w-14 text-gray-200 mx-auto mb-4" />
                <h3 className="text-lg font-bold text-gray-900">No saved notes yet</h3>
                <p className="text-gray-500 mt-1">Click the bookmark icon on any note to save it here.</p>
                <button
                  onClick={() => setActiveTab(0)}
                  className="mt-4 inline-block bg-green-600 text-white px-6 py-2 rounded-xl font-bold hover:bg-green-700 transition-all"
                >
                  Browse Notes
                </button>
              </div>
            ) : filteredSaved.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-200">
                <Tag className="h-12 w-12 text-gray-200 mx-auto mb-4" />
                <h3 className="text-lg font-bold text-gray-900">No notes match</h3>
                <p className="text-gray-500">Try different search terms or clear the tag filter.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <AnimatePresence>
                  {filteredSaved.map(note => (
                    <NoteCard
                      key={note._id}
                      note={note}
                      isBookmarked={true}
                      onBookmark={toggleBookmark}
                      bookmark={getBookmark(note._id)}
                      onAddTag={addTag}
                      onRemoveTag={removeTag}
                      showTags={true}
                    />
                  ))}
                </AnimatePresence>
              </div>
            )
          )}
        </motion.div>
      </AnimatePresence>

      {/* Upload Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden"
          >
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Upload Study Notes</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                <Plus className="h-6 w-6 rotate-45" />
              </button>
            </div>
            <form onSubmit={handleUpload} className="p-6 space-y-4">
              {uploadError && (
                <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-xl border border-red-100">
                  {uploadError}
                </div>
              )}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={newNote.title}
                  onChange={(e) => setNewNote({ ...newNote, title: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
                  placeholder="e.g. Intro to Algorithms - Week 1"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Department</label>
                  <select
                    required
                    value={newNote.department}
                    onChange={(e) => setNewNote({ ...newNote, department: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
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
                  <label className="block text-sm font-bold text-gray-700 mb-1">Description</label>
                  <input
                    type="text"
                    value={newNote.description}
                    onChange={(e) => setNewNote({ ...newNote, description: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
                    placeholder="Brief description"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">PDF File</label>
                <label className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-gray-200 rounded-2xl text-center hover:border-green-500 transition-all cursor-pointer bg-gray-50">
                  <FileText className="h-8 w-8 text-gray-400 mb-2" />
                  {selectedFile ? (
                    <>
                      <p className="text-sm font-bold text-green-600">{selectedFile.name}</p>
                      <p className="text-xs text-gray-400 mt-1">{(selectedFile.size / 1024).toFixed(1)} KB</p>
                    </>
                  ) : (
                    <>
                      <p className="text-sm font-bold text-gray-700">Click to select PDF</p>
                      <p className="text-xs text-gray-400 mt-1">Max size: 5MB</p>
                    </>
                  )}
                  <input
                    type="file"
                    accept=".pdf,application/pdf"
                    className="hidden"
                    onChange={(e) => {
                      setSelectedFile(e.target.files[0] || null);
                      setUploadError('');
                    }}
                  />
                </label>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => { setShowModal(false); setUploadError(''); setSelectedFile(null); }}
                  className="px-6 py-2 text-gray-600 font-bold hover:bg-gray-50 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading}
                  className="bg-green-600 text-white px-8 py-2 rounded-xl font-bold hover:bg-green-700 transition-all shadow-lg shadow-green-100 disabled:opacity-50"
                >
                  {uploading ? 'Uploading...' : 'Upload Notes'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default Notes;
