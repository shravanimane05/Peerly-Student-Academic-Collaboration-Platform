import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import API from '../api/axios';

const BookmarkContext = createContext(null);

let toastListeners = new Set();

export const showToast = (message, type = 'success') => {
  toastListeners.forEach(fn => fn({ message, type, id: Date.now() }));
};

export const useToastListener = (fn) => {
  useEffect(() => {
    toastListeners.add(fn);
    return () => toastListeners.delete(fn);
  }, [fn]);
};

export const BookmarkProvider = ({ children }) => {
  const [bookmarkedIds, setBookmarkedIds]             = useState([]);
  const [bookmarkedQuestions, setBookmarkedQuestions] = useState([]);
  const [loading, setLoading]                         = useState(true);
  const pendingRef                                    = useRef(new Set());

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) { setLoading(false); return; }
    API.get('/bookmarks')
      .then(res => {
        const data   = Array.isArray(res.data) ? res.data : [];
        const unique = [...new Map(data.map(b => [b._id, b])).values()];
        setBookmarkedQuestions(unique);
        setBookmarkedIds(unique.map(b => b._id));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const toggleBookmark = useCallback(async (question) => {
    if (pendingRef.current.has(question._id)) return;
    pendingRef.current.add(question._id);

    const wasBookmarked = bookmarkedIds.includes(question._id);

    // Optimistic update
    if (wasBookmarked) {
      setBookmarkedIds(prev => prev.filter(id => id !== question._id));
      setBookmarkedQuestions(prev => prev.filter(q => q._id !== question._id));
    } else {
      setBookmarkedIds(prev => [...new Set([...prev, question._id])]);
      setBookmarkedQuestions(prev =>
        [...new Map([...prev, question].map(q => [q._id, q])).values()]
      );
    }

    showToast(
      wasBookmarked ? 'Removed from bookmarks' : 'Bookmarked successfully',
      wasBookmarked ? 'remove' : 'success'
    );

    try {
      await API.post(`/bookmarks/${question._id}`);
    } catch {
      // Revert on failure
      if (wasBookmarked) {
        setBookmarkedIds(prev => [...new Set([...prev, question._id])]);
        setBookmarkedQuestions(prev =>
          [...new Map([...prev, question].map(q => [q._id, q])).values()]
        );
      } else {
        setBookmarkedIds(prev => prev.filter(id => id !== question._id));
        setBookmarkedQuestions(prev => prev.filter(q => q._id !== question._id));
      }
    } finally {
      pendingRef.current.delete(question._id);
    }
  }, [bookmarkedIds]);

  const isBookmarked = useCallback((id) => bookmarkedIds.includes(id), [bookmarkedIds]);

  return (
    <BookmarkContext.Provider value={{ bookmarkedIds, bookmarkedQuestions, toggleBookmark, isBookmarked, loading, count: bookmarkedIds.length }}>
      {children}
    </BookmarkContext.Provider>
  );
};

export const useBookmarkContext = () => {
  const ctx = useContext(BookmarkContext);
  if (!ctx) throw new Error('useBookmarkContext must be used inside BookmarkProvider');
  return ctx;
};
