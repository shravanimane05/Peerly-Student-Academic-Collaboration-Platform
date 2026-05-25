// Thin wrapper — all state lives in BookmarkContext so every component stays in sync.
export { showToast, useToastListener } from '../context/BookmarkContext';
export { useBookmarkContext as useBookmarks } from '../context/BookmarkContext';
