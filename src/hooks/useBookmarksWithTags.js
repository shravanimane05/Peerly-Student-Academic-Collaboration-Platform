import { useState, useCallback } from 'react';

const NOTES_KEY = 'saved_notes_bookmarks';

const load = () => {
  try { return JSON.parse(localStorage.getItem(NOTES_KEY)) || []; }
  catch { return []; }
};

const persist = (data) => localStorage.setItem(NOTES_KEY, JSON.stringify(data));

// bookmarks shape: [{ noteId, note, tags: [{ label, color }] }]

export const TAG_COLORS = [
  { bg: 'bg-violet-100', text: 'text-violet-700', border: 'border-violet-200', dot: 'bg-violet-500' },
  { bg: 'bg-sky-100',    text: 'text-sky-700',    border: 'border-sky-200',    dot: 'bg-sky-500'    },
  { bg: 'bg-emerald-100',text: 'text-emerald-700',border: 'border-emerald-200',dot: 'bg-emerald-500'},
  { bg: 'bg-rose-100',   text: 'text-rose-700',   border: 'border-rose-200',   dot: 'bg-rose-500'   },
  { bg: 'bg-amber-100',  text: 'text-amber-700',  border: 'border-amber-200',  dot: 'bg-amber-500'  },
  { bg: 'bg-pink-100',   text: 'text-pink-700',   border: 'border-pink-200',   dot: 'bg-pink-500'   },
  { bg: 'bg-teal-100',   text: 'text-teal-700',   border: 'border-teal-200',   dot: 'bg-teal-500'   },
];

const pickColor = (label) => TAG_COLORS[label.charCodeAt(0) % TAG_COLORS.length];

export const useBookmarksWithTags = () => {
  const [bookmarks, setBookmarks] = useState(load);

  const update = useCallback((next) => {
    setBookmarks(next);
    persist(next);
  }, []);

  const isBookmarked = useCallback((noteId) =>
    bookmarks.some(b => b.noteId === noteId), [bookmarks]);

  const toggleBookmark = useCallback((note) => {
    const exists = bookmarks.some(b => b.noteId === note._id);
    update(exists
      ? bookmarks.filter(b => b.noteId !== note._id)
      : [...bookmarks, { noteId: note._id, note, tags: [] }]
    );
    return !exists;
  }, [bookmarks, update]);

  const addTag = useCallback((noteId, label) => {
    const trimmed = label.trim();
    if (!trimmed) return;
    update(bookmarks.map(b =>
      b.noteId !== noteId ? b :
      b.tags.some(t => t.label.toLowerCase() === trimmed.toLowerCase()) ? b :
      { ...b, tags: [...b.tags, { label: trimmed, color: pickColor(trimmed) }] }
    ));
  }, [bookmarks, update]);

  const removeTag = useCallback((noteId, label) => {
    update(bookmarks.map(b =>
      b.noteId !== noteId ? b :
      { ...b, tags: b.tags.filter(t => t.label !== label) }
    ));
  }, [bookmarks, update]);

  const getBookmark = useCallback((noteId) =>
    bookmarks.find(b => b.noteId === noteId), [bookmarks]);

  const allTags = [...new Map(
    bookmarks.flatMap(b => b.tags).map(t => [t.label, t])
  ).values()];

  return { bookmarks, isBookmarked, toggleBookmark, addTag, removeTag, getBookmark, allTags, count: bookmarks.length };
};
