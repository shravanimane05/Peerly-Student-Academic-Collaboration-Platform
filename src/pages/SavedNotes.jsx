import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { BookOpen, Download, Star, MessageSquare, Clock, ArrowLeft, Bookmark, Tag } from 'lucide-react';
import { useBookmarksWithTags } from '../hooks/useBookmarksWithTags';
import TagChip from '../components/TagChip';
import TagInput from '../components/TagInput';

const SavedNotes = () => {
  const { bookmarks, toggleBookmark, addTag, removeTag, allTags } = useBookmarksWithTags();
  const [activeTags, setActiveTags] = useState([]);

  const toggleFilter = (label) =>
    setActiveTags(prev =>
      prev.includes(label) ? prev.filter(t => t !== label) : [...prev, label]
    );

  const filtered = activeTags.length === 0
    ? bookmarks
    : bookmarks.filter(b => activeTags.every(t => b.tags.some(bt => bt.label === t)));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <Bookmark className="h-7 w-7 text-green-600 fill-green-600" />
            Saved Notes
          </h1>
          <p className="text-gray-500 mt-1">{bookmarks.length} saved note{bookmarks.length !== 1 ? 's' : ''}</p>
        </div>
        <Link to="/notes" className="inline-flex items-center text-sm font-bold text-green-600 hover:text-green-700">
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to Notes
        </Link>
      </div>

      {/* Tag filter bar */}
      {allTags.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-1">
            <Tag className="h-3.5 w-3.5" /> Filter by tag
          </p>
          <div className="flex flex-wrap gap-2">
            {allTags.map(tag => (
              <TagChip
                key={tag.label}
                tag={tag}
                active={activeTags.includes(tag.label)}
                onClick={() => toggleFilter(tag.label)}
              />
            ))}
            {activeTags.length > 0 && (
              <button
                onClick={() => setActiveTags([])}
                className="text-xs text-gray-400 hover:text-gray-600 px-2 underline"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      )}

      {/* Empty states */}
      {bookmarks.length === 0 ? (
        <div className="text-center py-24 bg-white rounded-2xl border border-dashed border-gray-200">
          <Bookmark className="h-14 w-14 text-gray-200 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-900">No saved notes yet</h3>
          <p className="text-gray-500 mt-1">Bookmark notes from the Notes page to see them here.</p>
          <Link to="/notes" className="mt-4 inline-block bg-green-600 text-white px-6 py-2 rounded-xl font-bold hover:bg-green-700 transition-all">
            Browse Notes
          </Link>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-200">
          <Tag className="h-12 w-12 text-gray-200 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-900">No notes match selected tags</h3>
          <p className="text-gray-500 mt-1">Try selecting different tags or clear the filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {filtered.map(({ noteId, note, tags }) => (
              <motion.div
                key={noteId}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-all group"
              >
                <div className="p-6 space-y-4">
                  {/* Top row */}
                  <div className="flex items-start justify-between">
                    <div className="bg-red-50 p-3 rounded-xl">
                      <BookOpen className="h-6 w-6 text-red-600" />
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex items-center space-x-1 bg-amber-50 px-2 py-1 rounded-lg">
                        <Star className="h-3 w-3 text-amber-500 fill-amber-500" />
                        <span className="text-xs font-bold text-amber-700">
                          {note.ratings?.length > 0
                            ? (note.ratings.reduce((a, r) => a + r.rating, 0) / note.ratings.length).toFixed(1)
                            : '0.0'}
                        </span>
                      </div>
                      {/* Unsave button */}
                      <button
                        onClick={() => toggleBookmark(note)}
                        title="Remove from saved"
                        className="text-green-600 hover:text-red-500 transition-colors"
                      >
                        <Bookmark className="h-5 w-5 fill-green-600 hover:fill-red-500 transition-all" />
                      </button>
                    </div>
                  </div>

                  {/* Title */}
                  <div>
                    <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">{note.subject}</span>
                    <Link to={`/notes/${note._id}`}>
                      <h3 className="text-lg font-bold text-gray-900 mt-1 line-clamp-1 hover:text-green-600 transition-colors">
                        {note.title}
                      </h3>
                    </Link>
                    <p className="text-sm text-gray-500 mt-1 line-clamp-2">{note.description}</p>
                  </div>

                  {/* User tags */}
                  <div className="flex flex-wrap gap-1.5 items-center min-h-[28px]">
                    <AnimatePresence>
                      {tags.map(tag => (
                        <TagChip key={tag.label} tag={tag} onRemove={(label) => removeTag(noteId, label)} />
                      ))}
                    </AnimatePresence>
                    <TagInput onAdd={(label) => addTag(noteId, label)} />
                  </div>

                  {/* Footer */}
                  <div className="flex items-center justify-between pt-4 border-t border-gray-50">
                    <div className="flex items-center space-x-2">
                      <img
                        src={note.author?.profilePicture || `https://ui-avatars.com/api/?name=${note.author?.username}&background=random`}
                        className="h-6 w-6 rounded-full"
                        alt=""
                      />
                      <span className="text-xs font-medium text-gray-700">{note.author?.username}</span>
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
                    className="w-full bg-gray-50 text-gray-700 py-2 rounded-xl font-bold text-sm flex items-center justify-center hover:bg-green-50 hover:text-green-600 transition-all"
                  >
                    <Download className="h-4 w-4 mr-2" /> Download PDF
                  </a>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};

export default SavedNotes;
